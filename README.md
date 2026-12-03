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

Built releases land in `dist/packs/<id>/` (`dist/packs-dev/foundation-alt/` for the development fixture). The bundled,
free themes (`themes/bundled.ts`) reach the Builder through its own `npm run build:packs`, which builds them from a
checkout of this repository; the private themes (`themes/index.ts`) stay here.

```sh
npm run new-theme -- studio-north "Studio North"        # a new private theme
npm run new-component -- studio-north hero.quiet        # a component in it
```
