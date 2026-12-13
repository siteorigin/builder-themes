# SiteOrigin Builder themes

The themes for [SiteOrigin Builder](https://github.com/siteorigin/builder): their components, and the tooling for
making components and themes. Every theme is authored here and built into the release files the app loads.

## Themes

SiteOrigin Builder offers themes. A theme is a big, coherent starting point: a set of components, page layouts,
patterns, complete demo websites (site kits), style variations, collection layouts and sample media, all in one design
language. It is not a cage: a site can place a component from **any installed theme**, so every theme's components
keep to the theme contract (below) and render on any other theme's site. Moving a site to an unrelated theme is a
Redesign (a new project from one of that theme's kits, carrying the content over), not a remapping of components.

Every theme reaches people as a signed release in the Builder's theme catalogue, Foundation included: the Builder's
installer carries no theme (siteorigin/builder#5017). Every theme but the development fixture is in one of two states:

- **Published**: a finished theme, Foundation among them, listed in `PUBLISHED_THEMES` (`themes/index.ts`). CI builds
  and checks it on every pull request, and a release run signs its `pack.json` with SiteOrigin's release key and packs
  it as a `.sopack`, which the Builder installs from its theme catalogue ("Publishing a theme", below).
- **In progress**: a theme still being made, listed in `IN_PROGRESS_THEMES` (`themes/index.ts`). It is built and
  tested here like the others, and never published.

Apart from those states, two releases are committed to the Builder's repository for its development and tests:
Foundation (MIT-0, published as well) and `foundation-alt`, the development fixture that keeps theme switching tested
and is never published. `themes/bundled.ts` lists them (`BUNDLED_THEMES`); the Builder's `npm run build:packs` imports
that file, and only that file: it takes Foundation's signed release from a release run's output and builds the fixture
from a checkout of the same commit, and both are committed to the Builder repository ("The Builder's test releases",
below). No other theme is listed there.

`themes/index.ts` exports `THEMES`: every theme once, the Builder's test releases first, then the other published
themes, then those in progress. This repository's build, scripts and tests use it.

## How this repository relates to the Builder

- `builder/` is a git submodule of `siteorigin/builder`, pinned to a commit. Everything that defines what a theme
  *is* lives there and is imported, never copied: the document types (`@shared/*`), `createPack`
  (`@catalogue/dsl`), the pack format (`@catalogue/pack`), the generator that places components in a generated site
  (`@generator/*`), and the pack build, preview and loader code
  (`@builder/main/packs/*`, `@builder-scripts/packs/previews`). A release built here is validated by the same
  `loadPackDir` the app runs, so if it builds here it loads there.
- The Builder finds this checkout through `SITEORIGIN_BUILDER_THEMES`, or a `builder-themes` folder beside its own,
  and builds `BUNDLED_THEMES` with its own copy of the modules above. So Foundation's and its fixture's files import
  only relatively (`../../shared/…`) or through the Builder's aliases (`@shared/*`, `@catalogue/*`), never
  `@themes/*`.
- When this repository needs something the Builder can't do (an editing capability for Svelte components, a
  pack-format field), the change is made in the Builder through an issue on `siteorigin/builder`, and the submodule is
  moved forward once it lands. Never patch `builder/` in place. `docs/builder-gaps.md` lists what is open.
- `builder/` is the only submodule. PageSugar was an early reference for component structure. Its reviewed components
  were developed through recursive design, and the lessons still inform `docs/DESIGN.md`, `docs/PLAYBOOK.md`, and
  the recursive design improvement workflow. The Builder themes own their component sources, fixtures and previews.

## Where things live

```
themes/
  bundled.ts            BUNDLED_THEMES: Foundation and its fixture, the releases committed to the Builder for its tests
  index.ts              PUBLISHED_THEMES (Foundation among them), IN_PROGRESS_THEMES, and THEMES: every theme once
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
catalogue/featured.json   the designs the Builder leads with, in order
catalogue/editorial.json  each published theme's rating (editorial priority) and launch date, for the signed index
catalogue/site/           the Cloudflare Worker that serves the gallery and the readable catalogue
catalogue/revoked.json    withdrawn releases
scripts/                build, capture, showcase, foundations, new-theme, new-component, builder (try and check in the Builder)
tests/
docs/
```

- Each theme owns its components. Two themes never share a Svelte file: a theme that wants another's component copies
  it into its own folder and makes it its own. Runtime helpers (links, images, rich text, icons) come from the
  Builder's generated `../runtime/*`, never from another theme.
- `shared/` holds what the themes' build and this repository's tooling share: the theme contract
  (`core-contract.ts`) and its checks (`portability.ts`), what the Builder requires of a theme it offers
  (`builder-requirements.ts`), the design lint (`design-lint.ts`), the component folder loader (`components.ts`),
  fixture lookup (`fixtures.ts`), the release build (`release.ts`, `build.ts`), a published theme's signed `.sopack`
  (`sopack.ts`), the scaffolding (`scaffold.ts`) and the foundations sheet (`foundations-sheet.ts`). Nothing in it
  reaches a release except through a theme's own definitions.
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
- `docs/BUILDER.md`: **trying and testing a theme in SiteOrigin Builder** from this checkout, with no release (below,
  "Trying a theme in SiteOrigin Builder").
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
npm run builder                        # the themes in progress, built and opened in SiteOrigin Builder (docs/BUILDER.md)
npm run builder -- <id> --watch        # one theme, rebuilt on every change (then App settings → Themes → Reload development themes)
npm run builder:check -- <id>          # the theme made into sites by the Builder, exported, its pages opened: .tmp/theme-check/<id>/
npm run showcase                       # a whole site from a theme (Foundation by default), served at http://localhost:4173
npm run showcase -- --mix foundation,<theme>   # plus a Mixed page: those themes' sections between the site theme's own
node scripts/shoot-showcase.mjs <dir>  # every page of the built showcase at 360 and 1280 px
npm run foundations -- --theme <id>    # a theme's foundations sheet: tokens, contrast, type, core actions on each ground
npm run new-theme -- <id> "<Name>"     # a new theme, in progress, registered in themes/index.ts
npm run new-component -- <theme> <componentId>   # a component stub in a theme
npm run kit-pictures -- --only <id>    # its kit covers and full-length captures drawn as a release draws them, nothing signed
npm run sopack                         # every published theme's signed .sopack, covers and release record, in dist/sopack/
npm run sopack -- --only foundation --reproducible   # one of them, built twice and compared
npm run catalogue -- --releases <dir> --current <index.json>   # the next catalogue index from a release run's output, test-signed
npm run typecheck
npm test
```

`npm run build` writes `dist/packs/<id>/` (`dist/packs-dev/<id>/` for the fixture). The Builder does not read
`dist/`: its `npm run build:packs -- --release-dir=<dir>` takes Foundation's signed release from a release run's
output and builds the fixture from the commit of this repository it was built from, and records that commit in its
`resources/packs.lock.json`.

**Run tests, the type check and the fast build through spotexec (`sx`) wherever it is available** (`spotexec supported`
prints `true`), and locally only when it is not. They run on remote runners (`.spotexec.toml`, `.spotexec/Dockerfile`),
which is what pull request CI checked: `sx test <files>` (the tests a change reaches, never the whole suite), `sx typecheck`, `sx build-fast`,
`sx verify` (both of those at once), and `sx test-all` (the whole suite: the stabilization pass after merging only). The
`builder` submodule is not synced to a runner: `scripts/sx-setup.sh`, the project's `[setup]`, fetches the pinned commit
there on each run, and `builder/` never comes back. Select the tests a change reaches here (`npx vitest list --filesOnly
--changed <merge base>`), where there is a base to diff against, and send only those files to `sx test`.

CI (`.github/workflows/ci.yml`) runs `npm run typecheck`, `npm test` and `npm run build:fast` on every push to a pull
request, as one check, `Check`, on Linux and Node 24. It fetches only the `builder` submodule and uses no secrets. A red
run names the theme, and the component when one is at fault: tests carry them in their names, and the build reports
each failing theme and keeps building the rest. Beside it, a second check, `Kit pictures`, draws the kit covers and
full-length captures of each published theme the change reaches (`npm run kit-pictures`, the release's own renderer,
nothing signed), so a page that cannot be drawn stops the pull request rather than a release run, with an annotation
naming the theme, kit, page, style and screen. A theme is reached by a change in its folder, in a file of this
repository its `index.ts` imports, or to its line when it is published; every theme by the `builder` pin, the
lockfile, `tsconfig.json` or the drawing code (`shared/theme-reach.ts`). A large theme is drawn in shards of whole kits,
a job each (`scripts/kit-picture-themes.ts`). A change that reaches no theme draws nothing, and the check passes in a
minute. `.github/workflows/sopack.yml` builds every published theme's signed `.sopack` ("Publishing a theme", below).

## Making a theme

`/new-theme <id> "<Name>"` (`.claude/skills/new-theme/`) runs the whole sequence below from a brief, with the author
approving the brief, the foundations sheet and the finished showcase and kits; it can be resumed, or run one stage at a
time. By hand:

1. `npm run new-theme -- <id> "<Name>"` creates `themes/<id>/` from Foundation's tokens, base stylesheet, contrast
   pairs and fonts (so it meets the contract from its first build), every one of Foundation's component IDs from its
   plain template in `scaffold/components/` (so the Builder's features that look components up by ID work on it), and
   its content, defaults and assistant examples wired into the pack, all empty, and adds it to `IN_PROGRESS_THEMES`
   (MIT-0 unless `--license` says otherwise). It builds, captures and passes `npm test` as it stands. It stays in
   progress, never published, until it is moved into `PUBLISHED_THEMES` (below).
2. Restyle `tokens.ts` and `base.css.ts` within the contract, set its fonts and AI guidance in `pack.ts`, and look
   at the result with `npm run foundations -- --theme <id>`.
3. Redesign each plain component in the theme's own language, from its contract and fixtures rather than another
   theme's markup, and add components of its own with `npm run new-component -- <id> <componentId>`. Component IDs
   name the job (`hero.split`), so two themes each have a `hero.split` of their own design.
4. `npm run build:fast`, `npm test`, then `npm run capture` and `npm run showcase -- --theme <id>` to look at it, and
   `npm run builder -- <id>` to use it in SiteOrigin Builder itself.
5. Design it with `/recursive-design-improvement <id> --component <componentId>` (or `--family`, `--kit`, `--theme`).
6. Check it in the Builder: `/builder-test <id> --variations all` (`npm run builder:check`, read and fixed).
7. When it is finished, publish it (below).

## Trying a theme in SiteOrigin Builder

Any theme here, in progress or published, runs in SiteOrigin Builder from this checkout with no published release:
`npm run builder` builds it into `.tmp/dev-packs/` and starts a Builder with that build's `packs/` (and `packs-dev/`)
named in `SITEORIGIN_DEV_PACKS`, and the Builder offers it as an available theme (a **development theme**: its own code
trusted for that launch, nothing installed, signed or published). With no theme named, both commands take the themes in
progress, and stop when there are none. The Builder started is the one `--builder` or `SITEORIGIN_BUILDER` names (a checkout,
run with its `npm run dev`, or an app), else a checkout at `../builder`, else the installed app.

`npm run builder:check` is the same with no one at the screen, for agents and before a pull request: a checkout of the
Builder (headless, in a profile of its own) loads the theme from its own build folder (and fails unless it did), makes a
project from each of the theme's kits and the showcase, and from its default kit in each style variation, exports each
as a website (which builds it), opens the exported pages (up to 40 each) at 1280 and 390 pixels, and writes
`.tmp/theme-check/<id>/report.json` with the screenshots. Errors (the theme not loaded, a project not made, an export
that failed, a page error or failed request) fail it. The `/builder-test` skill runs it, reads it and fixes what is the theme's; an
agent that drives the editor itself uses the Builder's test driver (MCP) with `SITEORIGIN_DRIVER_DEV_PACKS`.
`docs/BUILDER.md` has the options, how it works and what to do when a theme is refused.

## What the Builder requires

The Builder requires more of a theme it offers than the theme contract, and `shared/builder-requirements.ts` checks it
here, where it is cheapest to find: the release checks its `npm run build:packs` runs on every release (code that
agrees with its manifest, no `--so-*` variable the theme doesn't define, even read with a fallback), and the components
and page layouts it asks a site's theme for by name (`layout.section` with a `content` slot that takes anything,
`shell.header`, `shell.footer`, `content.text`, `intro.page`, `media.gallery`, and the `intro`, `services`, `about`,
`contact`, `pricing` and `faq` layouts), each in the shape the Builder writes into it. `tests/ship-readiness.test.ts`
holds every published theme, and both releases committed to the Builder, to them and names what a theme lacks.

## Publishing a theme

Move the theme's line from `IN_PROGRESS_THEMES` to `PUBLISHED_THEMES` (`themes/index.ts`). `npm test` then holds it
to everything above, and `npm run sopack` (scripts/sopack.ts) builds what the catalogue offers, into
`dist/sopack/<id>/`:

- `<id>-<version>.sopack`: its release, built through the pinned Builder with thumbnails, its `pack.json` signed
  (`pack.sig`, the Builder's `npm run pack:sopack` format) and packed, then installed back through the Builder's
  installed-theme path, which takes a release with Svelte code of its own only when a key it trusts signed it; and
  `<id>-<version>.sopack.sha256`;
- `covers/` and `covers.json`: the covers of its site kits' pages (the first screen, drawn at 2×: 2560×1600 and
  780×1688), in each kit's own style and again in each of the theme's other style variations, drawn by the Builder
  beside the release and never in it, and the Builder's list of them, naming the release's manifest digest
  (`writeCovers`). The catalogue publishes them, and the Builder shows every kit picture from there, whether the theme
  is installed or not;
- `captures/` and `captures.json`: the full-length capture of every kit page on both screens (the whole page at 2×,
  2560 or 780 pixels wide), in each kit's own style and again in each other style variation, as the covers are, drawn
  by the Builder beside the release and never in it, and the Builder's list of them, naming the release's manifest
  digest (`writeCaptures`);
- `release.json`: the archive's size and SHA-256, the manifest digest a project pins, the key it was signed with,
  `publishable`, the commits it was built from, and `offers`, what the release offers as the Builder's catalogue index
  lists it (`CatalogueOffers`, with each cover's `file` where the index has its URL): each site kit (ID, name,
  description, site types, tags, pages, Home, style variation, whether it has sample pictures), the default kit, each
  style variation with its swatches, the fonts, and each cover (kit, page, viewport, the style variation it is drawn in
  when not the kit's own, file, size, SHA-256, width, height, alt text), its content `counts` (components, shell parts
  aside, page layouts and patterns, as Settings → Themes counts them) and each full-length capture as a `render`
  (the same fields as a cover). It is read from the signed `pack.json` and the covers and captures beside it, each
  checked against `covers.json` or `captures.json` (`shared/release-offers.ts`), and put through the Builder's index
  parser before it is written. A published theme needs a site kit, every kit a site type and a Home page, and every kit
  page both covers in the kit's own style and in each of the theme's other style variations, and both full-length
  captures in the kit's own style.

A published theme's release can attest components as rendering the same without JavaScript, which a Builder honours
from a SiteOrigin-signed release by serving a page built only from them as plain HTML (`shared/static-html.ts`).
`themes/<id>/static-html-checks.json` declares them (component ID to check: `static`, `header` or `ticker`), and the
build records each one's code in `pack.json`. `themes/<id>/static-html.json` is the reviewed baseline: each one's check
and the SHA-256 of its code as shipped and without the editor's markers. `npm run sopack` signs nothing whose
attestations are not exactly the baseline: a new one, a changed check or hash, or a dropped one stops it, and prints the
rows to commit once the component's code has been read again. Accepting a change is that commit, reviewed in its pull
request. After signing, each attested component of the installed release goes through the Builder's own plain-HTML
check, as shipped and as the exports ship it. A theme with neither file attests nothing. Foundation's are committed like any other
theme's: its declaration is the checks the Builder declares for it (`STATIC_HTML_CHECKS`), and `tests/static-html.test.ts`
holds both files to the code it ships now.

`--reproducible` builds each release twice from empty caches and fails unless the archives are the same bytes. The
covers and captures, which no archive holds, are drawn by the first build alone.
`.github/workflows/sopack.yml` runs it at release time only, on a manual dispatch, never on a pull request or a push
(pull request CI is `Check` alone), and keeps the output as artifacts. Each published theme builds in a job of its own (`scripts/published-themes.ts` lists them), so a release takes about
as long as its slowest theme however many are published, and the signing job gathers the builds and signs them together. A
release run builds only the published themes whose version the live catalogue does not list yet
(`scripts/published-themes.ts --unreleased`): a version is published once, so an unchanged theme is not built again,
and a changed one needs a new version.
After signing, the run's `verify` job checks the signed releases on GitHub, as uploaded (by the artifact's ID and
digest), with `.claude/skills/release/scripts/verify.mjs`: every published theme at its version, less those the
catalogue snapshot the run was planned on lists, signed under the environment's key ID, built twice to the same bytes
from the run's commit and Builder pin, and each archive, cover and full-length capture its recorded size and SHA-256. It
uploads its result, `sopack-verification` (a few kilobytes), only when every check passed; the Catalogue workflow
publishes only a run whose verification passed, and only the artifact it verified, and `/release` reads that result
(`verified.mjs`) instead of downloading the pictures.
Foundation is always published, so the whole path always runs: its release installs back under its own ID. A dispatch
without `production` signs with this repository's public test key, which no released Builder trusts: that output says
`"publishable": false` and is never published. Only its `release-key` job, dispatched by hand with `production` ticked, signs with SiteOrigin's
release key, from the `theme-release` environment, which only `develop` reaches (siteorigin/builder#4978); given a key the pinned Builder
does not trust, it fails.

The catalogue (`https://themes.siteorigin.com/`, an R2 bucket) is where every published theme reaches people. The
Builder reads one address, `index.json`, which is always the latest and is cached for a minute; every archive and cover
it names is at a content-addressed path that never changes, so a cached file is always the bytes the index's SHA-256
expects. Its one
signed index lists each theme's current release, and `.github/workflows/catalogue.yml` publishes to it: dispatched on `develop` with a
Sopack release run's ID, it publishes that run's releases exactly as they were signed and verified, never rebuilt, and
refuses a run whose `verify` job did not pass. `npm run
catalogue` (scripts/catalogue.ts, shared/catalogue.ts) builds the next index from the one published now and those
releases, each checked from its own archive (size, SHA-256, manifest digest, signature) and described from its own
`pack.json` and the covers and captures beside it, and signs it with the catalogue key (`SOPACK_CATALOGUE_KEY`, read out of the environment
before anything else loads, as the release key is). The rules: the index lists each theme's current release alone, so a new
release replaces the one before it; a version is published once and versions only rise, so the same release at the
same version is left as it is, and another release at that version, or an older version, is refused (every app that
saw a version remembers its digest and refuses an index that names it again as anything else, so a version is never
overwritten: release the next one); revocations come only from `catalogue/revoked.json`, a reviewed change (a release no longer listed is
named by its manifest digest), and are never dropped; the sequence always rises. A release the index already lists at the same digest gains the content counts and
full-length captures it lacks (re-indexed), and keeps everything else as first published. Each theme carries its
`rating` and its launch date (`firstPublishedAt`) from `catalogue/editorial.json`, and each kit when it first appeared
(`kitDebuts`): a kit the theme launched with shares the launch date, and one a later release added keeps that
release's date (kept from the published index, else the earliest release offering it). A theme with no entry keeps
what the published index says. A publish and a renewal both apply the file, so re-rating the catalogue or moving a
launch date reaches the Builder at the next renewal, with no theme release. A launch date at the very instant a later
release added a kit the index keeps would make that kit look like a launch kit: a publish stops on it, and a renewal
leaves that theme as the index had it and applies the rest. A publish also stops on a release whose theme has no entry.
`catalogue/featured.json` is the order the Builder’s gallery leads with; a publish applies it and stops on a design no listed
release offers, and a renewal applies it too (leaving such a design out), so a change to it reaches the catalogue at
the next renewal or a dispatch of the workflow with no run, with no theme release. `npm run catalogue:upload`
(scripts/catalogue-upload.ts, shared/catalogue-upload.ts) then writes each new archive
(`releases/<id>/<version>/<sha256>.sopack`), cover (`covers/<sha256>.webp`) and render (`renders/<sha256>.webp`) only
where nothing is, immutable and cached for a year, 32 at a time, each fetched back from its public URL as it is
written, and the index last, only once every one is served as uploaded and only over the index it was built from
(If-Match), cached for a minute. The renewal, which writes the index alone, uses scripts/catalogue-upload.sh. A daily
sweep (scripts/catalogue-sweep.sh, `npm run catalogue:sweep`) deletes the archives, covers and renders the index no
longer names, 14 days after the release that replaced them (counted from the index's newest `publishedAt`, which the
weekly renewal never moves), so the bucket holds each theme's current release and nothing else. A weekly scheduled run, in the `theme-catalogue-renewal`
environment (the catalogue key, never the release key), re-signs the index alone with a fresh 30-day expiry.

The Cloudflare Worker in `catalogue/site/` serves the gallery at `/` and the decoded signed payload at `/themes.json`.
The bucket serves everything else. The gallery shows each theme's newest listed, unrevoked release, ordered by the
signed index's `rating`, as the Builder orders by it: one source for both. Add an entry to `catalogue/editorial.json`
when moving a theme to `PUBLISHED_THEMES`: its `rating`, one internal score from 0 to 10 (higher first, by the full
decimal value; ties keep catalogue order and unrated themes come last; visitors see the order only, never the score),
and its `launchedAt`, an instant in UTC (`2026-12-12T04:32:15Z`) that dates it under the Builder's Newest order.
`tests/catalogue-site.test.ts` holds every published theme, and no other, to both.

`/release` (`.claude/skills/release/`) runs a release from `develop`'s head: it checks the commit, the `theme-release`
environment, the key ID the pinned Builder trusts and the versions against the live catalogue, runs the full checks,
dispatches the production run, waits for it to sign and verify (no approval step), reads what the run verified, publishes it to
the catalogue and checks the live catalogue lists it.

## The Builder's test releases

The Builder keeps Foundation and its fixture as releases committed to its own repository, for its development and
tests (a checkout loads them; nothing people install carries them, siteorigin/builder#5017), refreshed from a pushed
commit here:

1. **Here.** Commit the change to Foundation or its fixture, and push to `develop`. Nothing either imports or links to
   reaches a theme outside `BUNDLED_THEMES`, `themes/index.ts` or an alias the Builder lacks (`@themes/*`,
   `@builder/*`), and both are MIT-0.
2. **In the Builder**, once Foundation's new version is released (`/release`), run
   `npm run build:packs -- --release-dir=<dir>`, `<dir>` being that production run's `sopack-release` artifact, downloaded (`gh run download
   <run> -R siteorigin/builder-themes -n sopack-release -D .tmp/sopack-release`): Foundation's committed release is
   that signed, publishable release, unpacked as it was signed, and the fixture is built from a checkout of the commit
   it was built from (`SITEORIGIN_BUILDER_THEMES`, or a `builder-themes` folder beside the Builder's): clean, with its
   dependencies installed (`npm ci`, for its fonts), and with Playwright's Chromium to draw the thumbnails. It needs the
   Builder's whole history, not a shallow clone. Without `--release-dir` it only checks the committed releases. Commit
   the releases and `resources/packs.lock.json` it writes.
3. **Here, once that lands:** point the `builder` submodule at it (`git -C builder fetch` and `git -C builder checkout
   <commit>`, then commit the submodule), and `npm run setup`. `tests/themes.test.ts` holds `BUNDLED_THEMES` to the
   pinned Builder's list: every release it commits stays listed here, as a development fixture or not as it locks it,
   with the theme it starts new sites with first among those that are not fixtures.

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
- **This repository is the source of truth** for every theme. The Builder carries only its two test releases
  (Foundation's and its fixture's), which its `npm run build:packs` refreshes from a pushed commit here; a change made
  to those releases in the Builder is undone by the next refresh. Every theme change is made here first.
- **Foundation stays self-contained.** Foundation is MIT-0 and uses nothing of another theme's: no other theme's
  files, fonts or photos. Its fixture, also MIT-0, uses only Foundation's and its own. Another theme may start from
  Foundation's files (they are MIT-0), never the reverse.
  `tests/themes.test.ts` follows every import from `themes/bundled.ts`, and every link among those themes' files, to
  hold it.
- **No fabricated proof.** No invented testimonials, ratings, client logos, counts or scarcity in defaults,
  fixtures, layouts, kits or starter pages.
- **No AI attribution** in commits, PRs, code comments or docs.
- Temporary output goes in `.tmp/` (gitignored).

## Pre-release

Nothing has shipped. Change formats and contracts directly; no migrations, shims or compatibility paths.
