/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Tells IndexNow (Bing, Yandex, Seznam, Naver) that the reference changed.
 * Runs after the production deploy. Every page is rendered from the same
 * layout and component manifest, so a push that touches any site input
 * submits every page, and one that touches none (CI, repo docs) submits
 * nothing.
 *
 * Nothing read from a file goes into the request: the URLs come from the
 * component manifest, as the pages themselves do, and the key is the
 * constant below. build-ssg.mjs publishes indexnow/<KEY>.txt at the site
 * root, as the protocol requires, and fails the build if the sitemap and
 * pageUrls() ever disagree.
 *
 *   node indexnow-cli.mjs <base-commit> <head-commit> [--dry-run]
 */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { components, elements, guides } from "./components-manifest.mjs";

export const HOST = "docs.skeletonic.com";
export const ENDPOINT = "https://api.indexnow.org/indexnow";
export const KEY = "9b9957bb2486c04fb8c5a65bbd281347";
const ROOT = resolve(import.meta.dirname, "..");

// Paths whose change can alter the published reference.
export const SITE_INPUTS = [
  "_layouts/",
  "assets/",
  "content/",
  "images/",
  "indexnow/",
  "scripts/",
  "src/",
  "index.html",
  "package.json",
  "pnpm-lock.yaml",
  "ssg.toml",
];

/** Every published page: the home page, the index and one per manifest entry. */
export function pageUrls() {
  const slugs = [...components, ...elements, ...guides].map((entry) => entry.slug).sort();
  return [`https://${HOST}/`, `https://${HOST}/components/`, ...slugs.map((slug) => `https://${HOST}/components/${slug}/`)];
}

/** Paths changed between two commits; null when the range is unknown. */
export function changedFiles(base, head, run = execFileSync) {
  if (!base || /^0+$/.test(base)) return null;
  try {
    return run("git", ["diff", "--name-only", `${base}..${head}`], { cwd: ROOT, encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  } catch {
    return null;
  }
}

/** Whether the change can have altered the site. Unknown counts as yes. */
export function touchesSite(files) {
  return files === null || files.some((file) => SITE_INPUTS.some((input) => file.startsWith(input)));
}

/** The <loc> URLs of a sitemap, for the build's cross-check only. */
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}

/** The sitemap URLs pageUrls() misses, then the ones it adds. */
export function sitemapDrift(xml) {
  const listed = new Set(sitemapUrls(xml));
  const ours = new Set(pageUrls());
  return {
    missing: [...listed].filter((url) => !ours.has(url)),
    extra: [...ours].filter((url) => !listed.has(url)),
  };
}

export function payload(urls) {
  return { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls };
}

export async function main(argv, { fetchImpl = fetch, log = console.log, run = execFileSync } = {}) {
  const [base, head, flag] = argv;
  if (!head) throw new Error("usage: indexnow-cli.mjs <base-commit> <head-commit> [--dry-run]");
  if (!touchesSite(changedFiles(base, head, run))) {
    log("indexnow: no site input changed, nothing to submit");
    return 0;
  }
  const urls = pageUrls();
  if (flag === "--dry-run") {
    log(`indexnow: would submit ${urls.length} URLs`);
    return urls.length;
  }
  const response = await fetchImpl(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload(urls)),
  });
  if (!response.ok) throw new Error(`indexnow: HTTP ${response.status}`);
  log(`indexnow: submitted ${urls.length} URLs, HTTP ${response.status}`);
  return urls.length;
}
