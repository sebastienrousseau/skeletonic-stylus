import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./verify-release-tag.mjs", import.meta.url));
const highlights = "* **First change**: Summary one.\n* **Second change**: Summary two.";

function fixture(t, version, tags, entry = `## [${version}]\n\n### Highlights\n\n${highlights}`) {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-release-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", ...args], { cwd });
  git("init", "--quiet");
  git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.test", "commit", "--allow-empty", "-qm", "Fixture");
  for (const tag of tags) git("tag", "--no-sign", tag);
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ version }));
  writeFileSync(join(cwd, "CHANGELOG.md"), `## [Unreleased]\n\n${entry}\n`);
  return (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
}

test("release: initial version and explicit manifest version", (t) => {
  const run = fixture(t, "0.0.1", []);
  assert.equal(JSON.parse(run().stdout).tag, "v0.0.1");
  assert.match(run("v0.0.2").stderr, /matching package.json/);
  assert.match(run("latest").stderr, /matching package.json/);
});

test("release: rejects an initial sequence gap", (t) => {
  assert.match(fixture(t, "0.0.2", [])().stderr, /Expected v0.0.1 after the initial commit/);
});

test("release: increments the previous patch and ignores unrelated tags", (t) => {
  const run = fixture(t, "0.0.16", ["v1.0.0", "v0.0.16", "v0.0.15"]);
  const result = run("v0.0.16");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).previous, "v0.0.15");
});

test("release: accepts dash highlight bullets", (t) => {
  const dashed = highlights.replaceAll("* **", "- **");
  const result = fixture(t, "0.0.1", [], `## [0.0.1]\n\n### Highlights\n\n${dashed}`)();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).highlights, dashed.split("\n"));
});

test("release: cannot roll over early", (t) => {
  assert.match(fixture(t, "0.1.0", ["v0.0.998"])().stderr, /Expected v0.0.999/);
});

test("release: rolls over after patch 999", (t) => {
  const result = fixture(t, "0.1.0", ["v0.0.999"])();
  assert.equal(result.status, 0, result.stderr);
});

test("release: rejects missing and malformed highlights", (t) => {
  for (const entry of [
    "## [0.0.0]",
    "## [0.0.1]",
    "## [0.0.1]\n\n### Highlights\n\n" + Array(5).fill("* **Extra**: Point.").join("\n"),
    "## [0.0.1]\n\n### Highlights\n\n" + highlights.replace("Summary one.", "First \u2014 point."),
  ]) {
    const result = fixture(t, "0.0.1", [], entry)();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /needs two to four release highlights/);
  }
});
