# SiteOrigin Builder themes

The themes for [SiteOrigin Builder](https://github.com/siteorigin/builder): their components, and the tooling for
making components and themes. Private repository. Every theme is authored here and built into the release files the
app loads.

## Themes

SiteOrigin Builder sells themes. A theme is a big, coherent starting point: a set of components, page layouts,
patterns, complete demo websites (site kits), style variations, collection layouts and sample media, all in one design
language. It is not a cage: a site can place a component from **any installed theme**, so every theme's components
keep to the theme contract (below) and render on any other theme's site. Moving a site to an unrelated theme is a
Redesign (a new project from one of that theme's kits, carrying the content over), not a remapping of components.

- **Bundled themes** are free, open source (MIT-0) and ship inside the app: Foundation now, more later. They are
  listed in `themes/bundled.ts` (`BUNDLED_THEMES`), with `foundation-alt`, the development fixture that keeps theme
  switching tested. The Builder's `npm run build:packs` imports that file, and only that file, and commits the
  releases it builds into the public Builder repository ("Bringing a theme into the Builder", below).
- **Private themes** are the paid ones. They stay in this repository, are listed in `themes/index.ts`
  (`PRIVATE_THEMES`), and will be built and signed separately; nothing about them reaches the Builder repository.
- `themes/index.ts` exports `THEMES`: every theme, bundled then private. This repository's build, scripts and tests
  use it.

## How this repository relates to the Builder

- `builder/` is a git submodule of `siteorigin/builder`, pinned to a commit. Everything that defines what a theme
  *is* lives there and is imported, never copied: the document types (`@shared/*`), `createPack`
  (`@catalogue/dsl`), the pack format (`@catalogue/pack`), the generator that places components in a generated site
  (`@generator/*`), and the pack build, preview and loader code
  (`@builder/main/packs/*`, `@builder-scripts/packs/previews`). A release built here is validated by the same
  `loadPackDir` the app runs, so if it builds here it loads there.
- The Builder finds this checkout through `SITEORIGIN_BUILDER_THEMES`, or a `builder-themes` folder beside its own,
  and builds `BUNDLED_THEMES` with its own copy of the modules above. So a bundled theme's files import only
  relatively (`../../shared/…`) or through the Builder's aliases (`@shared/*`, `@catalogue/*`), never `@themes/*`.
- When this repository needs something the Builder can't do (an editing capability for Svelte components, a
  pack-format field), the change is made in the Builder through an issue on `siteorigin/builder`, and the submodule is
  moved forward once it lands. Never patch `builder/` in place. `docs/builder-gaps.md` lists what is open.
- `builder/` is the only submodule. `reference/pagesugar/` holds PageSugar, an earlier catalogue of hand-written
  Svelte + Tailwind components with a strong design process, as plain files: its component sources, manifests, usage
  notes and previews, its reviewed thumbnails, and its design, playbook and authoring documents (its `README.md` maps
  them). It is reading material, never built, shipped or tested (`tests/reference.test.ts`). Its components are the
  reference for ports: their structure, states, fixtures and polish are carried over into the theme that owns the
  port, rewritten to this repository's conventions (scoped CSS on theme tokens, no Tailwind).

## Where things live

```
themes/
  bundled.ts            BUNDLED_THEMES: the free themes the Builder ships
  index.ts              THEMES: bundled, then PRIVATE_THEMES; READY_PRIVATE_THEME_IDS, the private ones ready to ship
  <theme>/
    index.ts            the theme's AuthoredPack (<THEME>_PACK)
    pack.ts             identity, licence, tokens, contrast pairs, base CSS, fonts, AI profile
    tokens.ts  base.css.ts  contrast.ts  fonts.ts
    components.ts       reads components/ (shared/components.ts)
    components/
      order.json        the order Insert offers them in; a component not listed fails the build
      <componentId>/    <Name>.svelte, component.json (its manifest), fixtures.json (its review cases)
    layouts/            page layouts
    patterns/           patterns: a section or a few, inserted into a page
    kits/               site kits: complete demo websites
    variations/         style variations: other token values for the whole theme
    collections/        collection entry and archive layouts
    media/              sample pictures (index.ts) and their licence (NOTICE.md)
    content.ts          the content above, spread into the pack with its defaults and switchFamily
    defaults.ts         a component's own list items, restated with other links for content
  foundation-alt/       the development fixture: Foundation's components with other tokens
shared/                 build-time helpers shared between themes (never Svelte components)
scaffold/components/    the plain templates a new theme starts from: Foundation's contracts, rendered plainly
catalogue/port-plan.json  history: how PageSugar's components were first mapped onto Foundation
reference/pagesugar/     PageSugar's catalogue, thumbnails and design docs: reading material, never built
scripts/                build, capture, showcase, foundations, new-theme, new-component
tests/
docs/
```

- Each theme owns its components. Two themes never share a Svelte file: a theme that wants another's component copies
  it into its own folder and makes it its own. Runtime helpers (links, images, rich text, icons) come from the
  Builder's generated `../runtime/*`, never from another theme.
- `shared/` holds what the themes' build and this repository's tooling share: the theme contract
  (`core-contract.ts`) and its checks (`portability.ts`), what the Builder requires of a theme it ships
  (`builder-requirements.ts`), the design lint (`design-lint.ts`), the component folder loader (`components.ts`),
  fixture lookup (`fixtures.ts`), the release build (`release.ts`, `build.ts`), the scaffolding (`scaffold.ts`) and
  the foundations sheet (`foundations-sheet.ts`). Nothing in it reaches a release except through a theme's own
  definitions.
- `scaffold/components/` holds one plain template for each of Foundation's component IDs (`scaffold/README.md`):
  Foundation's contract with neutral sample text and a rendering with no design, which `npm run new-theme` copies
  into a new theme to be redesigned. `tests/scaffold.test.ts` holds each to Foundation's contract, so a change to a
  Foundation contract (or a new Foundation component) changes its template in the same pull request.
- The content folders (`layouts/` … `media/`) hold the theme's content in the Builder's pack format, gathered in
  the theme's `content.ts`. `docs/CONTENT.md`: **how content is written** (placing components, placeholders, kits,
  variations, sample pictures).
