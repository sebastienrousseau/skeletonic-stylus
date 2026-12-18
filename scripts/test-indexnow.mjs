import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  ENDPOINT,
  HOST,
  changedFiles,
  key,
  main,
  payload,
  sitemapUrls,
  touchesSite,
} from "./indexnow.mjs";

const SITEMAP = `<?xml version="1.0"?><urlset>
<url><loc>https://docs.skeletonic.com/</loc></url>
<url><loc> https://docs.skeletonic.com/components/ </loc></url></urlset>`;

function site(xml = SITEMAP) {
  const dir = mkdtempSync(join(tmpdir(), "indexnow-"));
  writeFileSync(join(dir, "sitemap.xml"), xml);
  return dir;
}

const changed = (files) => () => files.join("\n") + "\n";
const quiet = () => {};

test("key is the repository's one key file", () => {
  assert.match(key(), /^[0-9a-f]{32}$/);
  const dir = mkdtempSync(join(tmpdir(), "indexnow-key-"));
  writeFileSync(join(dir, "notes.txt"), "");
  assert.throws(() => key(dir), /expected one key file .* found 0/);
  writeFileSync(join(dir, `${"a".repeat(32)}.txt`), "");
  writeFileSync(join(dir, `${"b".repeat(32)}.txt`), "");
  assert.throws(() => key(dir), /found 2/);
  mkdirSync(join(dir, "one"));
  writeFileSync(join(dir, "one", `${"c".repeat(32)}.txt`), "");
  assert.equal(key(join(dir, "one")), "c".repeat(32));
});

test("changedFiles reads the range, or gives up", () => {
  assert.equal(changedFiles("", "h"), null);
  assert.equal(changedFiles("0000000000", "h"), null);
  let args;
  const run = (cmd, argv) => {
    args = [cmd, ...argv];
    return "a.md\n\nscripts/x.mjs\n";
  };
  assert.deepEqual(changedFiles("abc", "def", run), ["a.md", "scripts/x.mjs"]);
  assert.deepEqual(args, ["git", "diff", "--name-only", "abc..def"]);
  assert.equal(
    changedFiles("abc", "def", () => {
      throw new Error("bad revision");
    }),
    null,
  );
  assert.ok(Array.isArray(changedFiles("HEAD~1", "HEAD")));
});

test("touchesSite counts site inputs and unknown ranges", () => {
  assert.equal(touchesSite(null), true);
  assert.equal(touchesSite([".github/workflows/x.yml", "README.md"]), false);
  assert.equal(touchesSite(["README.md", "src/stylus/components/card.styl"]), true);
  assert.equal(touchesSite([]), false);
});

test("sitemapUrls and payload", () => {
  const urls = sitemapUrls(SITEMAP);
  assert.deepEqual(urls, ["https://docs.skeletonic.com/", "https://docs.skeletonic.com/components/"]);
  assert.deepEqual(payload(urls, "k"), {
    host: HOST,
    key: "k",
    keyLocation: `https://${HOST}/k.txt`,
    urlList: urls,
  });
});

test("main submits the sitemap when the site changed", async () => {
  let request;
  const fetchImpl = async (url, init) => {
    request = { url, ...init };
    return { ok: true, status: 202 };
  };
  const lines = [];
  const count = await main([site(), "a", "b"], { fetchImpl, log: (l) => lines.push(l), run: changed(["content/index.md"]) });
  assert.equal(count, 2);
  assert.equal(request.url, ENDPOINT);
  assert.equal(request.method, "POST");
  assert.equal(JSON.parse(request.body).urlList.length, 2);
  assert.deepEqual(lines, ["indexnow: submitted 2 URLs, HTTP 202"]);
});

test("main skips, dry-runs and fails as it should", async () => {
  const never = async () => assert.fail("no request expected");
  assert.equal(await main([site(), "a", "b"], { fetchImpl: never, log: quiet, run: changed(["README.md"]) }), 0);
  assert.equal(await main([site(), "0", "b", "--dry-run"], { fetchImpl: never, log: quiet }), 2);
  await assert.rejects(main([site()], { log: quiet }), /usage/);
  await assert.rejects(main([site("<urlset/>"), "0", "b"], { fetchImpl: never, log: quiet }), /no URLs/);
  const refused = async () => ({ ok: false, status: 403 });
  await assert.rejects(main([site(), "0", "b"], { fetchImpl: refused, log: quiet }), /HTTP 403/);
});
