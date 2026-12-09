Build-time helpers shared between themes and the repository's tooling: the theme contract (`core-contract.ts`) and
its checks (`portability.ts`), the design lint of DESIGN.md's mechanical rules (`design-lint.ts`, reading styles with
`css-source.ts`), the component folder loader (`components.ts`), review fixture lookup (`fixtures.ts`)
and the scaffolding behind `npm run new-theme` and `npm run new-component` (`scaffold.ts`).

Never Svelte components: each theme owns its components, and runtime helpers come from the Builder's generated
`../runtime/*`. Foundation and its fixture, which the Builder builds for its test releases, import these files
relatively (`../../shared/…`), since the Builder builds them with only its own path aliases. (`@shared/*` is the Builder's `src/shared`, not this folder.)