- `docs/SVELTE.md`: **how a component is written**: the manifest, the props the editor passes, class names, styles
  and specificity, tokens, the theme contract, runtime helpers. `docs/DESIGN.md`: the design language and review
  rubric. `docs/THEMES.md`: every theme side by side (audience, mood, faces, surfaces, the move in each family), which
  a new theme is checked against. `docs/PLAYBOOK.md`: how to port or refine one component. `docs/builder-gaps.md`: what the Builder still
  needs.
- **The design step** is the `/recursive-design-improvement` skill (`.claude/skills/recursive-design-improvement/`):
  Codex scores captures of a component, a family, a site kit or a whole theme against `docs/DESIGN.md` §7, on every
  theme it can be placed on, and Claude Code fixes what holds up, round after round, landing one commit per subject.
  It needs only Node, Playwright's Chromium and a signed-in Codex CLI (and `gh` for its pull request, unless
  `--no-pr`).

## The theme contract

So that any theme's component renders on any theme's site, `shared/core-contract.ts` fixes what every theme provides
and what every component may rely on:

- **Core tokens** (`CORE_TOKEN_IDS`): the Builder's list in `catalogue/pack.ts` (49 tokens, from `color.background`
  to `shadow.lg`) and the site grid's `grid.columns` and `grid.gutter` (`SITE_GRID_TOKEN_IDS`, until the Builder lists
  them), all of which Foundation defines. Every theme defines all of them; it may define more.
- **Core classes** (`CORE_CLASSES`): the classes every theme's base stylesheet styles: buttons (`so-btn`,
  `so-btn--primary|secondary|light|text`), links (`so-link`, `so-plain-link`, `so-link__icon*`, `so-card-link`),
  section hooks (`so-section`, `so-surface`, `so-container`, `so-divider`), rich text (`so-rich*`), state and
  accessibility helpers (`so-state-off`, `so-visually-hidden`, `so-choice-*`, `so-tablist`, `so-filter*`), the form
  and header hooks (`so-form*`, `so-header*`), and what the Builder's runtime draws (images, icons, dialogs, the image
  viewer, carousel controls, entry navigation).
