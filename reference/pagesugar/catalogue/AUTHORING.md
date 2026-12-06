# Adding a component

This is the workflow for taking one planning pattern from `coverage.json` to a published
component. Every "new component" issue follows it, and "refine component" issues use the
same gates. The full contract lives in `content/docs/component-contract.md`; this file is
the order of work. `PLAYBOOK.md` is the build sequence inside steps 4 to 10: content first,
structure, foundations, states, other languages, 360 px, tests, then lint and review. Each of
its steps records what reviews kept catching when it was skipped. Read it before scaffolding.

Reference components, one per shape:

| Component                              | Shape                                                                      |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `pricing/pricing-grid-01`              | Presentational section, two palettes (`neutral`, `blue`), token overrides  |
| `help/faq-accordion-01`                | Local interaction with native elements, no dependencies                    |
| `features/feature-tabs-01`             | Multi-file (`parts/`, `types.ts`), declared `bits-ui` dependency           |
| `calls-to-action/newsletter-signup-01` | `service-required`, callback contract, `Preview.svelte` simulating a reply |

## Issues and labels

Component work is tracked as GitHub issues, one per unit of work:

| Label                     | Meaning                                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| `new component`           | Build a new component for one `coverage.json` pattern                  |
| `refine component`        | Improve an existing published component                                |
| `category: <category-id>` | The taxonomy category (for example `category: pricing`); one per issue |

Title formats:

- New: `New component: <Pattern title> (<pattern ID>)`, for example
  `New component: Pricing comparison table (C087)`.
- Refine: `Refine component: <slug>`, for example `Refine component: pricing-grid-01`.

Each new-component issue carries its brief: proposed slug, kind, integration level,
what makes it different from its sibling patterns, supported variations, anatomy, props,
states, behaviour, accessibility, dependencies, service contract, boundaries, fixtures,
acceptance criteria and a definition of done. The issue is the requirement; this file is
the process.

**One structure, one issue.** Structurally different designs are separate components, even
in the same category. A pricing card grid, a comparison table and a slider-based pricing
calculator are three components with three issues. Palettes, optional media, density and
layout switches that keep the same markup are _variations_ of one component and belong in
that component's issue.

When working an issue: branch `feature/<slug>` from `develop`, follow the steps below, and
open a PR into `develop` with `Closes #<issue>`. If you build one component that covers
sibling patterns, link and close those issues too. If a pattern turns out to be a
composition, a dependency or not worth building, say so on the issue, update
`coverage.json`, and close it.

## 1. Decide what the pattern needs

Read the pattern in `catalogue/coverage.json` and the related patterns in the same category.
A pattern is not automatically a new component. Pick one outcome:

- **standalone**: a new implementation (the usual case, continue below).
- **composition**: covered by documenting how existing components combine. Write the
  recipe, set the pattern's `status` to `composition` with `componentIds`, close the issue.
- **dependency**: covered by a declared dependency of an existing component.
- **deferred**: not worth building yet. Set `status: "deferred"` and say why on the issue.

Several patterns can share one implementation (for example `pricing-grid-01` covers C085
and C086). If you build one component that covers sibling patterns, list every covered ID in
`coverageIds` and close the sibling issues with a link.

## 2. Branch and research

- Branch from `develop`: `feature/<slug>`.
- For custom widgets, read the matching WAI-ARIA APG pattern before writing code.
- Decide `kind` (`section`, `control`, `composition`, `integration-recipe`) and
  `integrationLevel` (`presentational`, `local-interaction`, `service-required`, `kit-recipe`).
- Prefer native elements and no runtime dependency. Reach for `bits-ui` only when the
  interaction (focus management, roving tabindex, positioning) justifies it.

## 3. Scaffold

```sh
npm run catalogue:new -- --category <category-id> --slug <slug> --title "<Title>"
```

This writes a draft `component.json`, `source/<Name>.svelte`, `preview/fixtures.json` and
`usage.md` under `catalogue/components/<category>/<slug>/`, plus a starter test at
`tests/catalogue/components/<slug>.test.ts`. It never publishes. Slugs follow
`<name>-01`; the component ID becomes `cmp_<slug_with_underscores>`.

The source is a starting template, not a stub: §3.3 section padding and gutters, `$props.id()`,
the §3.1 eyebrow, title and description block, logical properties, the five standard tokens
(`--<slug without -NN>-accent`, `-on-accent`, `-ink`, `-muted`, `-hairline`, declared in the
sidecar too) and an RTL tracking reset. The fixtures file holds placeholder `default`,
`long-content`, `single`, `empty`, `many` and `rtl` fixtures to replace with real content.

