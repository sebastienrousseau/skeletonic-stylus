import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ENDPOINT,
  HOST,
  KEY,
  changedFiles,
  main,
  pageUrls,
  payload,
  sitemapDrift,
  sitemapUrls,
  touchesSite,
} from "./indexnow.mjs";

const changed = (files) => () => files.join("\n") + "\n";
const quiet = () => {};

test("the key file in indexnow/ is the one KEY names", () => {
  const dir = new URL("../indexnow/", import.meta.url);
  assert.deepEqual(readdirSync(dir), [`${KEY}.txt`]);
  assert.equal(readFileSync(new URL(`${KEY}.txt`, dir), "utf8").trim(), KEY);
});

test("pageUrls lists the home page, the index and every manifest page", () => {
  const urls = pageUrls();
  assert.equal(urls.length, 59);
  assert.deepEqual(urls.slice(0, 3), [
    `https://${HOST}/`,
    `https://${HOST}/components/`,
    `https://${HOST}/components/accordion/`,
  ]);
  assert.equal(new Set(urls).size, urls.length);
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
  const fail = () => {
    throw new Error("bad revision");
  };
  assert.equal(changedFiles("abc", "def", fail), null);
  assert.ok(Array.isArray(changedFiles("HEAD~1", "HEAD")));
});

test("touchesSite counts site inputs and unknown ranges", () => {
  assert.equal(touchesSite(null), true);
  assert.equal(touchesSite([".github/workflows/x.yml", "README.md"]), false);
  assert.equal(touchesSite(["README.md", "src/stylus/components/card.styl"]), true);
  assert.equal(touchesSite([]), false);
});

test("sitemapDrift names URLs on one side only", () => {
  const all = pageUrls().map((url) => `<url><loc> ${url} </loc></url>`);
  assert.deepEqual(sitemapUrls(`<urlset>${all[0]}</urlset>`), [pageUrls()[0]]);
  assert.deepEqual(sitemapDrift(`<urlset>${all.join("")}</urlset>`), { missing: [], extra: [] });
  const drift = sitemapDrift(`<urlset>${all.slice(1).join("")}<url><loc>https://${HOST}/new/</loc></url></urlset>`);
  assert.deepEqual(drift, { missing: [`https://${HOST}/new/`], extra: [`https://${HOST}/`] });
});

test("payload carries the key and its location", () => {
  assert.deepEqual(payload(["u"]), {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: ["u"],
  });
});

test("main submits every page when the site changed", async () => {
  let request;
  const fetchImpl = async (url, init) => {
    request = { url, ...init };
    return { ok: true, status: 202 };
  };
  const lines = [];
  const count = await main(["a", "b"], { fetchImpl, log: (l) => lines.push(l), run: changed(["content/index.md"]) });
  assert.equal(count, 59);
  assert.equal(request.url, ENDPOINT);
  assert.equal(request.method, "POST");
  assert.deepEqual(JSON.parse(request.body).urlList, pageUrls());
  assert.deepEqual(lines, ["indexnow: submitted 59 URLs, HTTP 202"]);
});

test("main skips, dry-runs and fails as it should", async () => {
  const never = async () => assert.fail("no request expected");
  assert.equal(await main(["a", "b"], { fetchImpl: never, log: quiet, run: changed(["README.md"]) }), 0);
  assert.equal(await main(["0", "b", "--dry-run"], { fetchImpl: never, log: quiet }), 59);
  await assert.rejects(main([], { log: quiet }), /usage/);
  const refused = async () => ({ ok: false, status: 403 });
  await assert.rejects(main(["0", "b"], { fetchImpl: refused, log: quiet }), /HTTP 403/);
});
