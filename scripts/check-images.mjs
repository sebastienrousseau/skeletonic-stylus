// Refuses a docs build that serves or links an image from anywhere but
// cloudcdn.pro. Every image (logo, favicon, avatar, social card) is
// served from cloudcdn.pro, never from docs.skeletonic.com itself, so the
// deployed directory may hold no image file and no page, stylesheet,
// script, manifest or feed may name an image at another address. A data:
// URI inside a stylesheet is part of that stylesheet, not a download, so
// it is not a reference; nor is an @font-face source, which is a font even
// in the legacy SVG font format.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

export const CDN = "https://cloudcdn.pro/";
export const EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp", "avif", "svg", "ico", "bmp"];
const IMAGE = new RegExp(String.raw`[^\s"'()<>,=\x60]+\.(?:${EXTENSIONS.join("|")})(?![\w-])`, "gi");
const TEXT = new Set([".html", ".css", ".js", ".json", ".webmanifest", ".xml", ".txt"]);
const SHOWN = 10;

const suffix = (name) => extname(name).toLowerCase();

/** True when the file name has an image extension. */
export const isImage = (name) => EXTENSIONS.includes(suffix(name).slice(1));

const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

/** The image addresses in text that are not on cloudcdn.pro. */
export const foreignImages = (text) =>
  (text.replace(FONT_FACE, "").match(IMAGE) ?? []).filter((url) => !url.startsWith(CDN));

/** The favicon every page links, served from cloudcdn.pro. */
export const FAVICON = `${CDN}skeletonic/v1/images/favicon.ico`;

/**
 * ai-plugin.json with its logo on cloudcdn.pro. cargo-ssg writes logo_url
 * as the site's own /favicon.ico, which the site no longer serves.
 */
export function cdnPluginLogo(text) {
  const plugin = JSON.parse(text);
  plugin.logo_url = FAVICON;
  return `${JSON.stringify(plugin, null, 2)}\n`;
}

/** Every file under dir, as sorted paths relative to it. */
export const files = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((name) => statSync(join(dir, name)).isFile())
    .sort();

/** One line per problem: image files first, then foreign references. */
export function findings(dir) {
  const all = files(dir);
  const served = all.filter(isImage).map((name) => `FILE ${name}`);
  const linked = all
    .filter((name) => TEXT.has(suffix(name)))
    .flatMap((name) => foreignImages(readFileSync(join(dir, name), "utf8")).map((url) => `LINK ${name} -> ${url}`));
  return [...served, ...linked];
}

/** Prints the first problems and a count; returns the exit code. */
export function main(argv, log = console.log) {
  if (argv.length !== 1) throw new Error("usage: check-images.mjs <built site directory>");
  const problems = findings(argv[0]);
  problems.slice(0, SHOWN).forEach((line) => log(line));
  log(`check-images: ${problems.length} image(s) served outside cloudcdn.pro`);
  return problems.length ? 1 : 0;
}
