# SiteOrigin Builder components

Themes and components for [SiteOrigin Builder](https://github.com/siteorigin/builder), built into the theme packs
the app loads. See [AGENTS.md](AGENTS.md) for how the repository works.

```sh
git clone --recurse-submodules https://github.com/siteorigin/builder-components.git
cd builder-components
npm run setup
npx playwright install chromium
npm run build
npm test
```

Built releases land in `dist/packs/foundation/` and `dist/packs-dev/foundation-alt/` (the development fixture).
