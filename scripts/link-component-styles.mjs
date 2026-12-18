#!/usr/bin/env node
/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Gives each reference page only the component stylesheets it uses. The
 * layout links css/core/skeletonic-ui-base.min.css; this adds, right after
 * it, css/components/<name>.min.css for every component with a rule whose
 * selector (reduced by reduceSelector) matches the page's markup in
 * Chromium. Pages are read with JavaScript off, as published.
 *
 *   node link-component-styles.mjs <site-dir> <components-css-dir>
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { argv, exit } from "node:process";
import { chromium } from "playwright";
import { componentNames, linkTags, pageSelectors } from "./component-styles.mjs";

const [siteDir, cssDir] = argv.slice(2).map((path) => resolve(path));
if (!siteDir || !cssDir) {
  console.error("link-component-styles: usage: node link-component-styles.mjs <site-dir> <components-css-dir>");
  exit(2);
}

const BASE_LINK = /<link rel="stylesheet" href="([^"]*)css\/core\/skeletonic-ui-base\.min\.css" \/>/;
const root = resolve(import.meta.dirname, "..");
const names = componentNames(readFileSync(join(root, "src/stylus/components/_contents.styl"), "utf8"));
const plan = names.map((name) => ({
  name,
  selectors: pageSelectors(readFileSync(join(cssDir, `${name}.css`), "utf8")),
}));

function pages(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return entry.startsWith(".") ? [] : pages(path);
    return entry.endsWith(".html") ? [path] : [];
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ javaScriptEnabled: false });
// Markup only: no stylesheet, script or image is fetched while matching.
await context.route("**/*", (route) => route.abort());
const page = await context.newPage();
let linked = 0;
let total = 0;
for (const file of pages(siteDir)) {
  const html = readFileSync(file, "utf8");
  const base = html.match(BASE_LINK);
  if (!base) continue;
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  const used = await page.evaluate(
    (components) =>
      components
        .filter(({ selectors }) =>
          selectors.some((selector) => {
            try {
              return document.querySelector(selector) !== null;
            } catch {
              return true;
            }
          }),
        )
        .map(({ name }) => name),
    plan,
  );
  const tags = linkTags(base[1], used);
  writeFileSync(file, html.replace(base[0], tags ? `${base[0]}\n    ${tags}` : base[0]));
  linked += 1;
  total += used.length;
}
await browser.close();
if (linked === 0) {
  console.error("link-component-styles: no page links skeletonic-ui-base.min.css");
  exit(1);
}
console.log(`link-component-styles: ${linked} pages, ${(total / linked).toFixed(1)} component stylesheets each on average`);
