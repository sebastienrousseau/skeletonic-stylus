<!-- markdownlint-configure-file
{"MD043": {"headings": ["## Ecosystem", "*"]}}
-->

<!-- markdownlint-disable MD033 MD036 MD041 -->

<p align="center">
  <img src="https://cloudcdn.pro/skeletonic/v1/logos/skeletonic.svg"
  alt="Skeletonic Stylus Logo" width="240" />
</p>

<p align="center">
  <strong>The world’s first CSS engine built for the 2026 browser
  standard.</strong>
</p>

<p align="center">
  <a href="https://github.com/sebastienrousseau/skeletonic-stylus/actions">
    <img
      src="https://img.shields.io/github/actions/workflow/status/sebastienrousseau/skeletonic-stylus/npm-publish.yml?branch=main&style=flat-square"
      alt="Build Status"
    />
  </a>
  <a
    href="https://www.npmjs.com/package/@sebastienrousseau/skeletonic-stylus"
  >
    <img
      src="https://img.shields.io/npm/v/@sebastienrousseau/skeletonic-stylus.svg?style=flat-square"
      alt="NPM Version"
    />
  </a>
  <a href="https://docs.skeletonic.com">
    <img
      src="https://img.shields.io/badge/docs-100%25-brightgreen?style=flat-square"
      alt="Documentation Coverage"
    />
  </a>
  <a href="https://opensource.org/licenses/MIT">
    <img
      src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square"
      alt="License"
    />
  </a>
</p>

---

## Ecosystem

| Repository | Owns | Public output |
| --- | --- | --- |
| [skeletonic-stylus][library-source] | Stylus source, compiled CSS, CLI, generated component reference and release verification | [npm package][npm-package], [component reference][component-reference] |
| [skeletonic.github.io][website-source] | Project website, installation guides, examples, translations and Cloudflare deployment | [skeletonic.com][project-site] |

Contributors can find build and release commands in [DEVELOPMENT.md](DEVELOPMENT.md).

[library-source]: https://github.com/sebastienrousseau/skeletonic-stylus
[npm-package]: https://www.npmjs.com/package/@sebastienrousseau/skeletonic-stylus
[component-reference]: https://docs.skeletonic.com/
[website-source]: https://github.com/sebastienrousseau/skeletonic.github.io
[project-site]: https://skeletonic.com/

---

**⚡ High-Performance Core**

The upcoming starter stylesheet is designed for content sites and product
pages. Load the core for the complete token set and layout utilities. Add the
UI stylesheet for the component library.

- **Starter:** under 1 kB gzipped. Fluid headings, responsive grids, a
  readable default type scale, system light and dark themes, and basic controls.
  Type, layout gaps and form controls share a fluid scale that follows the
  viewport and respects the browser’s font size.
  In a CSS build, import
  `@sebastienrousseau/skeletonic-stylus/css/core/skeletonic-starter.min.css`
  or use the source at `stylus/skeletonic-starter.styl`.
- **Core:** Fluid type, spacing and UI sizing share the `--sk-unit` token.
  Its `rem` bounds respect the reader’s browser font settings.
- **Core + UI (40 components, 16 styled elements):** 103 KiB raw, 17.0 KiB gzip,
  **14.7 KiB Brotli**.
- **Architecture:** Zero-JS, 100% native CSS APIs.
- **Accessibility:** every page of the reference site is audited with axe-core
  in both colour schemes on each build: currently zero violations.

---

**🛠 Features**

**🌈 2026 Color Engine**

Native `oklch()` and `light-dark()` support. Derives hover and active states
dynamically via **Relative Color Syntax (RCS)**, ensuring zero extra CSS weight
for theming.

**📐 Precision Layouts**

Built-in support for **Native Grid Masonry** (`grid-lanes`) and **Bento Grids**
using Container Queries. No JavaScript layout libraries required.

**🖋 Fluid Typography**

Headings and body text scale smoothly between mobile and desktop via native
`clamp()` functions. No media query hacks, just mathematical precision.

**♿ Accessibility First**

Enforced `:focus-visible` ring management, `65ch` reading limits, and global
`prefers-reduced-motion` overrides at the engine level.

---

**🧩 Components**

40 components and 16 styled HTML elements, every one of them zero-JavaScript:
accordion, alert, alert-dialog, avatar, badge, breadcrumb, card, carousel,
checkbox, collapsible, command, dialog, drawer, dropdown, hover-card, input-otp,
item, menubar, navbar, pagination, popover, progress, radio-group, select,
sheet, sidebar, skeleton, slider, switch, table, tabs, toast, toggle-group,
tooltip and more, plus buttons, inputs, textareas, labels, tables, fieldsets,
toggles, code blocks, dividers, lists, images and clipboard controls.

Overlays use native CSS anchor positioning, disclosure uses `<details>`, and
dialogs use `<dialog>`. Nothing here needs a script tag.

[Browse the component reference →](https://docs.skeletonic.com/components/)

---

**🚀 Quick Start**

**1. Installation**

```bash
pnpm add @sebastienrousseau/skeletonic-stylus
```

**2. Basic Usage**

Import the core foundations in your Stylus file (tokens + reset +
layout primitives only):

```stylus
@import "@sebastienrousseau/skeletonic-stylus/stylus/skeletonic"
```

Or pull in the full UI add-on (buttons, alerts, badges, cards,
forms: built on top of core):

```stylus
@import "@sebastienrousseau/skeletonic-stylus/stylus/skeletonic-ui"
```

---

**📊 Performance Benchmarks**

Measured on the current build by `pnpm run verify`, with `gzip -9` and
`brotli -q 11`:

| Metric              | Core Engine | UI Add-on   | UI Base     |
| :------------------ | :---------- | :---------- | :---------- |
| **Size (Minified)** | **7.4 kB**  | 97.5 kB     | 31.6 kB     |
| **Size (Gzip)**     | **2.4 kB**  | 16.5 kB     | 6.6 kB      |
| **Size (Brotli)**   | **2.1 kB**  | 14.3 kB     | 5.8 kB      |
| **Cascade Layers**  | 2 (@layer)  | 4 (@layer)  | 4 (@layer)  |

The UI add-on carries 44 components and 16 styled elements. If you need it
smaller, load the UI base and only the components you use. Each component
is published on its own, under 1 kB gzipped:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sebastienrousseau/skeletonic-stylus/css/core/skeletonic.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sebastienrousseau/skeletonic-stylus/css/core/skeletonic-ui-base.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@sebastienrousseau/skeletonic-stylus/css/components/card.min.css">
```

The UI base and every component file together equal the UI add-on, rule for
rule, which the build checks. In Stylus, every stylesheet under
`stylus/components/` stands alone.

---

**📖 Documentation**

For the complete API reference, design tokens, and component library usage, see
the [Full Documentation](https://docs.skeletonic.com).

---

**📄 License**

Skeletonic Stylus is dual-licensed under **MIT** or **Apache-2.0**.

Copyright (c) 2023 - 2026 Skeletonic CSS. All rights reserved.

<p align="center">
  Made with ❤ for the native web.
</p>
