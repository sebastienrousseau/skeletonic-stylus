#!/usr/bin/env node
/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Tells IndexNow (Bing, Yandex, Seznam, Naver) that the reference changed.
 * Runs after the production deploy. Every page is rendered from the same
 * layout and component manifest, so a push that touches any site input
 * submits the whole sitemap, and one that touches none (CI, repo docs)
 * submits nothing. The key is the name of the one file in indexnow/, which
 * build-ssg.mjs publishes at the site root, as the protocol requires.
 *
 *   node indexnow-cli.mjs <site-dir> <base-commit> <head-commit> [--dry-run]
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const HOST = "docs.skeletonic.com";
export const ENDPOINT = "https://api.indexnow.org/indexnow";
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

/** The key: the name of the single `<32 hex>.txt` file in `dir`. */
export function key(dir = join(ROOT, "indexnow")) {
  const names = readdirSync(dir).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (names.length !== 1) throw new Error(`indexnow: expected one key file in ${dir}, found ${names.length}`);
  return names[0].slice(0, -4);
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

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}

export function payload(urls, keyName) {
  return { host: HOST, key: keyName, keyLocation: `https://${HOST}/${keyName}.txt`, urlList: urls };
}

export async function main(argv, { fetchImpl = fetch, log = console.log, run = execFileSync } = {}) {
  const [siteDir, base, head, flag] = argv;
  if (!siteDir || !head) throw new Error("usage: indexnow-cli.mjs <site-dir> <base-commit> <head-commit> [--dry-run]");
  if (!touchesSite(changedFiles(base, head, run))) {
    log("indexnow: no site input changed, nothing to submit");
    return 0;
  }
  const urls = sitemapUrls(readFileSync(join(siteDir, "sitemap.xml"), "utf8"));
  if (urls.length === 0) throw new Error("indexnow: the sitemap lists no URLs");
  const body = payload(urls, key());
  if (flag === "--dry-run") {
    log(`indexnow: would submit ${urls.length} URLs`);
    return urls.length;
  }
  const response = await fetchImpl(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`indexnow: HTTP ${response.status}`);
  log(`indexnow: submitted ${urls.length} URLs, HTTP ${response.status}`);
  return urls.length;
}
