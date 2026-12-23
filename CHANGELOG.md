<!-- markdownlint-configure-file
{"MD043": {"headings": ["## [Unreleased]", "+"]}}
-->

<!-- markdownlint-disable MD024 MD033 MD036 MD041 -->

All notable changes to **`@sebastienrousseau/skeletonic-stylus`** are
documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this
project adheres to
[Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Changes

- Sign the GitHub release assets. The publish job attests the package
  tarball and the SBOM with SLSA build provenance and attaches the
  Sigstore bundle as `skeletonic-stylus-<version>.sigstore.json`, listed
  in the checksums, so `gh attestation verify` can check either asset and
  OpenSSF Scorecard counts the release as signed.

### Fixes

- Fix the cascade layer names in every built stylesheet. The sources name
  their layers in full (`@layer skeletonic.components`) and the build then
  wrapped them in `@layer skeletonic`, so the rules sat in
  `skeletonic.skeletonic.components`, outside the declared order. An
  override written in the documented `@layer skeletonic.components` lost
  to the library; it now wins, as a browser test confirms. The declared
  order now lists the layers the sources use: `base`, `layout`,
  `elements`, `components`, `utilities`. The unused `reset` and `tokens`
  names are gone.

## [0.0.17] - 2026-12-19

### Changes

- Publish the UI add-on split as well as whole:
  `css/core/skeletonic-ui-base.min.css`
  holds the configuration, helpers, grid, elements and utilities, and
  `css/components/<name>.min.css` holds one component each. Base plus every
  component equals the bundle rule for rule, which the build checks. The
  component reference links only the stylesheets each page uses.
- Serve every docs image from cloudcdn.pro: the logo, favicon, avatar and
  social card move to `cloudcdn.pro/skeletonic/v1/`, and the `assets/` and
  `images/` folders are gone. The build stops if the deployed directory
  holds an image or names one at another address. The docs favicon had been
  an empty file, and the stylesheet READMEs linked a logo that no longer
  existed; both now show the logo.
- Serve the component reference at docs.skeletonic.com from Cloudflare
  Workers instead of GitHub Pages. Each deploy notifies IndexNow of the pages
  that changed, and every reference page has a full description and valid
  structured data.

### Highlights

- **Per-component stylesheets**: Load the UI base and only the components used.
- **Docs on Cloudflare**: The reference deploys to Workers and notifies
  IndexNow.

## [0.0.16] - 2026-12-18

### Changes

- Add optional UI styles and reference examples for file input, steps, summary
  lists and meters.

- Share a fluid golden-ratio scale across Core, UI and Starter for typography,
  layout gaps and control dimensions. Core and UI also derive corner radii from
  that scale. The standard control keeps a 44 px minimum. Button and link
  transitions animate paint properties without delaying reflow.

- Give the component reference a compact mobile directory and show the HTML
  for each live example on demand.

- Add a standalone starter stylesheet with fluid type, responsive layout,
  system themes and basic controls. Type, gaps and control sizes share a
  viewport-based scale. The build enforces a 1,000-byte gzip budget.

### Highlights

- **Golden-ratio scale**: Core, UI and Starter share one fluid scale.
- **Starter stylesheet**: Themes and controls in under 1,000 bytes gzipped.
- **Sequential tags**: Each historical release advances the patch number.
- **Release checks**: CI checks the next tag and runs an npm dry run.

Historical release links use the new Git tags. Published npm archives retain
the version recorded in their original manifests.

## [0.0.15] - 2026-12-12

**Security**

- **minimatch 11.0.10** (GHSA-3924-r96c-gp9w, which covers 11.0.6 to
  11.0.9). The pnpm override and the stylint package extension now floor
  minimatch at 11.0.10; the lockfile resolves 11.0.12.
- **minimatch 11.0.9 and glob 14.0.6** (GHSA-cf2h-pxjq-68xw,
  GHSA-c859-jr93-m5j4, GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g). The pnpm
  overrides now floor minimatch at 11.0.8 and glob at 14.0.6, so no
  affected version can resolve.
- **minimatch 11.0.4 and glob 14.0.3 across the dev toolchain**
  (GHSA-g3hv-75wg-m249, GHSA-3g3m-2fjr-6pw4). Neither advisory has a fix
  below those majors. stylint 2.0.0 pinned glob 7.0.4, which cannot run on
  minimatch 11, so `patches/stylint@2.0.0.patch` moves it to `globSync` and
  a direct `Minimatch` for its `exclude` rules. Its findings are unchanged.

**Fixed**

- **The stylesheet passes Stylelint's standard rules where Stylus allows.**
  Findings on `skeletonic.css` drop from 197 to 52, and every page renders
  as before: across all 55 showcase pages at 400 and 1280 px in light and
  dark, every element keeps its computed style, position and size, hover
  states included.
  - OKLCH colours give lightness as a percentage and hue in degrees
    (`oklch(40% 0.2 250deg)`), the 56 tokens in `colors.styl` and
    `variables.styl`.
  - Literal `rgba()` colours are written `rgb(0 0 0 / 5%)`, wrapped in
    `unquote()` because Stylus otherwise compiles that form to `#000`,
    dropping the alpha.
  - Deprecated properties are replaced by their standard equivalents:
    `word-wrap` by `overflow-wrap`, `word-break: break-word` by
    `overflow-wrap: anywhere` (its definition in CSS Text 3), and
    `clip: rect(0 0 0 0)` by `clip-path: inset(50%)` in the visually
    hidden helpers. `text-size-adjust` is written unprefixed and
    Autoprefixer adds the prefixes the browserslist needs.
  - The font stack names `system-ui` instead of `BlinkMacSystemFont`, its
    older alias in Chrome; Firefox, which ignored the alias, now uses the
    system font too. Font names and `optimizelegibility` are lower case.
  - One `:root` rule and one base `.container` rule instead of two each.
    The first `.container` rule also asked for `width: min(100%, 84rem)`,
    which Stylus evaluated itself into a fixed `84rem`; the second rule's
    `width: 96%` overrode it, so the merged rule keeps the values that
    applied.
- **What still differs from the standard rules, and why.** Media queries
  stay in `min-width` form: Stylus 0.64 cannot parse range syntax. Hex
  colours stay long, as this repository's own `.stylelintrc.json` requires.
  `grid-template-rows: masonry` is the masonry grid's opt-in for browsers
  that implement it. The vendor prefixes are Autoprefixer's, and the
  blank-line rules concern the formatting of generated output.
- **ssg 0.0.77.** `mise.toml` pinned 0.0.63; the showcase now builds with
  the current release, as the CI workflows install from that file.
- **The CDN check could fail URLs it never requested.** The publish workflow
  polled four CDN URLs against one shared five-minute deadline, so a slow first
  URL consumed the whole budget and the remaining three were reported as timed
  out without a single request being sent. That is how v3.0.0 failed this step
  while all four URLs were live. Each URL now has its own ten-minute budget.

---

## [0.0.14] - 2026-09-19

**Breaking changes**

Four defaults changed. Each is deliberate and each is visible without touching
your markup, which is why this is a major rather than a minor.

- **Node 22 is the floor.** `engines` was `>=18`; Node 18 and 20 are both past
  end of life. Installing on Node 20 now warns.
- **The default font is the system stack, not `'Open Sans'`.** Import the fonts
  module to get the old face back: the library always shipped it as optional,
  the reset simply ignored that.
- **Buttons are sentence case.** `text-transform: uppercase` and the letter
  spacing that went with it are gone.
- **Radius, elevation and motion are on a token scale.** 21 radius values
  became five, ten shadows became four, eight durations became four, so
  individual components move by a pixel or two and some shadows are shallower.
  Override the tokens in `:root` rather than the components.

Two more changes alter rendering without being defaults you chose: avatar
groups now stack left to right instead of right to left, and the utilities
layer is in the bundle for the first time, so `.gap-*`, `.m-*` and `.p-*` take
effect where they previously did nothing.

**Added**

- **Five components**: `collapsible`, `alert-dialog`, `item`, `menubar` and
  `sidebar`: the shadcn/ui primitives that were both absent here and
  achievable without JavaScript. The rest stay out on purpose: seven need script
  to mean anything (combobox, calendar, date-picker, data-table, chart,
  context-menu, resizable) and seven are shadcn's AI-chat kit rather than
  general primitives.
- **Reference pages for the styled HTML elements**: `button`, `input`,
  `textarea`, `label`, `table`, `fieldset`, `toggle`, `code`, `divider`, `list`,
  `image` and `clipboard`. These live in `src/stylus/elements/` and the
  reference only covered `src/stylus/components/`, so the library looked like it
  lacked controls it has always had. The coverage check now runs over both
  directories, so an undocumented stylesheet fails the build either way.
- **Design tokens for radius, control geometry, elevation and motion.** Radius
  had reached 21 distinct values, six of them within two pixels of each other;
  shadows ten; and `.15s` and `150ms` were the same duration written two ways
  across 51 declarations. Five radius steps, one control-height scale with 44px
  as the default, four elevation steps and four durations now carry the library.
- **`scripts/layout-audit.mjs`** renders every page at three widths in both
  colour schemes and fails on content pushed past the viewport, empty examples,
  overlays opening away from their trigger, and library styling landing on
  syntax-highlighter tokens.
- **A `Utilities` reference page** documenting the flex, gap, padding and margin
  helpers. The `.gap-*` utilities below are new API, and an undocumented utility
  is one nobody uses.
- **`.gap-*` utilities** on the same golden-ratio scale as the padding and
  margin utilities. Without them there was no way to space the children of a
  `.flex` or grid container except an inline `style` attribute, which any
  consumer shipping `style-src 'self'` silently drops.
- **`scripts/css-validate.mjs`** checks every compiled declaration in a real
  browser and fails the build on anything discarded at parse time or invalidated
  after `var()` substitution. It is what found the two bugs above; 6,739
  declarations now pass.
- **A component reference at `/components/`**, one page per primitive, in the
  shape a CSS library's documentation needs: a category sidebar, and for each
  example prose, the component rendered live, and the exact markup to copy. The
  landing page stays a landing page.
- **`scripts/components-manifest.mjs` and
  `scripts/generate-component-docs.mjs`**
  generate those pages and check the manifest against
  `src/stylus/components/` in *both* directions: a component with no page
  fails the build, and so does a page for a component that no longer exists.
  Each example's markup is emitted twice, live and as the code sample, from one
  string, so the two cannot drift.

- **Static showcase generation via cargo-ssg**: the showcase is now generated
  from `content/` and `_layouts/` per `ssg.toml` instead of a hand-maintained
  `index.html`, with `scripts/build-ssg.mjs` driving the build.
- **`scripts/fix-ssg-seo.mjs`**: rebuilds `sitemap.xml` deterministically from
  the pages the build actually produced, and drops the placeholder
  `news-sitemap.xml` this site has no use for.
- **`scripts/lint-content.mjs`**: fails the build when a blank line inside a
  raw-HTML block in `content/` would silently ship the markup as escaped text.
- **`mise.toml`**: pins `cargo:ssg` so contributors and CI build with the same
  generator. Both workflows install it via `jdx/mise-action`.
- **Social card**: `images/screenshot.png` with `og:image`, `twitter:image`,
  dimensions, alt text and JSON-LD: the previous `og:image` was a dead link.
- **`.select-field`**: additive wrapper that draws the select chevron on the
  wrapper, so the control sits on a flat, machine-checkable background.

**Fixed**

- **The documentation site pointed at a hostname that does not exist.**
  `base_url` was `https://docs.skeletonic.io`, which has no DNS record, so every
  canonical link, `og:url`, sitemap entry and feed URL published by the last
  deploy resolved to nothing. The site is `https://docs.skeletonic.com`.
  cargo-ssg also emits an empty `CNAME` into the output, which GitHub Pages
  reads as "no custom domain"; `fix-ssg-seo.mjs` now derives that file from
  `base_url` so the hostname and the URLs in the pages cannot disagree.
  The project URL stamped into every stylesheet banner, the CLI's `Docs:` line
  and the package metadata was `https://skeletonic.io`, which still serves a
  build from an older release; web references now point at `skeletonic.com`,
  and documentation links at `docs.skeletonic.com`. The package's contact
  address moved with them: `skeletonic.io` publishes no MX record, so
  `hello@skeletonic.io` had nowhere to deliver.
- **The published size figures were wrong, in the flattering direction.** The
  README advertised a 4.4 kB core and a 33.6 kB UI add-on. Measured on this
  build they are 6.8 kB and 96.5 kB raw, 1.9 kB and 14.0 kB Brotli. The
  "100% WCAG 2.2 AA coverage guaranteed" and "Lighthouse 100/100" claims are
  replaced by the one the build actually establishes: zero axe-core violations
  across every page in both colour schemes. The showcase carried the same
  overstatements plus a component count of 35, which has been 40 since the new
  primitives landed.
- **The release gate could pass on the wrong tarball.** `verify-release.mjs`
  took whichever `*.tgz` the shell listed first, so in a working tree still
  holding a previous release's tarball it reported the layout of a package that
  was not the one about to ship. It now matches the tarball to the version in
  `package.json` and fails, naming what it found, when that file is absent.
- **86 source files stamped the compiled output `v2.0.0`**, and three more
  carried `v1..8`: a version string a previous search-and-replace had eaten a
  digit from. All 89 now read the shipping version.
- **The `body` rule was being deleted by the browser.** An `@css { }` wrapper in
  the reset emitted `interpolate-size: allow-keywords` a second time as a bare
  declaration at the top of the layer, and a declaration where a selector is
  expected puts the parser into error recovery, which discards the rule that
  follows. Every consumer of this library was getting the UA default 16px
  instead of the fluid `clamp(1.0625rem, 1.4vw, 1.25rem)` it declares. Three
  more `@css { }` blocks had the same fault.
- **The navbar hid every checkbox on the page.** A bare
  `input[type=checkbox] { display: none }` for its hamburger control sat in
  `@layer skeletonic.components`, which is declared after
  `skeletonic.elements`, and a later layer wins whatever the specificity, so
  the library's own `.toggle` lost to it, as did any plain checkbox in a
  consumer's markup.
- **Elevation matched the value a component used to have rather than what it
  is**: `code` callouts and the slider thumb and active tab pill carried
  floating-panel and card shadows, and `.command` gave its inline panel the same
  elevation as its modal form.
- **The avatar group rendered right to left.** `flex-direction: row-reverse`
  put the first avatar on top of the stack but reversed the rendered order, so
  visual order no longer matched DOM order: what a screen reader announces and
  what the tab sequence follows (WCAG 1.3.2).
- **Eight custom properties were referenced but never defined.**
  `--cl-grey-600`,
  `--cl-grey-700`, `--cl-grey-900`, `--cl-grey-1000`, `--cl-tertiary`,
  `--bg-tertiary`, `--bg-disable` and `--font` had no declaration anywhere, so
  the 21 rules using them were invalid at computed-value time and fell back to
  their initial values. `button:link`, `button:active`, `button:disabled`, every
  `hr` variant and `code.tertiary` had no background or border at all: in every
  project consuming the library, not just this site.
- **`.flex`, `.center`, `.stack` and `[flex]` had no gap.**
  `gap: var(--gr)rem` compiles to `gap: var(--gr) rem`, and `--gr` is the
  unitless number `1.62`, so the value resolved to `1.62 rem`, not a length.
  The declaration was invalid at computed-value time and gap fell back to
  `normal`. The library's primary layout helper has been silently spacing
  nothing.
- **Tooltips anchored to themselves.** `[popover].tooltip` declared both
  `anchor-name` and `position-anchor` with the same ident, so `anchor(bottom)`
  resolved against the tooltip's own box. `.tooltip-trigger` now carries the
  name, matching dropdown and popover.
- **`.command-shortcut` failed 4.5:1 in dark mode**; it moves one step along the
  grey ramp, which raises contrast in both schemes.
- **The showcase mixed two colour systems.** The vendored theme carries its own
  hex palette with no relationship to the library's OKLCH tokens, so a blue
  theme button in the header sat beside a teal library button in the example
  under it. The theme's tokens now derive from the library's, which is the
  palette a site about the library should be showing.
- **Site navigation dead-ended on every page but the landing one.** The header
  and footer links were fragment-only (`#overview`), which resolve against the
  current page; once the site had more than one page they pointed at anchors
  that were not there.
- **The library's `.block` utility was styling the syntax highlighter.** The
  highlighter emits TextMate scope names as class names, some containing the
  word `block`, so `display: block` landed on individual code tokens and split
  `<div class="button-group">` across three lines.
- **The accessibility gate only ever audited the landing page.** It now audits
  every generated page in both colour schemes, 74 audits, which is what
  caught a keyboard-inaccessible scrollable region in the first version of the
  code blocks.
- **Per-page SEO artefacts were published for every page**: cargo-ssg writes a
  `sitemap.xml`, `robots.txt`, `rss.xml` and `news-sitemap.xml` into each page's
  directory, which is meaningless at a sub-path. 180 of them were being shipped.
- **Every interactive demo on the showcase was inert.** The page ships a strict
  `script-src 'self'` (cargo-ssg extracts inline `<script>` blocks to hashed
  files under `_csp/`), and that policy refuses to compile inline event-handler
  attributes. All six `onclick=` demos (the modal, the drawer, and all four
  Motion UI cards) did nothing when clicked, silently. They are now wired
  through delegated listeners in the extracted script, and the dialogs close via
  `<form method="dialog">`, so the strict policy is kept rather than relaxed.
- **The Motion UI cards were clickable `<div>`s**, unreachable by keyboard. They
  are `<button>`s now.
- **Demo cards had no vertical rhythm.** The theme's `.card` is a plain block
  written for a heading and a paragraph; the showcase stacks several live
  primitives inside one, so they sat flush against each other.
- **Eleven primitives had no demo at all** despite the "35 Modern UI Primitives"
  heading: popover, dropdown, command, loader, skeleton, empty, aspect-ratio and
  navbar now have live demos in a new *Overlays, States & Layout Primitives*
  section.
- **`scripts/lint-content.mjs` false-positived inside `<script>`.** CommonMark
  raw-text blocks (`<script>`, `<style>`, `<textarea>`) end at their closing
  tag,
  not at a blank line, so blank lines there are harmless.
- **RSS feed and sitemap entries were skipped entirely.** `content/index.md`
  declared `permalink: /`; cargo-ssg only derives an absolute permalink for a
  page that declares none, so `/` failed URL validation and took the feed's
  `channel.link`, the sitemap `<loc>`, `og:url` and `robots.txt` with it.
- **Clean builds shipped an empty `<urlset>`.** The generator assembles the
  sitemap by walking the output directory during the compile, before any page
  is written to it, so CI always published the empty one.
- **Half the showcase shipped as escaped text**: blank lines inside raw-HTML
  blocks ended the block, re-parsing the markup as indented code.
- **The accessibility audit was measuring an unstyled page**: it loaded `dist`
  over `file://`, where SRI + `crossorigin` make every fingerprinted stylesheet
  fail CORS, masking real violations behind artefacts.
- **`.slider` was 20px tall**, below the WCAG 2.2 target-size minimum; base and
  `.sm` now sit at 24px with the thumb still centred.
- **`.toggle-group-item` did not exist** in the library, leaving those buttons
  unstyled at 1.09:1 in light mode.
- **`dist/` accumulated orphaned fingerprinted assets** on every build and
  shipped them in the published tarball.

**Changed**

- **The system font stack replaces `'Open Sans'` as the default face**, and
  buttons are sentence case. The reset hardcoded Open Sans even though the
  library ships it as an optional module, so the core could not be used without
  it and no consumer could opt out; importing the fonts module brings it back.
- **Node support is `>=22`.** Node 20 reached end of life on 2026-04-30 and was
  still in the CI matrix; `engines` claimed `>=18`, EOL since 2025-04-30. The
  matrix is 22 and 24, and what is tested is what is claimed. Consumers on Node
  20 will see an engine warning on install.
- **pnpm is pinned once**, through `packageManager`, and installed standalone in
  CI so the package manager no longer constrains the Node versions under test.
  The duplicate `pnpm.overrides` block in `package.json` is retired now that CI
  reads them from `pnpm-workspace.yaml`.
- **Accessibility gate**: audits both colour schemes over HTTP rather than one
  scheme over `file://`, detects SRI-rejected stylesheets, and measures contrast
  directly for nodes axe declines to rule on instead of discarding them.
- **`_layouts/`**: re-vendored from the upstream Voxt theme, with the
  project-specific delta isolated in `_layouts/showcase.css` so the theme stays
  re-pullable.

**Removed**

- `scripts/fix-ssg-paths.mjs` and the `dev:copy:index` alias. The path rewrite
  could not deliver `file://` rendering it promised, SRI and CORS block those
  assets whatever the href looks like, and it fought the theme's
  `{{site_path}}` contract.

---

**[2.0.2]: 2026-08-05**

**Added**

- **Expanded Modern Component Suite (35 UI Primitives)**: Implemented 25 new
  modern accessible components inspired by shadcn/ui:
  - `aspect-ratio`: Responsive aspect-ratio containers (`16/9`, `4/3`, `1/1`,
    `21/9`, etc.).
  - `avatar`: Rounded/square avatars, fallbacks, presence status indicators, and
    stacked avatar groups.
  - `breadcrumb`: Semantic accessible breadcrumb navigation with slash and
    chevron separators.
  - `button-group`: Connected horizontal and vertical button groups with border
    deduplication.
  - `carousel`: Pure CSS scroll-snap carousel with responsive item columns,
    navigation, and indicators.
  - `checkbox`: Custom accessible checkbox with SVG checkmark and indeterminate
    state.
  - `command`: Modern command palette search modal and quick menu primitives.
  - `empty`: Zero-data placeholders and empty state screens.
  - `hover-card`: Interactive preview card triggered on hover or focus-within.
  - `input-otp`: PIN and one-time password segmented entry slots with blinking
    caret animation.
  - `kbd`: Inline keyboard shortcuts with monospace font stack and tactile
    borders.
  - `pagination`: Semantic pagination controls, active state, and ellipsis.
  - `popover`: Native HTML5 `[popover]` floating cards with `@starting-style`
    transitions.
  - `progress`: Native `progress` and `.progress` bars with color variants and
    indeterminate state.
  - `radio-group`: Custom accessible radio controls with row and column layouts.
  - `scroll-area`: Custom styled lightweight scrollbars with horizontal,
    vertical, and hidden modes.
  - `select`: Styled native select element with custom dropdown chevron and
    floating menus.
  - `separator`: Accessible horizontal and vertical dividers with optional label
    text.
  - `sheet`: Sliding dialog drawers (left, right, top, bottom) with
    `@starting-style`.
  - `skeleton`: Content loading placeholder blocks with pulse and shimmer wave
    animations.
  - `slider`: Custom styled native range sliders with track, thumb, focus rings,
    and value display.
  - `switch`: iOS and shadcn styled toggle switches with smooth sliding thumb
    animations.
  - `tabs`: Accessible tab lists, active pill triggers, underline variant, and
    tab panels.
  - `toast`: Non-intrusive notification toasts with title, description, actions,
    and status borders.
  - `toggle-group`: Single and multi-selection toggle button bars.
- **Motion UI Animations & Modifiers Suite**: Integrated transition and
  animation system inspired by Foundation Motion UI:
  - **Hinge Transitions**: 10 3D perspective hinge animations (`hingeInFromTop`,
    `hingeInFromBottom`, `hingeInFromLeft`, `hingeInFromRight`,
    `hingeInFromMiddleX`, `hingeInFromMiddleY`, `hingeOutToTop`,
    `hingeOutToBottom`, `hingeOutToLeft`, `hingeOutToRight`).
  - **Rotating Spins**: `spinIn`, `spinOut`, `spinInCCW`, `spinOutCCW` combining
    rotation with scale and fade.
  - **Wiggle**: Classic rotational rocking animation (`.wiggle`).
  - **Motion Modifiers**: Comprehensive easing classes (`.linear`, `.ease`,
    `.easeIn`, `.easeOut`, `.easeInOut`, `.bounceIn`, `.bounceOut`,
    `.bounceInOut`), speed/duration classes (`.fast`, `.slow`,
    `.duration-100`..`1000`), delay classes (`.delay-100`..`1000`), child
    stagger sequence (`.stagger`), play states (`.paused`, `.running`,
    `.is-animating`), and fill modes.
- **Codebase Optimization & Complexity Reduction**:
  - **Selector Deduplication**: Refactored `form.styl` by flattening repetitive
    `[type=...]` selectors across all 6 color variants and removing nested
    `@import "toggle"`.
  - **Button Refactoring**: Removed redundant `cursor` and `transition`
    overrides across brand variants in `button.styl`.
  - **Golden Ratio Scale Loops**: Rewrote `margin.styl` and `padding.styl` using
    clean dictionary iteration, cutting file lengths by over 50% and removing
    curly-brace syntax.
  - **Collision Prevention**: Scoped `toggle.styl` to checkbox inputs
    (`input[type="checkbox"].toggle`, `[role="switch"]`) to eliminate collision
    with `.toggle` buttons in `toggle-group.styl`.
  - **Modular Card Primitives**: Added standard `.card-header`, `.card-title`,
    `.card-description`, `.card-content`, and `.card-footer` subcomponents to
    `card.styl`.
  - **Unified Helpers**: Resolved `.center` collision between flex centering in
    `core-helpers.styl` and text centering in `helpers.styl` by introducing
    `.text-center`, `.text-left`, `.text-right`.
  - **Utilities Cleanup**: Enhanced `mixins.styl` with `flex-center()` and
    `text-truncate()`; removed redundant `.skeleton` duplicate definition from
    `utilities/animations.styl`.

**Security**

- Bump `postcss` to `8.5.23` to address sourceMappingURL resolution advisory
  (GHSA-fxqj-rqcc-2cmp).
- Harden dependency override bounds across `brace-expansion`, `fast-uri`, and
  `js-yaml`.

---

**[2.0.1]: 2026-08-04**

**Changed**

- Consolidate open Dependabot dependency updates and bump GitHub Actions
  workflows to Node 24 runtime.

---

**[2.0.0]: 2026-05-03**

The "2026 baseline" major release. Every modern CSS feature that
shipped in the 2024–2026 Baseline window is now part of the library's
foundation. Class names that consumers were already using are
preserved; the underlying tokens, layout primitives, and motion
utilities are fundamentally new.

**Added**

- **Modular core / UI split.** `dist/css/core/skeletonic.min.css`
  ships only tokens + reset + layout primitives (4.4 kB raw / 1.4 kB
  brotli). The full component layer is opt-in via
  `dist/css/core/skeletonic-ui.min.css` (33.6 kB raw / 5.9 kB
  brotli). Either or both can be loaded independently.
- **OKLCH colour engine.** Every brand, status, grey, and keyword
  colour token uses `oklch()` for perceptually uniform steps and
  native P3 wide-gamut on capable displays.
- **`light-dark()` colour function.** Single declaration drives both
  light and dark mode via `:root { color-scheme: light dark }`,
  removing 173 lines of duplicate dark-mode rules.
- **Native CSS Cascade Layers.** `@layer skeletonic.base, …layout,
  …elements, …components, …utilities` declared at the top of every
  bundle. Drop unlayered overrides anywhere in your project and they
  always win: no specificity wars, no `!important`.
- **Native CSS Grid utilities.** `.grid`, `.grid-cols-1`…`-12`,
  `.col-span-1`…`-12`. Replaces the legacy `.flex-1`…`.flex-12`
  flexbox grid. Adds **subgrid** (`.subgrid`) and **CSS masonry**
  (`.grid.masonry`) per CSS Grid Level 3.
- **Container queries on `.card`.** `container-type: inline-size`
  so card layouts respond to the card's own width, not the viewport.
- **Fluid typography.** Body and heading scales use `clamp(min, vw,
  max)` so type smoothly transitions between mobile and desktop
  without breakpoint snap.
- **Modern motion utilities.** `.view-transition-name-{root,header,
  main,footer,article,section}` for the View Transitions API and
  `.scroll-timeline`/`.animate-on-scroll` for native scroll-driven
  animation. All native, GPU-accelerated, no JS runtime.
- **Forced-colors fallbacks** on every component (Windows High
  Contrast Mode).
- **`prefers-reduced-motion` gate** wraps the entire animations
  module.
- **`@axe-core/playwright` a11y gate in CI.** `pnpm run dev:a11y`
  runs axe-core against `dist/index.html` and fails the build on any
  WCAG 2.2 violation.
- **CycloneDX 1.5 SBOM** (`dist/sbom.json`) generated as part of
  every build, with PURL, license expression, and dependency graph.
- **npm provenance attestation.** Releases publish with
  `--provenance` from a public GitHub Actions workflow with
  `id-token: write`, signed by Sigstore.
- **`skeletonic` CLI.** `scripts/cli.mjs` exposed via
  `bin: { skeletonic: "scripts/cli.mjs" }` in the published
  `package.json`. Three commands: `init` scaffolds `styles/` +
  `index.html`; `add <name>` copies a single component; `list`
  enumerates every component shipped. Run anywhere via
  `npx @sebastienrousseau/skeletonic-stylus init`.

**Changed**

- **Tarball layout.** `npm pack ./dist` now publishes the *contents*
  of `dist/`. Public CDN URLs drop the legacy `/dist/` segment:
  - v1.x: `…@1.x.y/dist/css/skeletonic.min.css`
  - v2.0: `…@2.0.0/css/core/skeletonic.min.css`
- **Spacing utilities.** The 12-stop percentage scale
  (`.padding-0`…`.padding-11`) is replaced with a five-step
  rem-based t-shirt scale: `xs` / `sm` / `md` / `lg` / `xl`. Saves
  ~4 kB of compiled CSS.
- **Component class namespacing.** Alert variants are now
  `.alert-{primary,secondary,info,success,warning,error}` (was
  `.alert .primary` etc.) so colour modifiers can't collide with
  state classes elsewhere.
- **Logical-property RTL.** Every directional declaration in
  `margin-`, `padding-`, `border-`, `float`, `text-align`, and
  absolute positioning uses logical equivalents (`margin-inline-*`,
  `inset-inline-*`, `text-align: start/end`). 95 declarations
  flipped. Set `<html dir="rtl">` and the inline axis flips.
- **Heading scale.** `--gr-h1`…`--gr-h6` are now consumed by the
  actual `<h1>`–`<h6>` rules. Previous versions exposed unusably
  large Φⁿ values (h1 ≈ 29 rem); v2 uses a 1.27 (musical minor
  third) ratio.

**Removed**

- `.flex-1`…`.flex-12` legacy flexbox grid (replaced by `.grid` +
  `.grid-cols-N`).
- `.padding-0`…`.padding-11` and `.margin-0`…`.margin-11` discrete
  scales (replaced by `.padding-{xs,sm,md,lg,xl}`).
- `<h1>`/`<h2>` HTML headings in module READMEs (replaced with bold
  paragraphs to clear Codacy's first-heading rule; document
  hierarchy preserved via `**` styling and `---` thematic breaks).

**Fixed**

Late dark-mode contrast fixes that surfaced when the docs site's
light/dark theme switcher made the dark variants visible at scale.
Every fix is a property override with `light-dark()` so the behaviour
is identical in light mode.

- `.alert-warning` and `.alert-danger` referenced undefined
  `--bg-warning` / `--bg-danger` tokens (only `--bg-primary`,
  `--bg-secondary`, `--bg-success` were defined). The cascade fell
  back to `transparent`, and pa11y / WAVE computed contrast against
  the parent's resolved colour: reporting 1.21 : 1 on every alert.
  Added concrete `light-dark()` pairs for `--bg-info`, `--bg-warning`,
  and `--bg-danger` in `configurations/colors.styl`.
- `.alert` text was hardcoded `#1a1a1a`. Worked in light mode (dark
  text on pale tinted bg) but failed in dark mode (1.2 : 1 against
  the new deep-tinted bg). Now `light-dark(#1a1a1a, #f5f5f5)`.
- `.button.primary` / `.button.secondary` / `.btn` (square + oval)
  used white text. The dark-mode `--cl-primary` is a *lighter* blue
  (`oklch(.7 .16 250)`) by design: white-on-light fails AA at
  2.66 : 1. Each now uses
  `color: light-dark(var(--cl-white), var(--cl-black))` so dark mode
  swaps to black ink on the lighter brand background.
- `.button.primary-outline` / `.secondary-outline` / `.success-outline`
  used `var(--cl-white)` as background unconditionally. Dark mode
  with a white panel + lighter brand stroke fell to 2.66 : 1. Now
  `background-color: light-dark(var(--cl-white), var(--cl-black))`.
- `.badge.primary` / `.badge.secondary` / `.badge.danger` had the
  same dark-mode white-on-light issue → black ink in dark mode via
  `light-dark()`.
- `--link-color` was a hard `#0056b3`. Failed AA against the dark-mode
  page background. Now `light-dark(#0056b3, #66b2ff)` plus matching
  visited / hover / focus / active variants.
- Inline form inputs (`form.styl`) and `code.<status>` variants
  (`code.styl`) had hardcoded `#1a1a1a` text. Updated all six in each
  file to `light-dark(#1a1a1a, #f5f5f5)`.

**Migration**

| v1.x → v2.0 |
| --- |
| `.flex-N` → `.grid + .grid-cols-N + .col-span-M` |
| `.padding-3` → `.padding-md` |
| `.margin-bottom-5` → `.margin-bottom-lg` |
| `.alert.primary` → `.alert .alert-primary` |
| `.../dist/css/skeletonic.min.css` → `.../css/core/skeletonic.min.css` |
| `!important` overrides → unlayered CSS (drop the `!important`) |

Most colour tokens (`--cl-primary`, `--bg-success`, `$grey-500`)
keep their names but resolve to OKLCH values. Visual output is
close to v1.1.7 but not pixel-identical: audit any screenshots in
your design system.

**Quality gates**

- Compiled core bundle: **4.4 kB raw / 1.6 kB gzip / 1.4 kB brotli**:
  under the 10 / 8 kB CI ceilings.
- UI bundle: **33.6 kB raw / 6.8 kB gzip / 5.9 kB brotli**: under
  the 8 / 7 kB CI ceilings.
- axe-core gate: zero WCAG 2.2 violations on `dist/index.html`.
- size-limit: every entry well under budget with margin.
- npm publish: provenance attestation on every release.

---

**[1.1.7]: 2026-04**

The "release-readiness" pass: a11y, supply chain, repo hygiene.

**Added**

- RTL via logical properties (95 declarations).
- `--gr-h1`…`--gr-h6` heading tokens consumed by `<h1>`–`<h6>`.
- Focus-visible rings on every interactive element.
- `@media (prefers-reduced-motion)` wrapper around the animations
  module.
- `prefers-color-scheme: dark` token swap.
- CycloneDX SBOM in the npm tarball.
- `size-limit` budgets enforced in CI.

**Fixed**

- `$primary` / `$secondary` darkened for AA contrast against white
  text.
- CVE-2023-44270 (postcss line return) patched via `pnpm.overrides`.

---

**[1.1.6] and earlier**

Internal cleanup, dependency bumps, and palette additions. See the
[GitHub Releases
page](https://github.com/sebastienrousseau/skeletonic-stylus/releases)
for commit-level history of v1.1.6, v1.1.5, v1.1.0, v1.0.5, and the
original v1.0.0 release (2018).

---

[Unreleased]: https://github.com/sebastienrousseau/skeletonic-stylus/compare/v0.0.17...HEAD
[0.0.17]: https://github.com/sebastienrousseau/skeletonic-stylus/releases/tag/v0.0.17
[0.0.16]: https://github.com/sebastienrousseau/skeletonic-stylus/releases/tag/v0.0.16
[0.0.15]: https://github.com/sebastienrousseau/skeletonic-stylus/releases/tag/v0.0.15
[0.0.14]: https://github.com/sebastienrousseau/skeletonic-stylus/releases/tag/v0.0.14
[2.0.2]: https://github.com/sebastienrousseau/skeletonic-stylus/releases
[2.0.1]: https://github.com/sebastienrousseau/skeletonic-stylus/releases
[2.0.0]: https://github.com/sebastienrousseau/skeletonic-stylus/releases/tag/v0.0.13
[1.1.7]: https://github.com/sebastienrousseau/skeletonic-stylus/releases
