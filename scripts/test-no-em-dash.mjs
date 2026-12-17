import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// The writing standard rules out the em dash (U+2014) in prose, code and
// docs alike: use a comma, a colon or parentheses. A tool that has to name
// the character writes it as an escape, so no tracked file holds it.
const EM_DASH = "\u2014";
const root = fileURLToPath(new URL("..", import.meta.url));

export function filesWithEmDash(cwd) {
  try {
    const out = execFileSync("git", ["grep", "-l", "-F", EM_DASH], { cwd, encoding: "utf8" });
    return out.split("\n").filter(Boolean);
  } catch (error) {
    if (error.status === 1) return [];
    throw error;
  }
}

test("no tracked file contains an em dash", () => {
  assert.deepEqual(filesWithEmDash(root), []);
});

function repo(t, files) {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-em-dash-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(cwd, name), text);
  execFileSync("git", ["init", "--quiet"], { cwd });
  execFileSync("git", ["add", "."], { cwd });
  return cwd;
}

test("em dash gate: names each tracked file that holds one", (t) => {
  const cwd = repo(t, { "a.md": `one ${EM_DASH} two\n`, "b.md": "one, two\n" });
  assert.deepEqual(filesWithEmDash(cwd), ["a.md"]);
});

test("em dash gate: a clean tree passes", (t) => {
  assert.deepEqual(filesWithEmDash(repo(t, { "b.md": "one: two\n" })), []);
});

test("em dash gate: outside a repository it fails loudly", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-no-repo-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  assert.throws(() => filesWithEmDash(cwd));
});
