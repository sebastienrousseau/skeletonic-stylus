#!/usr/bin/env node
/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Wraps a compiled CSS file in a single @layer skeletonic { … } block
 * with sub-layer ordering pre-declared at the top:
 *
 *   @layer skeletonic.base, skeletonic.layout, skeletonic.elements,
 *          skeletonic.components, skeletonic.utilities;
 *   @layer skeletonic { … original CSS … }
 *
 * The Stylus sources name their layers in full (`@layer
 * skeletonic.elements`). Inside the wrapper a name is relative to
 * `skeletonic`, so it is shortened to `elements`: left in full it would
 * create `skeletonic.skeletonic.elements`, a layer outside the declared
 * order that no consumer can address. Before this was fixed, a consumer's
 * `@layer skeletonic.components { … }` override lost to the library.
 *
 * Why a post-wrap rather than nesting @layer inside Stylus source:
 *   - Stylus is whitespace-significant; wrapping the entire @import
 *     tree in @layer would require re-indenting every imported partial
 *     and is fragile in the face of new components.
 *   - A post-wrap is idempotent, deterministic, and trivial to revert.
 *
 * Cascade rules: any consumer styles outside any layer beat the
 * skeletonic layer in the cascade. This is the desired property:
 * consumers no longer fight specificity wars to override the library.
 *
 * Cross-platform: pure Node, no shell, runs on macOS / Linux / WSL.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { argv, exit } from "node:process";
import { pathToFileURL } from "node:url";

export const LAYERS = ["base", "layout", "elements", "components", "utilities"];

/** The order statement, in the minified or the readable spelling. */
export function orderStatement(isMin) {
  const names = LAYERS.map((name) => `skeletonic.${name}`);
  return `@layer ${names.join(isMin ? "," : ", ")};`;
}

/** Makes every `@layer skeletonic.x` name in `body` relative: `x`. */
export function relativeLayers(body) {
  return body.replace(/@layer\s+([^{;]+)/g, (_, names) => {
    const relative = names
      .split(",")
      .map((name) => name.trim().replace(/^skeletonic\./, ""));
    return `@layer ${relative.join(", ")}${/\s$/.test(names) ? " " : ""}`;
  });
}

/** Returns `css` wrapped, or `null` when it is wrapped already. */
export function wrap(css, isMin) {
  const charset = css.match(/^@charset[^;]+;\s*/)?.[0] ?? "";
  const body = css.slice(charset.length);
  const order = orderStatement(isMin);
  if (body.startsWith(order)) {
    return null;
  }
  const inner = relativeLayers(body);
  return isMin
    ? `${charset}${order}@layer skeletonic{${inner.trim()}}`
    : `${charset}${order}\n@layer skeletonic {\n${inner}\n}\n`;
}

/** Wraps each file in place; returns the number that could not be read. */
export function main(targets, log = console.log, error = console.error) {
  if (targets.length === 0) {
    error(
      "wrap-cascade-layers: usage: node wrap-cascade-layers.mjs <css-file> [<css-file> ...]",
    );
    return 2;
  }
  let failed = 0;
  for (const target of targets) {
    let css;
    try {
      css = readFileSync(target, "utf8");
    } catch (err) {
      error(`wrap-cascade-layers: cannot read ${target}: ${err.code}`);
      failed++;
      continue;
    }
    const wrapped = wrap(css, target.endsWith(".min.css"));
    if (wrapped === null) {
      log(`wrap-cascade-layers: ${target} already wrapped, skipping`);
      continue;
    }
    writeFileSync(target, wrapped);
    log(`wrap-cascade-layers: wrapped ${target} (${wrapped.length} bytes)`);
  }
  return failed ? 1 : 0;
}

// The command-line entry: the tests call main() directly.
/* node:coverage ignore next 3 */
if (import.meta.url === pathToFileURL(argv[1]).href) {
  exit(main(argv.slice(2)));
}