- **A component relies on nothing else.** It reads core tokens freely; any other `--so-*` property it reads with a
  fallback (`var(--so-x, <fallback>)`) or sets itself. It uses no class from a theme's base stylesheet outside the
  core, and its manifest refers to no other token.

`tests/portability.test.ts` holds every theme and every component to this. Changing the contract is changing every
theme: do it in `shared/core-contract.ts` (the classes) or the Builder's `CORE_TOKEN_IDS` (the tokens), and in every
theme, together.

## Commands

```sh
npm run setup                          # the Builder submodule + dependencies (first time, and after a submodule move)
npx playwright install chromium        # once, for preview thumbnails
npm run build                          # every theme, with thumbnails drawn by the Builder's real generator
npm run build -- --only foundation     # one theme
npm run build:fast                     # no thumbnails: format and validation only
npm run lint:design -- --component hero.split --theme foundation   # DESIGN.md's mechanical checks (one, a theme, or all)
npm run capture -- --component hero.split                     # review captures at 360/768/1280
npm run capture -- --component hero.split --theme <theme>     # another theme's component
npm run capture -- --component hero.split --theme <theme> --site foundation   # on another theme's site
npm run capture -- --starter business                         # every page of a site kit (or blank, showcase)
npm run capture -- --starter studio --shell --variation night  # with the header and footer, in a style variation
npm run showcase                       # a whole site from a theme (Foundation by default), served at http://localhost:4173
npm run showcase -- --mix foundation,<theme>   # plus a Mixed page: those themes' sections between the site theme's own
node scripts/shoot-showcase.mjs <dir>  # every page of the built showcase at 360 and 1280 px
npm run foundations -- --theme <id>    # a theme's foundations sheet: tokens, contrast, type, core actions on each ground
npm run new-theme -- <id> "<Name>"     # a new private theme, registered in themes/index.ts
npm run new-component -- <theme> <componentId>   # a component stub in a theme
npm run typecheck
npm test
```

`npm run build` writes `dist/packs/<id>/` (`dist/packs-dev/<id>/` for the fixture). The Builder does not read
`dist/`: its `npm run build:packs` builds `BUNDLED_THEMES` from a committed, pushed commit of this repository and
records that commit in its `resources/packs.lock.json`.

CI (`.github/workflows/ci.yml`) runs `npm run typecheck`, `npm test` and `npm run build:fast` on every push to a pull
request, as one check, `Check`, on Linux and Node 24. It fetches only the `builder` submodule and uses no secrets. A red
run names the theme, and the component when one is at fault: tests carry them in their names, and the build reports
each failing theme and keeps building the rest.

## Making a theme

`/new-theme <id> "<Name>"` (`.claude/skills/new-theme/`) runs the whole sequence below from a brief, with the author
approving the brief, the foundations sheet and the finished showcase and kits; it can be resumed, or run one stage at a
time. By hand:

