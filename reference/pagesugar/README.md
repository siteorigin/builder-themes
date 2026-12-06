# PageSugar (reference)

PageSugar was an earlier catalogue of hand-written Svelte + Tailwind components with a strong design process. It is
legacy now: its craft lives on in this repository's `docs/DESIGN.md` and `docs/PLAYBOOK.md`, and its components are the reference for
ports. This folder keeps everything from it a theme author can learn from, as plain files, so the repository stands on
its own.

Copied from PageSugar at commit `03a367b6bcdc756bfcc6871129a8502577a2592c`, unchanged. The files still name their
paths in PageSugar's own layout (and link to its website's pages), so the table below maps them.

| Here | In PageSugar | What it is |
| --- | --- | --- |
| `catalogue/components/` | `catalogue/components/` | Every component: `<category>/<slug>/` with `component.json` (its manifest), `usage.md`, `source/` (the Svelte) and `preview/` (`Preview.svelte`, `fixtures.json`) |
| `catalogue/*.md` | `catalogue/*.md` | `DESIGN.md` (the design language and review rubric), `PLAYBOOK.md` (the build sequence), `AUTHORING.md` (the workflow for adding a component) |
| `catalogue/*.json`, `catalogue/schemas/` | the same | The taxonomy, the coverage plan and the schemas the manifests and fixtures follow |
| `thumbnails/<slug>.webp` | `src/lib/assets/thumbnails/` | Each component's reviewed thumbnail, at 1100 px; `manifest.json` is PageSugar's index of them |
| `preview-media/<slug>/` | `static/preview-media/` | The sample pictures the previews show |
| `docs/` | `content/docs/` | The manifest's fields (`component-contract.md`), Tailwind prerequisites, customisation, dependencies, accessibility and the licence status (`license.md`) |
| `prompts/` | `content/prompts/` | The adversarial design review and the accessibility, breakpoint and token passes |

Left behind: PageSugar's website, its deployment and service tooling, its tests, and its capture harness
(`scripts/design-capture/`), which needs PageSugar's own app to run. Once a port exists, this repository's
`npm run capture -- --component <componentId> --theme <theme> --states` captures it at 360, 768 and 1280 px, with hover and
keyboard focus on the first visible link or button; the other interactive states are checked in the Builder.

## Rules

- **Nothing here is built, shipped or tested.** No theme, script or test imports from `reference/`, and the build,
  `tsconfig.json` and `vitest.config.ts` never include it. `tests/reference.test.ts` holds that.
- **Read it, don't copy it.** A port carries over the decisions (structure, states, fixtures, polish) and rewrites the
  code to this repository's conventions (`docs/SVELTE.md`: scoped CSS on theme tokens, no Tailwind). `docs/PLAYBOOK.md`
  step 1 says how to read a component.
- **Nothing here goes into a theme as it is.** At this commit the manifests' MIT declarations were a proposed default
  awaiting approval, and the thumbnails and preview screenshots had no published terms (`docs/license.md`). No source
  file, thumbnail or preview picture is copied into a theme, least of all a bundled (MIT-0) one.
- **Leave it as it is.** It is a record of PageSugar at one commit; fixes go into the themes, not here.
