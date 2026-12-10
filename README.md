# SiteOrigin Builder themes

The themes for [SiteOrigin Builder](https://github.com/siteorigin/builder) (their components, layouts, patterns, site
kits, style variations and sample media) and the tooling for making them. See [AGENTS.md](AGENTS.md) for how the
repository works.

```sh
git clone --recurse-submodules https://github.com/siteorigin/builder-themes.git
cd builder-themes
npm run setup
npx playwright install chromium
npm run build
npm test
```

`builder/` is the only submodule. A clone made while PageSugar was one (at `reference/pagesugar/`, now plain files) and
that initialised it runs `git submodule deinit -f -- reference/pagesugar` before pulling, after saving any work in it, or
the pull stops on the files that replace it.

Built releases land in `dist/packs/<id>/` (`dist/packs-dev/foundation-alt/` for the development fixture). Every
theme, Foundation included, is installed from the Builder's theme catalogue (the Builder's installer stops carrying a
committed release with siteorigin/builder#5017). Every theme but the development fixture is in one of two states:

- **Published** (`PUBLISHED_THEMES`, `themes/index.ts`): Foundation and every finished theme, each built and signed for
  the Builder's theme catalogue (its index and upload are steps of their own). `npm run sopack` builds each one's
  signed `.sopack`, its kits' covers and its release record into `dist/sopack/<id>/`, as CI does (`.github/workflows/sopack.yml`).
- **In progress** (`IN_PROGRESS_THEMES`, `themes/index.ts`): built and tested here, never published.

Apart from those, `themes/bundled.ts` lists the two releases committed to the Builder's repository for its development
and tests, which its own `npm run build:packs -- --release-dir=<dir>` refreshes: Foundation from its signed release
(`<dir>`, the Sopack workflow's `sopack-release` artifact), and its development fixture `foundation-alt`, which is never
published, built from a checkout of this repository at the same commit.

```sh
npm run new-theme -- studio-north "Studio North"        # a new theme, in progress
npm run new-component -- studio-north hero.quiet        # a component in it
npm run sopack -- --only foundation                     # Foundation's signed release, kit covers and release record
```
