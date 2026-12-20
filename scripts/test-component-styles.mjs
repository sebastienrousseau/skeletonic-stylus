import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  baseSource,
  componentNames,
  componentSource,
  linkTags,
  pageSelectors,
  reduceSelector,
  ruleList,
  rulesInside,
  rulesOutside,
  stripPrefix,
} from "./component-styles.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("componentNames lists the bundle's components in order", () => {
  const names = componentNames(read("src/stylus/components/_contents.styl"));
  assert.equal(names.length, 44);
  assert.deepEqual(names.slice(0, 3), ["alert", "badge", "card"]);
  assert.deepEqual(componentNames(`@import "a-b.styl"\n// @import 'c.styl'\n`), ["a-b"]);
  assert.throws(() => componentNames("// nothing\n"), /no component imports/);
});

test("baseSource drops only the components import", () => {
  const ui = read("src/stylus/skeletonic-ui.styl");
  const base = baseSource(ui);
  assert.ok(!base.includes("components/_contents.styl"));
  assert.ok(base.includes('@import "elements/_contents.styl"'));
  assert.ok(base.includes('@import "utilities/_contents.styl"'));
  assert.equal(ui.length - base.length, '// Components\n@layer skeletonic.components\n  @import "components/_contents.styl"\n'.length);
  assert.throws(() => baseSource("@import 'x'\n"), /not where expected/);
});

test("componentSource imports the configuration, then the component in its layer", () => {
  assert.equal(
    componentSource("card"),
    '@import "configurations/_contents.styl"\n\n@layer skeletonic.components\n  @import "components/card.styl"\n',
  );
});

test("stripPrefix removes the configuration output or refuses", () => {
  assert.equal(stripPrefix(":root{}.a{}", ":root{}", "a"), ".a{}");
  assert.throws(() => stripPrefix(".a{}", ":root{}", "card"), /card does not start/);
});

test("ruleList normalises rules and childless at-rules with their context", () => {
  const css = `@charset "UTF-8";
@layer a, b;
@layer skeletonic { @layer components {
  .x  >  .y { color : red ; margin: 0 !important; /* note */ }
} }
@layer skeletonic.components { .z { color: blue } }
@layer skeletonic { @layer componentsx { .w { color: green } } }
@keyframes spin { to { rotate: 1turn } }`;
  assert.deepEqual(ruleList(css), [
    ' | @charset "UTF-8"',
    " | @layer a, b",
    "@layer skeletonic > @layer components | .x > .y { color:red; margin:0!important }",
    "@layer skeletonic.components | .z { color:blue }",
    "@layer skeletonic > @layer componentsx | .w { color:green }",
    "@keyframes spin | to { rotate:1turn }",
  ]);
  const list = ruleList(css);
  assert.equal(rulesInside(list).length, 2);
  assert.equal(rulesOutside(list).length, 4);
});

test("reduceSelector keeps what static markup shows", () => {
  assert.equal(reduceSelector('.tabs [aria-selected="true"]:hover'), ".tabs");
  assert.equal(reduceSelector(".navbar.is-open .nav-link::after"), ".navbar .nav-link");
  assert.equal(reduceSelector(".a:not(:is(.b, .c)) > .d"), ".a > .d");
  assert.equal(reduceSelector('input[type="checkbox"]:checked ~ #sidebar'), "input ~ #sidebar");
  assert.equal(reduceSelector(':where([dir="rtl"]) > .x'), "* > .x");
  assert.equal(reduceSelector(".x > :hover"), ".x > *");
  assert.equal(reduceSelector(".x + [hidden] ~ .y"), ".x + * ~ .y");
  assert.equal(reduceSelector(":root"), null);
  assert.equal(reduceSelector("html body"), null);
  assert.equal(reduceSelector("[data-state]"), null);
  assert.equal(reduceSelector("*"), null);
});

test("pageSelectors skips keyframes and repeats", () => {
  const css = `.a:hover{} .a:focus{} :root{} @keyframes k { from {} to {} } @media (x) { .b, .c::before {} }`;
  assert.deepEqual(pageSelectors(css), [".a", ".b", ".c"]);
});

test("linkTags writes one link per component", () => {
  assert.equal(linkTags("/", []), "");
  assert.equal(
    linkTags("../", ["card", "kbd"]),
    '<link rel="stylesheet" href="../css/components/card.min.css" />\n    <link rel="stylesheet" href="../css/components/kbd.min.css" />',
  );
});
