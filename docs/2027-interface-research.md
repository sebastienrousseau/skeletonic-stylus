<!-- markdownlint-configure-file
{"MD043": {"headings": ["# Skeletonic interface research for 2027", "*"]}}
-->

# Skeletonic interface research for 2027

This outlook reflects browser support and published research available in
December 2026. The design directions are forecasts. The acceptance checks
below are testable against the current builds.

## Decisions

- **AI assistant.** Component catalogs separate the conversation, composer,
  suggestions and source links. Skeletonic uses native controls and labelled
  messages, adds links beside answers and identifies the local demonstration.
  The input stays on the device.
- **Review workbench.** A suggested action needs an owner, visible scope and
  a clear review point. Skeletonic uses a summary list and disclosures, and
  keeps the preview readable before an action system is connected.
- **Photo carousel.** Native scrolling supports touch, wheel and keyboard. A
  named control is easier to understand than a bare arrow. Skeletonic uses
  scroll snap, no timed rotation, labelled slide links and source credit, and
  reserves the frame before the image arrives.
- **Frosted cards.** Grouping can organise a dense interface. Text over
  changing imagery makes contrast harder to verify. Skeletonic puts text
  inside stable surfaces, uses blur sparingly, and supplies opaque surfaces
  for reduced transparency and forced colours.
- **Template catalog.** A reusable template needs category discovery, a live
  demo and a download. Skeletonic uses the SSG manifests for the catalogue
  and links to the theme repository's demos and archives. Content is
  available before search enhancement runs.

The catalog comparison covered CSS libraries, UI systems and AI components.
DaisyUI exposes template filtering and previews. shadcn/ui splits chat
interfaces into smaller parts. GOV.UK uses summary lists to review information
with a clear heading and label/value relationships.
[daisyUI Store][daisyui] · [shadcn/ui AI Elements][shadcn] ·
[GOV.UK summary lists][govuk]

## Research behind the decisions

Amershi et al. validated guidelines for expectation setting, correction,
feedback and user control. A CHI 2025 project demonstrated how task data can
drive generated interfaces with reusable UI specifications. For Skeletonic,
this favours composing semantic HTML with small components and explicit
states so people and authoring tools can inspect what is happening.
[Guidelines for Human-AI Interaction][hai] ·
[Generative and Malleable User Interfaces][malleable]

A CHI 2026 extended abstract studied the usability of generated mobile
interfaces. A 2026 source transparency preprint found different results
for hover cards and an aligned source sidebar as citation density changed.
Skeletonic's example gives short responses direct links. A larger research
interface would need to evaluate how users handle a full source list.
[CHI 2026 usability study][chi2026] ·
[Source transparency preprint][sources]

Cross-engine work on CSS and the WAI carousel pattern favour an approach that
starts with native scrolling and adds optional controls. The bento layout also
responds to its own container width so the same example fits a full page or a
narrow workspace. [Interop 2026][interop] ·
[WAI carousel pattern][wai-carousel] ·
[Chrome carousel guidance][chrome-carousel]

## What the theme audit found

The catalog has 59 manifests. Twenty-seven are gallery archetypes and 32 are
site themes with their own design systems. Fifteen site themes shipped
without a Core stylesheet. The other themes held copies that could drift.
The migration adds a checksum and load-order check for every theme. The 49
themes with shared heading and theme-control styles now use the Core ratio
for heading spacing and draw the theme icons with CSS. Nine older site
stylesheets also bundled their masthead controls in the Core file. Those
controls moved into the theme stylesheets so the current Core stays shared
and their existing navigation continues to work.

The local theme build checked gzip weight on 1,027 pages, verified structured
data on 911 pages and measured 2,827 colour-token pairs. Chromium checked
all 59 homepages at six widths in both light and dark mode. Axe checked the
homepages separately on mobile and desktop in both colour schemes. That
browser sample covers the shared chrome across the catalog. It cannot establish
conformance for every interactive state or template route.

## Working assumptions for 2027

- Keep generated markup auditable. Give prompts, answers, sources,
  proposals and status messages distinct HTML semantics and stable names.
  Human and automated checks can then work from the same DOM.
- Keep approval and inspection visible at the point of action. A layout
  should leave room for scope, source and ownership without relying on a
  separate drawer or a tooltip.
- Treat effects as enhancements. Reserve dimensions before loading media,
  retain scroll and reading order in the baseline, and check reduced motion,
  reduced transparency and forced colours before adopting a visual effect.
- Measure where people read and act. A perfect page-level performance score
  cannot show whether one control is vertically offset or a brand mark
  is cropped. Keep the component geometry checks beside the examples.

## Theme and component checks

- Compare the shared Core stylesheet by SHA-256 and check that it loads before
  theme overrides. Verify its ratio in the rendered DOM.
- Measure text rectangles on a single breadcrumb row, center the separator
  against that row, and test that media stays inside its reserved frame.
- Check rendered panels, headings, keyboard controls and dialog boundaries at
  phone, tablet, desktop and wide widths in both colour schemes.
- Test source links, disclosure, download, clipboard and the carousel as
  interactions. A screenshot does not exercise any of those paths.
- Preserve theme ownership of palette and typography. Apply the shared spacing
  scale and contrast checks without replacing the individual visual identity.

[daisyui]: https://daisyui.com/store/
[shadcn]: https://ui.shadcn.com/docs/ai-elements
[govuk]: https://design-system.service.gov.uk/components/summary-list/
[hai]: https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/
[malleable]: https://dl.acm.org/doi/10.1145/3706598.3713285
[chi2026]: https://doi.org/10.1145/3772363.3799002
[sources]: https://arxiv.org/abs/2601.14611
[interop]: https://webkit.org/blog/17818/announcing-interop-2026/
[wai-carousel]: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
[chrome-carousel]: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/carousel
