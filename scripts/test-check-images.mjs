import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CDN, FAVICON, cdnPluginLogo, files, findings, foreignImages, isImage, main } from "./check-images.mjs";

const site = (entries) => {
  const dir = mkdtempSync(join(tmpdir(), "check-images-"));
  for (const [name, text] of Object.entries(entries)) {
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
};

test("isImage reads the extension, whatever its case", () => {
  assert.equal(isImage("a/favicon.ICO"), true);
  assert.equal(isImage("logo.svg"), true);
  assert.equal(isImage("styles.css"), false);
  assert.equal(isImage("README"), false);
});

test("foreignImages keeps only addresses off cloudcdn.pro", () => {
  const text = [
    `<img src="${CDN}skeletonic/v1/logos/skeletonic.svg">`,
    '<meta content="https://docs.skeletonic.com/images/card.png">',
    '<img srcset="/a.avif 1x, b.webp 2x">',
    `<img src="https://cloudcdn.pro.evil.test/x.jpg">`,
    "a{background:url(../hero.JPEG)}",
    "b{background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E\")}",
    "c{background:url(logo.svgz)}",
  ].join("\n");
  assert.deepEqual(foreignImages(text), [
    "https://docs.skeletonic.com/images/card.png",
    "/a.avif",
    "b.webp",
    "https://cloudcdn.pro.evil.test/x.jpg",
    "../hero.JPEG",
  ]);
  assert.deepEqual(foreignImages("no images here"), []);
});

test("foreignImages skips @font-face sources, which are fonts", () => {
  const css =
    '@font-face{font-family:"Open Sans";src:url("https://open-sans.com/fonts/OpenSans.svg#OpenSans") format("svg")}' +
    "\n.hero{background:url(https://open-sans.com/hero.svg)}";
  assert.deepEqual(foreignImages(css), ["https://open-sans.com/hero.svg"]);
});

test("cdnPluginLogo moves the ai-plugin logo to cloudcdn.pro and keeps the rest", () => {
  const out = cdnPluginLogo('{"logo_url":"https://docs.skeletonic.com/favicon.ico","name_for_model":"skeletonic"}');
  assert.deepEqual(JSON.parse(out), { logo_url: FAVICON, name_for_model: "skeletonic" });
  assert.ok(out.endsWith("}\n"));
  assert.deepEqual(foreignImages(out), []);
});

test("files lists every file, sorted, without directories", () => {
  const dir = site({ "b.txt": "", "a/c.css": "" });
  try {
    assert.deepEqual(files(dir), ["a/c.css", "b.txt"]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("findings reports image files, then foreign links in text files only", () => {
  const dir = site({
    "assets/logo.svg": "<svg/>",
    "index.html": '<img src="/assets/logo.svg">',
    "manifest.json": '{"icons":[{"src":"icon.png"}]}',
    "notes.md": "![x](/ignored.png)",
    "ok.html": `<link rel="icon" href="${CDN}skeletonic/v1/images/favicon.ico">`,
  });
  try {
    assert.deepEqual(findings(dir), [
      "FILE assets/logo.svg",
      "LINK index.html -> /assets/logo.svg",
      "LINK manifest.json -> icon.png",
    ]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("main passes a clean site and fails one with images, showing ten", () => {
  const clean = site({ "index.html": `<img src="${CDN}a.svg">` });
  const dirty = site(Object.fromEntries(Array.from({ length: 12 }, (_, n) => [`${String(n).padStart(2, "0")}.png`, ""])));
  const lines = [];
  try {
    assert.equal(main([clean], (line) => lines.push(line)), 0);
    assert.deepEqual(lines, ["check-images: 0 image(s) served outside cloudcdn.pro"]);
    lines.length = 0;
    assert.equal(main([dirty], (line) => lines.push(line)), 1);
    assert.equal(lines.length, 11);
    assert.equal(lines[9], "FILE 09.png");
    assert.equal(lines[10], "check-images: 12 image(s) served outside cloudcdn.pro");
  } finally {
    rmSync(clean, { recursive: true });
    rmSync(dirty, { recursive: true });
  }
});

test("main needs exactly one directory", () => {
  assert.throws(() => main([]), /usage/);
  assert.throws(() => main(["a", "b"]), /usage/);
});
