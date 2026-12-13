#!/usr/bin/env node
/**
 * Skeletonic Stylus CLI Tests
 * Tests skeletonic init, add, list, version, and error handling.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const cliPath = join(repoRoot, "scripts", "cli.mjs");
const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));

function runCli(args, options = {}) {
  try {
    const preload = options.preload
      ? ["--import", `data:text/javascript,${encodeURIComponent(options.preload)}`]
      : [];
    const stdout = execFileSync(process.execPath, [...preload, cliPath, ...args], {
      cwd: options.cwd || repoRoot,
      encoding: "utf8",
      input: options.input,
      env: { ...process.env, ...(options.env || {}) },
      stdio: ["pipe", "pipe", "pipe"],
    });
    return { status: 0, stdout, stderr: "" };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: err.stdout?.toString() || "",
      stderr: err.stderr?.toString() || "",
    };
  }
}

test("CLI: --version returns current package version", () => {
  const { status, stdout } = runCli(["--version"]);
  assert.equal(status, 0);
  assert.equal(stdout.trim(), pkg.version);
});

test("CLI: --help prints usage help", () => {
  const { status, stdout } = runCli(["--help"]);
  assert.equal(status, 0);
  assert.match(stdout, /Usage:/);
  assert.match(stdout, /skeletonic init/);
});

test("CLI: list outputs available components", () => {
  const { status, stdout } = runCli(["list"]);
  assert.equal(status, 0);
  assert.match(stdout, /components shipped/);
  assert.match(stdout, /card/);
  assert.match(stdout, /alert/);
  assert.match(stdout, /navbar/);
  assert.doesNotMatch(stdout, /_contents/);
});

test("CLI: init scaffolds starter files in target folder", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "skeletonic-test-init-"));
  try {
    const { status, stdout } = runCli(["init"], { cwd: tempDir });
    assert.equal(status, 0);
    assert.match(stdout, /Done/);

    const indexHtml = join(tempDir, "index.html");
    const indexStyl = join(tempDir, "styles", "index.styl");

    assert.ok(existsSync(indexHtml), "index.html was created");
    assert.ok(existsSync(indexStyl), "styles/index.styl was created");

    const htmlContent = readFileSync(indexHtml, "utf8");
    assert.match(htmlContent, /Hello, Skeletonic/);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("CLI: add copies an existing component to styles/components/", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "skeletonic-test-add-"));
  try {
    const { status, stdout } = runCli(["add", "card"], { cwd: tempDir });
    assert.equal(status, 0);
    assert.match(stdout, /copied card\.styl/);

    const targetFile = join(tempDir, "styles", "components", "card.styl");
    assert.ok(existsSync(targetFile), "card.styl was copied");

    const cardContent = readFileSync(targetFile, "utf8");
    assert.match(cardContent, /\.card/);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("CLI: add non-existent component fails with error", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "skeletonic-test-nonexistent-"));
  try {
    const { status, stderr } = runCli(["add", "unknown-component-xyz"], { cwd: tempDir });
    assert.equal(status, 1);
    assert.match(stderr, /No component named/);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("CLI: add with no argument fails with helpful error", () => {
  const { status, stderr } = runCli(["add"]);
  assert.equal(status, 1);
  assert.match(stderr, /requires a component name/);
});

test("CLI: an unknown command prints usage and exits with an error", () => {
  const { status, stdout, stderr } = runCli(["unknown"]);
  assert.equal(status, 1);
  assert.match(stdout, /Usage:/);
  assert.match(stderr, /Unknown command: unknown/);
});

test("CLI: init respects an interactive response and existing files", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-interactive-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const preload = "process.stdin.isTTY = true;";

  const declined = runCli(["init"], { cwd, input: "no\n", preload });
  assert.equal(declined.status, 0);
  assert.match(declined.stdout, /cancelled/);
  assert.equal(existsSync(join(cwd, "styles")), false);

  const index = join(cwd, "index.html");
  writeFileSync(index, "existing HTML");
  const accepted = runCli(["init"], { cwd, input: "\n", preload });
  assert.equal(accepted.status, 0);
  assert.match(accepted.stdout, /1 file created/);
  assert.equal(readFileSync(index, "utf8"), "existing HTML");
  assert.ok(existsSync(join(cwd, "styles", "index.styl")));

  const repeated = runCli(["init"], { cwd, input: "yes\n", preload });
  assert.equal(repeated.status, 0);
  assert.match(repeated.stdout, /0 files created/);
});

test("CLI: add leaves an existing component intact", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-existing-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));

  assert.equal(runCli(["add", "card"], { cwd }).status, 0);
  const component = join(cwd, "styles", "components", "card.styl");
  writeFileSync(component, "edited component");

  const attempt = runCli(["add", "card"], { cwd });
  assert.equal(attempt.status, 1);
  assert.match(attempt.stderr, /Refusing to overwrite/);
  assert.equal(readFileSync(component, "utf8"), "edited component");
});

test("CLI: list and add handle an absent component directory", () => {
  const preload = `
    import fs from "node:fs";
    import { basename } from "node:path";
    import { syncBuiltinESMExports } from "node:module";

    const existsSync = fs.existsSync;
    fs.existsSync = path => basename(path) !== "components" && existsSync(path);
    syncBuiltinESMExports();
    process.stdout.isTTY = true;
  `;
  const list = runCli(["list"], { preload });
  assert.equal(list.status, 0);
  assert.match(list.stdout, /0 components/);
  assert.match(list.stdout, /\x1b\[1m/);

  const add = runCli(["add", "card"], { preload });
  assert.equal(add.status, 1);
  assert.match(add.stderr, /No component named "card"/);
});

test("CLI: add propagates unexpected filesystem errors", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "skeletonic-test-read-error-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const preload = `
    import fs from "node:fs";
    import { basename } from "node:path";
    import { syncBuiltinESMExports } from "node:module";

    const readFileSync = fs.readFileSync;
    fs.readFileSync = (path, ...options) => {
      if (typeof path === "string" && basename(path) === "card.styl") {
        throw Object.assign(new Error("Component read failed"), { code: "EIO" });
      }
      return readFileSync(path, ...options);
    };
    syncBuiltinESMExports();
  `;

  const { status, stderr } = runCli(["add", "card"], { cwd, preload });
  assert.equal(status, 1);
  assert.match(stderr, /Component read failed/);
  assert.equal(existsSync(join(cwd, "styles", "components", "card.styl")), false);
});