## 4. Write the runtime source (`source/`)

- Follow `PLAYBOOK.md` steps 1 to 7 in order; write the fixtures before the markup.
- Read `DESIGN.md` first. It is the design language every component is built to and the
  rubric the design review scores against: foundations (type, colour, spacing, shape,
  surfaces, motion, controls, content), the one strong compositional move each component
  needs, the anti-pattern list, and the scoring bands. A component that merely works is a 6
  on that scale; the review is expected to take it past 8.
- Svelte 5 runes, a typed `Props` interface, `$props()`. Content arrives through props and
  snippets; do not hard-code copy the consumer cannot change.
- Only complete, static Tailwind class names. No `bg-${color}-600`.
- Palette-able colours use a public variable with a private fallback, declared in the scoped
  `<style>` block and read with the Tailwind 4 shorthand:
  `--_accent: var(--pricing-grid-accent, #18181b);` and `bg-(--_accent)`.
- Styles live where DESIGN §3.10 puts them. Utilities in the markup by default, including
  the element's own hover, focus, press, `rtl:` and `motion-reduce:` states. The scoped
  `<style>` block holds only token declarations, formulas (layered shadows, `color-mix()`),
  `:lang()` rules, relations between elements, pseudo-element boxes, keyframes and
  `@supports`, and `:global(:where())` defaults for content the component does not render.
  In that block, hover goes inside `@media (hover: hover)`, class names start with the
  component (`.pricing-grid__plan`), and a state keeps its transition and reduced-motion
  override in the same place. No `@apply` and no `@reference`. `catalogue:lint` checks the
  shorthand, the hover guard and the class prefix.
- No `$app/*`, no catalogue imports, no private env, no other component's files. Every import
  is Svelte, a declared package, or a relative file inside `source/`.
- SSR-safe: browser APIs only in effects or guarded code. Clean up listeners, timers and
  observers. Use `$props.id()` (or an `idPrefix` prop) so two instances never share DOM IDs.
- No analytics, no external requests, no fabricated trust or scarcity claims.
- Assets in `source/assets/` need a known licence; icons are inline SVG or a declared package.
- Service-backed components take a callback (`onSubmit`, `onSubscribe`, ...) that returns a
  typed result, and render pending, success and error states. They never pretend to be the
  backend.

## 5. Fill in the sidecar (`component.json`)

Replace every `Draft:` value. In particular:

- `description` (under 240 characters), `tags`, `coverageIds`, `search.useCases`,
  `search.synonyms`, `search.features`.
- `source.files` lists every exported file; `source.roles` marks the entry and parts.
- `compatibility`: `runtime`, `ssr`, `requiresClientJs`. `svelteKitMajor` is `null` for a `svelte` runtime and the targeted major for `sveltekit`.
- `dependencies` with `name`, `range` and `purpose`; `services` for anything external.
- `usage.summary` states plainly what the component does not do. `usage.example` compiles.
- `props` matches the source exactly; validation fails when they disagree.
- `customization.guide` gives concrete edits (content, colours, spacing, layout, media,
  links, behaviour). `customization.tokens` declares each public variable.
- `styling.modes` lists `dark` only when dark mode is implemented and tested.
- `accessibility.notes` names the consumer's responsibilities; `knownLimitations` is honest.
- `license` and `provenance` are complete for source and every asset.

Write `usage.md` for anything longer than the structured fields hold.

## 6. Fixtures and preview

- `preview/fixtures.json`: a realistic `default` plus stress fixtures: long titles and copy,
  a single item, an empty list, many items, missing media, and RTL where text direction
  matters. No personal data, fixed dates. The default uses the Halcyon product voice, and at
  least one fixture comes from a site outside software (DESIGN §3.9).
- Simulated service replies set `simulated: true`, and a `preview/Preview.svelte` wrapper
  supplies the fake callback and a visible "Demonstration" label. The wrapper receives the
  generated component as a prop; it never imports `source/` directly.
- Pick `preview.container` to match the real context (`full-width-section`, `centered`,
  narrow form column).
- Preview-only media (images, posters, clips a fixture points at) lives in
  `static/preview-media/<slug>/` and is referenced from fixtures as
  `/preview-media/<slug>/<file>`. The preview's CSP allows same-origin media (and `data:`
  images only), so video has to be a file there. Draw it yourself per DESIGN §3.9, disclose it
  in `provenance.notes`, and keep it small. It is never exported, and the thumbnail
  fingerprint does not read it: after changing only a media file, delete
  `src/lib/assets/thumbnails/<slug>.webp` and run `npm run thumbnails:missing`.

