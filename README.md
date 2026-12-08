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

Built releases land in `dist/packs/<id>/` (`dist/packs-dev/foundation-alt/` for the development fixture). Every theme
is in one of three states:

- **Bundled** (`themes/bundled.ts`): Foundation and its development fixture, built into the Builder by its own
  `npm run build:packs` from a checkout of this repository.
- **Published** (`PUBLISHED_THEMES`, `themes/index.ts`): finished themes, each built and signed for the Builder's
  theme catalogue (its index and upload are steps of their own). `npm run sopack` builds each one's signed `.sopack`
  and catalogue screenshots into `dist/sopack/<id>/`, as CI does (`.github/workflows/sopack.yml`).
- **In progress** (`IN_PROGRESS_THEMES`, `themes/index.ts`): built and tested here, never published.

```sh
npm run new-theme -- studio-north "Studio North"        # a new theme, in progress
npm run new-component -- studio-north hero.quiet        # a component in it
npm run sopack -- --smoke                               # the signed build, on Foundation under another ID
```
