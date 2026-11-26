# SiteOrigin Builder components

The themes and components for [SiteOrigin Builder](https://github.com/siteorigin/builder), authored here and built
into the theme packs the app loads. Private repository: the free themes' built releases are synced into the public
Builder repository; paid themes are sold as release files.

## How this repository relates to the Builder

- `builder/` is a git submodule of `siteorigin/builder`, pinned to a commit. Everything that defines what a theme
  *is* lives there and is imported, never copied: the document types (`@shared/*`), the authoring DSL
  (`@catalogue/dsl`: `createPack`, `TreeBuilder`, `P.*`, `tok`), the pack format (`@catalogue/pack`), the generator
  that turns definitions into Svelte and CSS (`@generator/*`), and the pack build, preview and loader code
  (`@builder/main/packs/*`, `@builder-scripts/packs/previews`). A release built here is validated by the same
  `loadPackDir` the app runs, so if it builds here it loads there.
- When this repository needs something the Builder can't do (a style property, a pack-format field), the change
  is made in the Builder through an issue on `siteorigin/builder`, and the submodule is moved forward once it lands.
  Never patch `builder/` in place. Record gaps in `docs/builder-gaps.md`.
- `reference/pagesugar/` is a submodule of PageSugar, an earlier catalogue of hand-written Svelte + Tailwind
  components with a strong design process. Its components are the reference for ports: their structure, states,
  fixtures and polish are carried over; their code is not (the Builder has no Tailwind, and theme packs are data).

## Where things live

- `themes/<id>/`: one theme. `pack.ts` (tokens, fonts, contrast pairs, base CSS, AI profile, licence), and either
  the component definitions themselves (Foundation) or restyles of Foundation's (Editorial, Signal).
- `themes/index.ts`: the list of themes, shipped ones first, then development fixtures (`foundation-alt`).
- `catalogue/port-plan.json`: every PageSugar component and what becomes of it here (upgrade a Foundation
  component, add a new one, add a block, or skip).
- `docs/DESIGN.md`: the design language and review rubric. `docs/PLAYBOOK.md`: how to port or refine one
  component. `docs/THEMES.md`: how to make a new theme. `docs/builder-gaps.md`: what the Builder can't express yet.
- `scripts/build.ts`: builds every theme into `dist/packs/<id>/` (`dist/packs-dev/` for fixtures).
- `scripts/capture.ts`: renders a component's defaults, variant options and fixtures (`catalogue/fixtures/<componentId>.json`,
  which can use the Builder's sample photos by asset ID), or a whole starter site, through the Builder's generator, and
  photographs them to `.tmp/captures/<theme>/<subject>/` with a `measurements.json` of overflow and small touch targets.
  These captures are what a design review scores.
- `tests/`: every theme builds and loads; shipped themes share every contract; dependencies stay inside a theme.

## Commands

```sh
npm run setup                          # submodules + dependencies (first time, and after a submodule move)
npx playwright install chromium        # once, for preview thumbnails
npm run build                          # every theme, with thumbnails drawn by the Builder's real generator
npm run build -- --only foundation     # one theme
npm run build:fast                     # no thumbnails: format and validation only
npm run capture -- --component hero.split            # review captures at 360/768/1280, every shipped theme
npm run capture -- --starter business --theme signal # every page of a starter site in one theme
npm run package                        # dist/archives/<id>-<version>.sotheme, checked as an installed pack
npm run typecheck
npm test
```

## Rules that are easy to break

- **Contracts are shared.** Every shipped theme implements the same component IDs, properties, parts, slots and
  variant options, so a site can switch themes without losing content. A contract change lands in every shipped
  theme in the same PR. `tests/themes.test.ts` enforces it.
- **Managed definitions only.** Installed (paid) packs may not bring Svelte code of their own; code components are
  limited to the reviewed ones the Builder already ships, unchanged. Don't reach for a code component to get a
  look the style system can't express: record the gap and get it into the Builder.
- **This repository is the source of truth** for the free themes. The Builder still carries an older copy until
  siteorigin/builder#998 deletes it; never copy design changes back into it.
- **No fabricated proof.** No invented testimonials, ratings, client logos, counts or scarcity in defaults,
  fixtures or starter pages.
- **No AI attribution** in commits, PRs, code comments or docs.
- Temporary output goes in `.tmp/` (gitignored).

## Pre-release

Nothing has shipped. Change formats and contracts directly; no migrations, shims or compatibility paths.
