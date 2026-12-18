#!/usr/bin/env node
/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Emits the UI bundle a second time, split: css/core/skeletonic-ui-base.css
 * and css/components/<name>.css (see component-styles.mjs for why).
 *
 *   node split-ui-bundle.mjs compile   Stylus to plain CSS, before the same
 *                                      prettier, stylelint and autoprefixer
 *                                      passes the bundle gets.
 *   node split-ui-bundle.mjs finish    Minify, wrap in the cascade layers,
 *                                      then prove base plus components equals
 *                                      the bundle, rule for rule.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { argv, exit } from "node:process";
import { fileURLToPath } from "node:url";
import stylus from "stylus";
import {
  baseSource,
  componentNames,
  componentSource,
  ruleList,
  rulesInside,
  rulesOutside,
  stripPrefix,
} from "./component-styles.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "src/stylus");
const core = resolve(root, "dist/css/core");
const out = resolve(root, "dist/css/components");
const bin = (name) => resolve(root, "node_modules/.bin", name);

const read = (path) => readFileSync(path, "utf8");
const names = componentNames(read(resolve(src, "components/_contents.styl")));
const base = resolve(core, "skeletonic-ui-base.css");
const unminified = [base, ...names.map((name) => resolve(out, `${name}.css`))];

function render(source, filename) {
  return stylus(source).set("filename", resolve(src, filename)).set("paths", [src]).render();
}

function compile() {
  mkdirSync(out, { recursive: true });
  writeFileSync(base, render(baseSource(read(resolve(src, "skeletonic-ui.styl"))), "base.styl"));
  const prefix = render('@import "configurations/_contents.styl"\n', "config.styl");
  for (const name of names) {
    const css = render(componentSource(name), `${name}.styl`);
    writeFileSync(resolve(out, `${name}.css`), stripPrefix(css, prefix, name));
  }
  console.log(`split-ui-bundle: compiled the base and ${names.length} components`);
}

function finish() {
  const minified = unminified.map((file) => file.replace(/\.css$/, ".min.css"));
  unminified.forEach((file, i) => execFileSync(bin("csso"), [file, "-o", minified[i]]));
  execFileSync("node", [resolve(root, "scripts/wrap-cascade-layers.mjs"), ...unminified, ...minified], {
    stdio: "ignore",
  });

  const bundle = ruleList(read(resolve(core, "skeletonic-ui.css")));
  const [baseList, ...componentLists] = unminified.map((file) => ruleList(read(file)));
  const wanted = [
    [rulesOutside(bundle), rulesOutside(baseList), "outside the components layer"],
    [rulesInside(bundle), componentLists.flatMap(rulesInside), "in the components layer"],
  ];
  let failed = false;
  for (const [expected, actual, where] of wanted) {
    const at = expected.findIndex((entry, i) => entry !== actual[i]);
    if (at !== -1 || expected.length !== actual.length) {
      const i = at === -1 ? Math.min(expected.length, actual.length) : at;
      console.error(`split-ui-bundle: ${where}, rule ${i} differs from the bundle`);
      console.error(`  bundle: ${expected[i]}\n  split:  ${actual[i]}`);
      failed = true;
    }
  }
  if (rulesInside(baseList).length || componentLists.some((list) => rulesOutside(list).length > 1)) {
    console.error("split-ui-bundle: a rule is in the wrong file");
    failed = true;
  }
  if (failed) exit(1);
  console.log(`split-ui-bundle: base and ${names.length} components equal the bundle, ${bundle.length} rules`);
}

const phases = { compile, finish };
if (!phases[argv[2]]) {
  console.error("split-ui-bundle: usage: node split-ui-bundle.mjs compile|finish");
  exit(2);
}
phases[argv[2]]();