1. `npm run new-theme -- <id> "<Name>"` creates `themes/<id>/` from Foundation's tokens, base stylesheet, contrast
   pairs and fonts (so it meets the contract from its first build), every one of Foundation's component IDs from its
   plain template in `scaffold/components/` (so the Builder's features that look components up by ID work on it), and
   its content, defaults and assistant examples wired into the pack, all empty, and adds it to `PRIVATE_THEMES`
   (MIT-0 unless `--license` says otherwise). It builds, captures and passes `npm test` as it stands. A theme is
   private until it is moved into `BUNDLED_THEMES` (below).
2. Restyle `tokens.ts` and `base.css.ts` within the contract, set its fonts and AI guidance in `pack.ts`, and look
   at the result with `npm run foundations -- --theme <id>`.
3. Redesign each plain component in the theme's own language, from its contract and fixtures rather than another
   theme's markup, and add components of its own with `npm run new-component -- <id> <componentId>`. Component IDs
   name the job (`hero.split`), so two themes each have a `hero.split` of their own design.
4. `npm run build:fast`, `npm test`, then `npm run capture` and `npm run showcase -- --theme <id>` to look at it.
5. Design it with `/recursive-design-improvement <id> --component <componentId>` (or `--family`, `--kit`, `--theme`).
6. When it is finished, add its ID to `READY_PRIVATE_THEME_IDS` (`themes/index.ts`): `npm test` then holds it to
   everything the Builder requires of a theme it ships (below), as it holds every bundled theme.

## Bringing a theme into the Builder

The Builder requires more of a theme it ships than the theme contract, and `shared/builder-requirements.ts` checks it
here, where it is cheapest to find: the release checks its `npm run build:packs` runs on every release (code that
agrees with its manifest, no `--so-*` variable the theme doesn't define, even read with a fallback), and the components
and page layouts it asks a site's theme for by name (`layout.section` with a `content` slot that takes anything,
`shell.header`, `shell.footer`, `content.text`, `intro.page`, `media.gallery`, and the `intro`, `services`, `about`,
`contact`, `pricing` and `faq` layouts), each in the shape the Builder writes into it. `tests/ship-readiness.test.ts`
holds every ready theme to them and names what a theme lacks.

A free theme reaches the Builder in this order, each repository waiting only on the step before:

1. **Here.** Once it is ready, move it from `PRIVATE_THEMES` to `BUNDLED_THEMES` (`themes/bundled.ts`), after the
   themes already there, and take its ID out of `READY_PRIVATE_THEME_IDS` (a bundled theme is always ready). It is
   MIT-0, and nothing it imports or links to reaches a private theme, `themes/index.ts` or an alias the Builder lacks
   (`@themes/*`, `@builder/*`). `npm test` passes before the Builder lists it. Commit, and push to `develop`.
2. **In the Builder**, one pull request: add the ID to `BUNDLED_PACK_IDS` (`src/catalogue/pack.ts`) and
   `LOCKED_RELEASES` (`scripts/packs/locked-releases.ts`: `resources/packs`, `devOnly: false`), and to the tests that
   name the shipped packs (siteorigin/builder#3795 makes this a single declaration). Then run `npm run build:packs`
   against a checkout of the pushed commit (`SITEORIGIN_BUILDER_THEMES`, or a `builder-themes` folder beside the
   Builder's): clean, with its dependencies installed (`npm ci`, for its fonts), bundling exactly the themes the Builder
   now locks, and with Playwright's Chromium to draw the thumbnails. Commit the releases and
   `resources/packs.lock.json` it writes with those changes.
3. **Here, once that lands:** point the `builder` submodule at it (`git -C builder fetch` and `git -C builder checkout
   <commit>`, then commit the submodule), and `npm run setup`. From then on `tests/themes.test.ts` holds the bundled
   list to the pinned Builder's: every theme it ships stays bundled here, as a development fixture or not as it locks
   it, with the theme it starts new sites with first among those that are not fixtures.

## Rules that are easy to break

- **Components are portable.** A component relies only on the theme contract (above), so it renders on another
  theme's site. `tests/portability.test.ts` enforces it.
- **The fixture's contracts are Foundation's.** `foundation-alt` adopts Foundation's components, so it implements the
  same component IDs, properties, parts, slots and variant options and keeps theme switching tested.
  `tests/themes.test.ts` enforces it for that pair only; other themes own their components and contracts.
- **Always Svelte.** Every component is a hand-written Svelte 5 component following `docs/SVELTE.md`: runes, scoped
  styles on the theme's tokens, one class of specificity with context in `:where()`, the manifest and the source in
  step. It is what the Builder places and exports, what the assistant edits, and what the project's model learns from,
  so it is written for a reader.
- **This repository is the source of truth** for every theme. The Builder carries only the bundled themes' built
  releases, which its `npm run build:packs` refreshes from a pushed commit here; a change made to those releases in
  the Builder is undone by the next refresh. Every theme change is made here first.
- **Bundled themes stay open.** A bundled theme is MIT-0 and may use nothing private: no private theme's files, no
  paid fonts or photos. A private theme may start from a bundled theme's files (they are MIT-0), never the reverse.
  `tests/themes.test.ts` follows every import from `themes/bundled.ts`, and every link among a bundled theme's files,
  to hold it.
- **No fabricated proof.** No invented testimonials, ratings, client logos, counts or scarcity in defaults,
  fixtures, layouts, kits or starter pages.
- **No AI attribution** in commits, PRs, code comments or docs.
- Temporary output goes in `.tmp/` (gitignored).

## Pre-release

Nothing has shipped. Change formats and contracts directly; no migrations, shims or compatibility paths.
