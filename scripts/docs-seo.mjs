/**
 * Search metadata for the component reference at docs.skeletonic.com.
 *
 * A component's tagline is one short sentence, written for the page header;
 * alone it is too short for a meta description, which search engines show
 * in full between about 110 and 160 characters. The description adds what
 * the page offers to the tagline, choosing the longest wording that fits,
 * and the build stops if none does.
 */

export const DESCRIPTION_MIN = 110;
export const DESCRIPTION_MAX = 160;

/** Candidate sentences after the tagline, longest first. */
function offers(name, category, count) {
  const examples = count === 1 ? "a live example" : `${count} live examples`;
  return [
    `See ${examples} of the Skeletonic CSS ${name}, from the ${category} section, and copy the HTML into your project.`,
    `See ${examples} of the Skeletonic CSS ${name} and copy the HTML into your project.`,
    `Skeletonic CSS ${category} component: ${examples} with HTML to copy.`,
    `Skeletonic CSS: ${examples} with HTML to copy.`,
  ];
}

/**
 * The meta description for one reference page.
 *
 * @param {{name: string, tagline: string, examples?: unknown[]}} component
 * @param {string} category The category's display name, e.g. "Forms".
 * @returns {string}
 */
export function metaDescription(component, category) {
  const lower = component.name.toLowerCase();
  const count = component.examples?.length ?? 1;
  for (const offer of offers(lower, category, count)) {
    const text = `${component.tagline} ${offer}`;
    if (text.length <= DESCRIPTION_MAX) {
      if (text.length < DESCRIPTION_MIN) break;
      return text;
    }
  }
  throw new Error(
    `docs-seo: no description for "${component.name}" fits ${DESCRIPTION_MIN}-${DESCRIPTION_MAX} characters; shorten or lengthen its tagline`,
  );
}

/** The description of the component index page. */
export function indexDescription(count) {
  return `Browse all ${count} Skeletonic CSS components by category. Each has a live example, its source stylesheet and the HTML to copy into your project.`;
}
