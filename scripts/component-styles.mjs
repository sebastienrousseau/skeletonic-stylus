/**
 * Skeletonic Stylus Library
 * https://skeletonic.com
 *
 * Helpers for the per-component stylesheets. skeletonic-ui.min.css carries
 * every component, about 17 kB over the wire; a page that shows one button
 * should not pay for 44 components. The UI bundle is also emitted as:
 *
 *   css/core/skeletonic-ui-base.min.css   configuration, helpers, grid,
 *                                          elements and utilities
 *   css/components/<name>.min.css          one component each
 *
 * Base plus every component is the bundle, rule for rule: rulesOutside() and
 * rulesInside() let split-ui-bundle.mjs prove it on every build.
 */
import postcss from "postcss";

export const COMPONENTS_LAYER = "skeletonic.components";

const COMPONENTS_IMPORT =
  /\n\/\/ Components\n@layer skeletonic\.components\n {2}@import "components\/_contents\.styl"\n/;

/** Component names in bundle order, from components/_contents.styl. */
export function componentNames(contents) {
  const names = [...contents.matchAll(/^@import ['"]([\w-]+)\.styl['"]$/gm)].map(
    (match) => match[1],
  );
  if (names.length === 0) throw new Error("component-styles: no component imports found");
  return names;
}

/** The UI entry point without its components: the base stylesheet's source. */
export function baseSource(uiSource) {
  if (!COMPONENTS_IMPORT.test(uiSource)) {
    throw new Error("component-styles: the components import is not where expected");
  }
  return uiSource.replace(COMPONENTS_IMPORT, "\n");
}

/**
 * One component's source. The configuration is imported for its variables;
 * the CSS it emits is the prefix that stripPrefix() removes again.
 */
export function componentSource(name) {
  return [
    '@import "configurations/_contents.styl"',
    "",
    `@layer ${COMPONENTS_LAYER}`,
    `  @import "components/${name}.styl"`,
    "",
  ].join("\n");
}

export function stripPrefix(css, prefix, label) {
  if (!css.startsWith(prefix)) {
    throw new Error(`component-styles: ${label} does not start with the configuration output`);
  }
  return css.slice(prefix.length);
}

function context(node) {
  const path = [];
  for (let parent = node.parent; parent && parent.type !== "root"; parent = parent.parent) {
    path.unshift(`@${parent.name} ${parent.params}`);
  }
  return path.join(" > ");
}

function normal(text) {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Every rule and childless at-rule, in order, as `context | selector { decls }`
 * with whitespace normalised, so two stylesheets compare as lists.
 */
export function ruleList(css) {
  const list = [];
  postcss.parse(css).walk((node) => {
    if (node.type === "rule") {
      const decls = node.nodes
        .filter((child) => child.type === "decl")
        .map((d) => `${d.prop}:${normal(d.value)}${d.important ? "!important" : ""}`);
      list.push(`${context(node)} | ${normal(node.selector)} { ${decls.join("; ")} }`);
    } else if (node.type === "atrule" && !node.nodes) {
      list.push(`${context(node)} | @${node.name} ${normal(node.params)}`);
    }
  });
  return list;
}

// Built files wrap the sources in `@layer skeletonic`, where the layer is
// named relatively: `@layer skeletonic > @layer components`.
const inLayer = (entry) => /@layer (skeletonic\.)?components( |$)/.test(entry.split(" | ")[0]);

/** Entries inside the components layer. */
export function rulesInside(list) {
  return list.filter(inLayer);
}

/** Entries outside the components layer. */
export function rulesOutside(list) {
  return list.filter((entry) => !inLayer(entry));
}

/**
 * A selector reduced to what static markup shows: pseudo-classes and
 * pseudo-elements, attribute tests and `is-` state classes are dropped, so a
 * rule for `.tabs [aria-selected="true"]:hover` still matches a page with
 * `.tabs`. Erring wide only costs a stylesheet a page did not need; erring
 * narrow would leave a component unstyled. Returns null when nothing
 * specific is left.
 */
export function reduceSelector(selector) {
  let reduced = selector;
  // Innermost parentheses first, so :not(:is(.a)) and the like collapse whole.
  while (/\([^()]*\)/.test(reduced)) reduced = reduced.replace(/\([^()]*\)/g, "");
  reduced = reduced
    .replace(/\[[^\]]*\]/g, "")
    .replace(/::?[\w-]+/g, "")
    .replace(/\.is-[\w-]+/g, "")
    .replace(/\s*([>+~])\s*/g, " $1 ")
    .replace(/\s+/g, " ")
    .trim();
  const compounds = reduced.split(/ [>+~] | /).filter(Boolean);
  if (compounds.length === 0) return null;
  // A combinator left without a compound on one side becomes the universal one.
  reduced = reduced.replace(/^([>+~]) /, "* $1 ").replace(/ ([>+~])$/, " $1 *");
  reduced = reduced.replace(/([>+~]) (?=[>+~])/g, "$1 * ");
  return compounds.some((c) => c !== "*" && c !== "html" && c !== "body")
    ? reduced
    : null;
}

/** The reduced selectors of one component's stylesheet, without duplicates. */
export function pageSelectors(css) {
  const selectors = new Set();
  postcss.parse(css).walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    for (const selector of rule.selectors) {
      const reduced = reduceSelector(selector);
      if (reduced) selectors.add(reduced);
    }
  });
  return [...selectors];
}

/** The stylesheet links for a page, in bundle order, after the base link. */
export function linkTags(prefix, names) {
  return names
    .map((name) => `<link rel="stylesheet" href="${prefix}css/components/${name}.min.css" />`)
    .join("\n    ");
}