## 7. Update coverage

In `catalogue/coverage.json`, set each covered pattern's `status` to `standalone` and add the
component ID to `componentIds`.

## 8. Validate, build, look at it

```sh
npm run catalogue:validate
npm run catalogue:lint -- --component <slug>
npm run catalogue:build
npm run dev
```

- `catalogue:lint` is the mechanical half of the design review: opacity hovers, `transition-all`,
  preset shadows, two-pixel hairlines, physical directions, off-ramp text tones, unreset
  negative tracking, unguarded press motion, token names and the spacing budget, each citing
  its `DESIGN.md` section. Clear or justify every warning before `/design-review`; the rule
  table sits at the top of `scripts/lib/catalogue/design-lint.ts`.

- Open `/components/<slug>` and `/preview/<slug>`. Check 360, 768 and 1280 px, every palette,
  every fixture, and dark mode if declared.
- Keyboard-only pass: tab order, visible focus, Escape, arrow keys where the APG pattern
  says so. Run an axe check. Two instances on one page stay independent.
- Run `/design-review` on the preview. Every component gets one; it is where a component goes
  from correct to designed, and it scores against `DESIGN.md` §7. The capture harness for it
  already exists: `scripts/design-capture/component-preview.ts` screenshots
  every fixture, palette and mode at 360, 768 and 1280 px through `/preview/<slug>`
  (`DESIGN_CAPTURE=1 DESIGN_CAPTURE_DIR=<abs dir> COMPONENT_SLUG=<slug> npx tsx ...`).
  It needs the sidecar to be `published`, because the build compiles drafts out.
  For the default fixture it also captures the first link, button or tab at rest, hovered,
  keyboard-focused and pressed at 1280 and 360 px, plus a `prefers-reduced-motion` capture;
  every capture is the full viewport width, and the fixture grid is full-page.
  `measurements.json` beside the PNGs records horizontal overflow at 360 px, touch targets
  under 44 px with a coarse pointer, and the root's height as each tab or disclosure opens.
  `visual-effects` components (or any with `MOTION_FRAMES=1`) also get `motion--<ms>ms`
  frames with motion allowed, and an effect whose thumbnail should show it mid-motion sets
  `preview.thumbnail: { "motion": true, "delayMs": <ms after ready> }` in its sidecar.
- `/work-component <issue>` runs this whole file for one issue, ending in the design review
  and a PR.

## 9. Clean-consumer check

Copy the generated export from `.generated/exports/<id>/<version>/<variant>/` into a fresh
SvelteKit + Tailwind 4 project (`npx sv create`), install only the declared dependencies,
and run `svelte-check` and `vite build`. Render it with the usage example. Any missing
import, style or asset is a bug in the component, not in the consumer.

## 10. Tests

Add tests under `tests/` for behaviour that can break: keyboard handling, callback results,
state transitions, SSR output, and validation rules. Presentational sections need at least
an SSR render of the default fixture.

The scaffolded test already renders the default and every fixture on the server and checks
two instances for duplicate IDs; fill in its keyboard and token `.todo`s. Build on
`tests/helpers/component.ts` (`sidecar`, `sidecarVersion`, `loadFixtures`, `renderFixtureSSR`,
`renderPairSSR`, `expectUniqueIds`) and never hard-code a version string.

## 11. Publish

- Set `status: "published"`, `version: "1.0.0"`, `publishedAt` (a UTC timestamp such as
  `2026-10-01T08:13:34Z`, from `date -u +%Y-%m-%dT%H:%M:%SZ`; "Newest" sorts on it, so two
  components published the same day still land in order), `updatedAt` (a date), and an
  `editorialOrder`. A refinement keeps `publishedAt` and moves only `updatedAt`.
- Capture screenshots and heights, and commit them with the component:

```sh
npm run thumbnails:generate
npm run sizes:generate
```

- Gate: `npm run check && npm run lint && npm test && npm run build`
  (or `npm run release:prepare` for the full run).

## 12. Pull request

Open a PR into `develop` with `Closes #<issue>`, the covered pattern IDs, screenshots at
mobile and desktop, and a note on anything deliberately left out.

## Refining an existing component

Same gates, different start. Re-read the component against steps 4 to 10, fix what falls
short, and bump the version: patch for fixes that do not change output a consumer relies on,
minor for new optional props or palettes, major for changed required props, dependencies or
markup semantics. Published releases never change in place.
