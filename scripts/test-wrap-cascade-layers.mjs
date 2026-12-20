import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  LAYERS,
  main,
  orderStatement,
  relativeLayers,
  wrap,
} from "./wrap-cascade-layers.mjs";

const quiet = () => {};

test("the order statement names every layer the sources use, in order", () => {
  assert.deepEqual(LAYERS, ["base", "layout", "elements", "components", "utilities"]);
  assert.equal(
    orderStatement(true),
    "@layer skeletonic.base,skeletonic.layout,skeletonic.elements,skeletonic.components,skeletonic.utilities;",
  );
  assert.match(orderStatement(false), /^@layer skeletonic\.base, skeletonic\.layout, /);
});

test("layer names inside the wrapper are relative to skeletonic", () => {
  assert.equal(
    relativeLayers("@layer skeletonic.elements,skeletonic.components;@layer skeletonic.elements{a{b:c}}"),
    "@layer elements, components;@layer elements{a{b:c}}",
  );
  assert.equal(relativeLayers("@layer skeletonic.base {\n"), "@layer base {\n");
  assert.equal(relativeLayers("@layer other{x{}}"), "@layer other{x{}}");
});

test("wrap keeps @charset first and nests nothing twice", () => {
  const css = '@charset "UTF-8";.a{}@layer skeletonic.utilities{.b{}}';
  const out = wrap(css, true);
  assert.ok(out.startsWith(`@charset "UTF-8";${orderStatement(true)}@layer skeletonic{`));
  assert.ok(!out.slice(out.indexOf("{")).includes("skeletonic."));
  assert.equal(wrap(out, true), null);
  const readable = wrap(".a{}\n", false);
  assert.ok(readable.startsWith(`${orderStatement(false)}\n@layer skeletonic {\n`));
  assert.equal(wrap(readable, false), null);
});

test("main wraps files in place, once, and reports unreadable ones", () => {
  const dir = mkdtempSync(join(tmpdir(), "wrap-layers-"));
  const file = join(dir, "x.min.css");
  writeFileSync(file, "@layer skeletonic.base{.a{}}");
  const logs = [];
  assert.equal(main([file], (m) => logs.push(m), quiet), 0);
  assert.equal(
    readFileSync(file, "utf8"),
    `${orderStatement(true)}@layer skeletonic{@layer base{.a{}}}`,
  );
  assert.equal(main([file], (m) => logs.push(m), quiet), 0);
  assert.match(logs[1], /already wrapped/);
  const errors = [];
  assert.equal(main([join(dir, "missing.css")], quiet, (m) => errors.push(m)), 1);
  assert.match(errors[0], /cannot read .*ENOENT/);
  assert.equal(main([], quiet, (m) => errors.push(m)), 2);
});
