---
name: theme-audit
description: >-
  Run a Playwright-based interactive and visual audit of a SiteOrigin Builder theme
  (its site kits, style variations, and full component showcase) from an independent
  third-party visitor and site-owner perspective. Use when asked to audit a theme,
  click around demo sites, visually inspect a theme's rendered pages and interactive
  states, or verify a theme is ready before publishing or importing into SiteOrigin Builder.
---

# Playwright Theme Audit

Audit a theme end to end by building its real SvelteKit demo sites through the pinned
SiteOrigin Builder generator, clicking through pages and interactive controls in
Playwright Chromium, and visually reviewing full-page and interactive-state screenshots
from an independent third-party perspective.

## Mindset: Third-Party Perspective

Evaluate the rendered site as a first-time visitor and a discerning SiteOrigin Builder
user deciding whether to build their site on this theme — not as the author defending
implementation choices. Judge what actually renders in the browser:

- Does the first screen feel cohesive, intentional, and trustworthy?
- Do links, menus, tabs, toggles, accordions, disclosures, and keyboard navigation work
  smoothly without console errors or awkward layout jumps?
- Do dark and alternate style variations hold contrast, surface separation, and polish?
- Does mobile (`360px`, touch) feel genuinely designed for a phone rather than squished?

## Workflow

### 1. Preflight & Contract Checks

Confirm Playwright Chromium is installed once per machine so browser tests and audits run:

```sh
npx playwright install chromium
```

Then confirm the theme compiles cleanly and passes mechanical Builder and design contracts:

```sh
npm run typecheck
npm test
npm run lint:design -- --theme <id>
```

### 2. Automated Interactive Click-Audit

Run the Playwright auditor against every site kit (including generated collection archive,
post, and taxonomy routes) and the full component showcase:

```sh
npm run audit -- --theme <id>
```

Also audit style variations (especially dark and high-contrast variations):

```sh
npm run audit -- --theme <id> --starter <kitId> --all-variations
```

Useful flags:
- `--starter <kitId|blank|showcase>` — audit a single target.
- `--variation <variationId>` / `--no-variation` — audit a specific style variation
  (requires `--starter <kitId>`; not supported for `showcase`).
- `--widths 360,768,1280` — override default `360,1280` viewports.
- `--no-screenshots` — fast functional-only check.
- `--json` — print the full JSON report to stdout.

What `npm run audit` checks automatically (and what still needs manual/visual attention):
- **Header nav clicks (desktop)**: clicks up to 8 same-origin links in `<header> <nav>` from
  Home and confirms each lands on its target pathname (does not distinguish SPA navigation
  from a full reload).
- **Mobile nav drawer (phone)**: clicks the header menu trigger, verifies nav links appear,
  and asserts `Escape` closes the drawer.
- **Interactive widgets**: `<details>`/`<summary>` accordions (open + restore),
  `[role="tablist"]` tabs (`aria-selected` + controlled panel visible), `button[aria-pressed]`
  toggles, enabled `button[aria-expanded]` disclosures, carousel step/next clicks, image
  viewer dialogs (`<dialog open>` + `Escape` dismiss), and initial `Tab` focus progression.
- **Links, assets, layout & a11y**: same-origin routes and `#fragment` targets, broken
  images (after scrolling to settle lazy-loaded images), console/page/network errors,
  horizontal overflow, `<44px` non-prose touch targets on phone, `<main>`, visible `<h1>`
  on kits, `img[alt]`, and accessible names.
- **Manual/visual review still matters for**: visual craft, contrast nuance, form submission
  UX, hover/focus styling, and keyboard arrow-key navigation inside complex widgets.

Inspect `.tmp/audit/<id>/summary.json` and per-target `report.json` for any failures or
warnings.

### 3. Visual Audit of Rendered Screenshots

Open the generated PNGs in `.tmp/audit/<id>/<target>/shots/` directly and inspect them
critically:

1. **Full-page desktop & phone shots** (`home--1280.png`, `home--360.png`, and key inner
   pages for each kit):
   - Above-the-fold framing, typographic hierarchy, and reading measure.
   - Image crops, aspect ratios, and lazy-load completeness (no blank grey/white frames).
   - Band rhythm, surface transitions, and visual balance across sections.
   - Footer alignment, link density, and mobile stacking.
2. **Interactive open-state shots** (`*--mobile-nav-open.png`, `*--accordion-open.png`,
   `*--tab-switched.png`, `*--toggle-switched.png`, `*--disclosure-open.png`,
   `*--dialog-open.png`):
   - Active states are unmistakable and high-contrast.
   - Open menus/drawers don't clip, overlap awkwardly, or trap scroll unexpectedly.
   - Switched content (prices, tab panels, step-tour photos) updates cleanly.
3. **Style variations** (`<kit>+<variation>/shots/`):
   - Dark/moody variations preserve readable muted text, visible borders, distinct
     surfaces, and legible button/badge contrast.
4. **Foundations sheet** (when auditing tokens, contrast, or focus rings):
   ```sh
   npm run foundations -- --theme <id>
   ```
   Inspect `.tmp/foundations/<id>/contrast.json`, `sheet--1280.png`, `sheet--360.png`,
   and `focus--*.png`.

### 4. Deep-Dive Exploratory Probing (When Needed)

For edge cases beyond the automated pass (forms, lightboxes, carousels, cross-theme
mixing, or exact token spacing diagnostics):

- Preview a kit live in any variation:
  ```sh
  npm run showcase -- --theme <id> --starter <kitId> --variation <variationId>
  ```
- Test cross-theme composition on a mixed page (pass two distinct theme IDs, e.g.
  `foundation,foundation-alt` or `foundation,<otherTheme>`):
  ```sh
  npm run showcase -- --theme foundation --mix foundation,foundation-alt
  ```
- Measure computed vertical gaps, font sizes, and line widths against theme tokens:
  ```sh
  node scripts/measure.mjs http://localhost:4173/ --width 1280
  ```

### 5. Report, Fix, and Re-Verify

Structure audit findings clearly from a third-party perspective:
- **Blockers**: broken navigation/interactions, runtime errors, broken images/links,
  horizontal overflow, contrast or accessibility failures.
- **Visual & UX polish**: spacing, hierarchy, mobile ergonomics, open-state styling,
  variation parity, or copy/media roughness.
- **What works well**: call out genuine strengths so fixes don't regress them.

When applying fixes, put each fix at the right layer per `docs/DESIGN.md` (tokens/base
CSS for theme-wide issues, component `.svelte` for component issues, kit/layout files
for content issues), then re-verify with the **same** `--starter` and `--variation` flags
where the issue was found (plus the full baseline):

```sh
npm run audit -- --theme <id> [--starter <kitId> --variation <variationId>]
npm run audit -- --theme <id>
npm run lint:design -- --theme <id>
npm run typecheck
npm test
npm run build:fast
```
