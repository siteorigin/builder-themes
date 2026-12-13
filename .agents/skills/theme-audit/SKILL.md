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

## Evaluate the visitor journey

Evaluate the rendered site as a first-time visitor and a discerning SiteOrigin Builder
user deciding whether to build their site on this theme — not as the author defending
implementation choices. Judge what actually renders in the browser:

- Does the first screen feel cohesive, intentional, and trustworthy?
- Do links, menus, tabs, toggles, accordions, disclosures, and keyboard navigation work
  smoothly without console errors or awkward layout jumps?
- Do dark and alternate style variations hold contrast, surface separation, and polish?
- Does mobile (`360px`, touch) feel genuinely designed for a phone rather than squished?

Before running, state the theme, question, revision, starter, appearance and data needed to reproduce
the concern. Work read-only for a requested audit. When fixes are requested, keep the baseline evidence
before making changes. Use [theme-design](../theme-design/SKILL.md) for visual direction and
[builder-test](../builder-test/SKILL.md) to check imports and authoring in the app. These answer
different questions.

## Workflow

### 1. Preflight & Contract Checks

Confirm Playwright Chromium is installed once per machine so browser tests and audits run:

```sh
npx playwright install chromium
```

Read [AGENTS](../../../AGENTS.md#commands) and the relevant brief and owner decisions.
For a change, follow [the affected checks](../../../docs/CREATION.md#choose-the-checks), including
`npm run lint:design -- --theme <id>`, the selected tests (`npx vitest run <files>`), `npm run typecheck`
and `npm run build:fast`. Keep verification outside the global design review's visual rounds.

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

The shipping look and each named variation are separate runs. The shipping look may itself be a
variation. Include `--starter <kitId> --no-variation` separately in that case to see the unvaried base.
A showcase has no variation. Always specify the source theme. A complete run can be large, so reproduce
a specific finding on its smallest case first.

For a shop run the same kit once without the sample catalogue, then with it. This tests the local
experience only. Do not submit forms, place orders or exercise external providers.

```sh
npm run audit -- --theme barrow --starter alder-thread
npm run audit -- --theme barrow --starter alder-thread --shop-samples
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

Read the [runner](../../../scripts/audit-runner.ts) when interpreting a result. It samples up to three
accordion summaries, the second tab of a tablist, up to two carousel next controls and the first matching
viewer trigger. A carousel click can pass without establishing that the intended slide was visible. Check
actual movement, focus return, the last item, reversal and the remaining states yourself.

Inspect `.tmp/audit/<id>/summary.json` and each target's `report.json`. With `--shop-samples` the root is
`.tmp/audit/<id>-shop-samples/`. A run replaces the summary and clears the individual targets it visits.
Preserve any comparison first. Unrelated old folders may still be present. Count distinct `pages[].route`
values as well as page-width results. Compare them with the promised routes, including entries and
categories. See [Pavilion's 4-page, 18-route example](../../../docs/research/README.md#what-the-captures-showed).
A missing route or control can produce zero checks. List what was skipped.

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
   `type.json` and `focus--*.png`. [Compare rendered lines by role](../theme-design/references/captures.md#check-line-length-by-role)
   at 1280 and 390 px when checking text.

### 4. Deep-Dive Exploratory Probing (When Needed)

For edge cases beyond the automated pass (forms, lightboxes, carousels, cross-theme
mixing, or exact token spacing diagnostics):

- Preview a kit live in any variation:
  ```sh
  npm run showcase -- --theme <id> --starter <kitId> --variation <variationId>
  ```
- Test a mixed page with two independent themes. Use the
  [capture matrix](../theme-design/references/captures.md) to isolate a host or variation problem.
  ```sh
  npm run showcase -- --theme foundation --mix foundation,broadsheet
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

Investigate measured small targets with a real touch at the visible edges and the next target.
Compare [the measured phone cases](../../../docs/research/README.md#which-small-boxes-actually-take-a-tap)
with [Purlin's live test](../../../docs/research/services.md#purlin).
Include the actual focus path and destination. Read warnings even when the exit status is zero.

For each finding give the kit, route, look, state, width, repeatable action, observed effect, likely
owner and evidence path. Distinguish observed failures, manual concerns and untested paths. Report
numbers as page-widths and interactions with the source revision. A green run alone cannot establish
visual quality, actual form delivery, connected-store behaviour or editability.

For authorised changes, use [theme-page](../theme-page/SKILL.md) to repair a composition or data path,
[theme-component](../theme-component/SKILL.md) for a component or [theme-design](../theme-design/SKILL.md)
for shared material decisions. Re-run the same case with the same image, variation, shop and width settings,
then the broader baseline and the affected checks. Preserve the original finding and the result of the recheck.
