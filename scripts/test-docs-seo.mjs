import assert from "node:assert/strict";
import { test } from "node:test";

import { categories, components, elements, guides } from "./components-manifest.mjs";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, indexDescription, metaDescription } from "./docs-seo.mjs";

const categoryName = Object.fromEntries(categories.map(cat => [cat.slug, cat.name]));

test("every reference page gets a unique description of search length", () => {
  const pages = [...components, ...elements, ...guides];
  const descriptions = pages.map(page => metaDescription(page, categoryName[page.category]));
  assert.equal(new Set(descriptions).size, pages.length);
  for (const text of descriptions) {
    assert.ok(text.length >= DESCRIPTION_MIN && text.length <= DESCRIPTION_MAX, text);
  }
});

test("the description starts with the tagline and counts the examples", () => {
  const text = metaDescription({ name: "Badge", tagline: "Compact status label.", examples: [1, 2] }, "Data display");
  assert.equal(
    text,
    "Compact status label. See 2 live examples of the Skeletonic CSS badge, from the Data display section, and copy the HTML into your project.",
  );
});

test("a long tagline falls back to a shorter offer", () => {
  const tagline = "x".repeat(70);
  const text = metaDescription({ name: "Widget", tagline }, "Forms");
  assert.equal(text, `${tagline} See a live example of the Skeletonic CSS widget and copy the HTML into your project.`);
});

test("a tagline that cannot fit is refused", () => {
  assert.throws(() => metaDescription({ name: "Tiny", tagline: "S." }, "X"), /no description for "Tiny"/);
  assert.throws(() => metaDescription({ name: "Huge", tagline: "y".repeat(170) }, "Forms"), /no description for "Huge"/);
});

test("the index description is of search length", () => {
  const text = indexDescription(44);
  assert.match(text, /all 44 Skeletonic CSS components/);
  assert.ok(text.length >= DESCRIPTION_MIN && text.length <= DESCRIPTION_MAX);
});
