# SiteOrigin Builder themes

The home of every theme for [SiteOrigin Builder](https://github.com/siteorigin/builder), a desktop website builder,
and of the tooling that builds, checks, signs and publishes them. A theme gives a new site a complete start in one
design language: whole demo websites (site kits) made from its own components, layouts and patterns, with style
variations to switch between. **[Browse the theme catalogue](https://themes.siteorigin.com/)** to see every theme
available now.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/foundation-business-night.webp">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/foundation-business.webp">
  <img src="docs/images/foundation-business.webp" width="100%" alt="The Home page of Foundation's Business site kit: the headline “Calm, considered spaces for everyday life” beside a photograph of a sunlit living room.">
</picture>

<sub>The Business site kit from Foundation, the first theme, set up for a sample interior design studio. GitHub's dark
mode shows it in Foundation's Night style variation.</sub>

## Themes

The collection grows one theme at a time, each with its own audience, mood and type. The
[catalogue](https://themes.siteorigin.com/) lists every published theme with its site kits and style variations, and
the Builder installs themes from it.

Every theme is written here in Svelte 5, in a folder of its own under [`themes/`](themes/). All fourteen are
published: finished, signed and offered in the catalogue. A new theme starts **in progress**, built and tested here but
never published, until it moves into `PUBLISHED_THEMES` in [`themes/index.ts`](themes/index.ts).

| Theme | For | Look |
|---|---|---|
| [Foundation](themes/foundation/) | Interior designers, architects, small service businesses, studio portfolios and blogs | Fraunces serif over Inter on warm paper, hairline rules, deep green with a sparing amber |
| [Broadsheet](themes/broadsheet/) | Magazines, email newsletters, essayists and research groups | Newsreader headlines, Libre Franklin capital bylines, ruled columns, black ink on off-white with one red |
| [Barrow](themes/barrow/) | Small shops on a connected Shopify store: clothing, homeware, skin care, coffee, packaged goods | Flat and light, Inter throughout, 4:5 product grids, the facts and delivery beside the buy button |
| [Bramwell](themes/bramwell/) | Consultants, accountants, law firms, financial advisers, recruiters, IT and engineering firms | DM Sans on warm paper and navy ink, numbered ruled rows instead of cards, one green action |
| [Cruet](themes/cruet/) | Restaurants, cafés, bakeries, caterers and food trucks | Fraunces over DM Sans on cream and espresso, a menu card's dotted and double rules, one rust action |
| [Mullion](themes/mullion/) | Photographers, architects, interior designers, artists and illustrators | Image-led on off-white gallery paper, Plus Jakarta Sans, a caption under every picture |
| [Octavo](themes/octavo/) | Independent magazines and blogs, newsletters, authors, interview podcasts | Inter headlines over Lora reading text on cream, a compact masthead, one rust accent |
| [Pavilion](themes/pavilion/) | Charities, community and faith groups, preschools and nurseries, tutors, small conferences | DM Sans over Inter on soft neutrals, white ruled panels of practical facts, date-led agendas, deep blue |
| [Purlin](themes/purlin/) | Local trades and home services: plumbers, electricians, heating, builders, landscapers, cleaners, garages | Space Grotesk over Inter on chalk, evergreen with amber markers, a dark line with service area, hours and phone |
| [Rondo](themes/rondo/) | Branding and marketing agencies, freelance designers, video studios, wedding planners | Huge Space Grotesk headlines, stepped asymmetric columns, solid violet or ink colour fields |
| [Solway](themes/solway/) | Therapists, physiotherapy and dental practices, yoga and Pilates studios, trainers, hair salons | Lora over Inter on sage, sand or clinic white, rounded visit cards, practitioner portraits |
| [Stator](themes/stator/) | Software products: SaaS apps, AI tools, mobile apps and developer tools | Inter with JetBrains Mono labels, screenshots in interface frames on a cool canvas, one blue |
| [Tenure](themes/tenure/) | Financial planners, wealth managers, family offices, insurance brokers, wills and probate practices | Newsreader over Inter on paper and sand, a claret hero and footer, the advisers at the centre of each page |
| [Waypost](themes/waypost/) | Boutique hotels, B&Bs, holiday cottages, tour operators, estate agents, new-build developments | Playfair Display over Inter, wide panoramas under a title panel, ruled bands of facts, stone and teal |

A theme gains its row here when it is published. Each theme's `pack.ts` describes it in full, and its `kits/` folder
holds its site kits.

A development fixture, Foundation Alt, is neither published nor in progress: Foundation's components with other
tokens, kept so the Builder's tests cover switching themes.

Themes keep to one shared contract, so a site can place a component from any installed theme. Foundation, the first
theme and MIT-0, is the reference: the contract is its tokens and classes, and every new theme starts from plain
versions of its components. [`docs/THEMES.md`](docs/THEMES.md) sets every theme side by side, and each new one is
checked against it so no two are the same theme in different colours.

## Install

You need git, Node 24 (what CI runs) and npm.

```sh
git clone https://github.com/siteorigin/builder-themes.git
cd builder-themes
npm run setup
npx playwright install chromium
npm run build -- --only foundation
```

`npm run setup` checks out the Builder submodule and installs dependencies; run it again after the submodule moves.
Playwright's Chromium draws the thumbnails and review captures. The build writes Foundation's release to
`dist/packs/foundation/`; plain `npm run build` builds every theme, and a development fixture's release goes to
`dist/packs-dev/<id>/`.

## Usage

See the site kit pictured above, built and served at http://localhost:4173:

```sh
npm run showcase -- --starter business
```

Or every component of a theme, one page per category (Foundation's, unless `--theme <id>` names another):

```sh
npm run showcase
```

Or any theme, published or in progress, in SiteOrigin Builder itself, with no release (with no theme named, the themes
in progress; [`docs/BUILDER.md`](docs/BUILDER.md) has the options):

```sh
npm run builder -- waypost
```

`npm test`, `npm run typecheck` and `npm run build:fast` are what CI runs on every pull request. Review captures, the
foundations sheet, the design lint and the rest are in [the full command list](AGENTS.md#commands).

## Make a theme or component

```sh
npm run new-theme -- elm "Elm"
npm run showcase -- --theme elm
```

A new theme lands in `themes/elm/`, in progress. It starts from Foundation's tokens and a plain version of each of
its components, so it builds and passes `npm test` from the first commit. Restyle its tokens and base stylesheet,
then redesign each component in the theme's own language. To add a component of its own to any theme:

```sh
npm run new-component -- elm hero.quiet
```

In Claude Code, `/new-theme` runs the whole sequence from a brief, and `/recursive-design-improvement` designs a
component, kit or whole theme round by round. The steps are in [Making a theme](AGENTS.md#making-a-theme).

## Publish a theme

A finished theme, with at least one site kit, moves from `IN_PROGRESS_THEMES` to `PUBLISHED_THEMES`. SiteOrigin then
signs its release and publishes it to the catalogue, where the Builder installs it; `/release` runs that from
`develop`. To build a published theme's release locally, signed with a test key no released Builder trusts, into
`dist/sopack/foundation/`:

```sh
npm run sopack -- --only foundation
```

See [Publishing a theme](AGENTS.md#publishing-a-theme). The Builder's installer carries no theme; its own repository
keeps Foundation and Foundation Alt for its tests, as [`themes/bundled.ts`](themes/bundled.ts) lists them.

## Documentation

| Read | For |
|---|---|
| [`AGENTS.md`](AGENTS.md) | How the repository works: the theme contract, every command, publishing |
| [`docs/SVELTE.md`](docs/SVELTE.md) | Writing a component |
| [`docs/CONTENT.md`](docs/CONTENT.md) | Writing layouts, patterns, site kits, style variations and sample pictures |
| [`docs/DESIGN.md`](docs/DESIGN.md) | The design language and review rubric |
| [`docs/THEMES.md`](docs/THEMES.md) | Every theme side by side |
| [`docs/PLAYBOOK.md`](docs/PLAYBOOK.md) | Porting or refining one component |

## Licence

Each theme sets its own licence in its `pack.ts`. A new theme is MIT-0 unless it is created with `--license`, and
Foundation is MIT-0, its sample pictures CC0-1.0 as its [media notice](themes/foundation/media/NOTICE.md) says. The
Builder submodule is Apache-2.0. The rest of the
repository, its tooling, tests and docs, has no licence file; `package.json` marks it `UNLICENSED`.
