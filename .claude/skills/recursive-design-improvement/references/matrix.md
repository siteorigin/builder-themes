# The mixing matrix, distinctness and the attachment set

A site can place a component from any installed theme, and that component then draws with the **host** site's tokens,
base styles and fonts. So a component is only as good as it looks on its weakest host (DESIGN.md §7 calibration
rule 6), and a theme is only as good as the foreign components it hosts.

## Hosts

| Scope | Captured | Command |
|---|---|---|
| component, family | the component on its own theme (`native`) | `capture-matrix.sh component <theme> <id> <round>/<id>` |
| | the component on Foundation's site, when the theme is not Foundation | `--hosts foundation` |
| | the component on every other shipped theme's site (`THEMES` without `devOnly`) | `--hosts a,b,…` |
| | while Foundation is the only shipped theme and the subject is Foundation's: on `foundation-alt`, the development fixture, so the matrix still has a second host | `--hosts foundation-alt` |
| kit | every page with the header and footer, in the look the kit ships in and in one other: a style variation (the one furthest from the default: a dark one, or the one with another display face), or `none`, the theme's own look, when the kit ships in a variation. `measurements.json` records each folder's look as `variation` | `capture-matrix.sh kit <theme> <kit> <round> --variations <v>` |
| theme | the showcase (every component of the theme, with the shell) | `capture-matrix.sh showcase <theme> <round>` |
| | each kit, as above | |
| | Foundation's components on the theme's site (`foreign`), which proves its tokens and base CSS host what is not its own; skipped when the theme is Foundation | `capture-matrix.sh foreign <theme> <round>` |

Deduplicate: a host that is the subject's own theme is `native`. List the hosts in the ledger header once, at
preflight, and keep them for the whole run.

The score of a component is the **lowest** host score, and the review says which host set it and whether the fix is the
component's (its structure leans on one theme's look) or the theme's (the host's tokens or base CSS can't carry a
contract-conforming component). The review's `parts` carries one row per host (`host:<theme>`) for exactly this.

## Distinctness

Every theme rebuilds the same component IDs, so the biggest risk is a theme that is Foundation restyled. When the
subject's theme is not Foundation (and not a theme that adopts Foundation's components, like `foundation-alt`), attach
the same component ID's default capture at 1280 px from Foundation, and from every other shipped theme that has it,
labelled `reference:<theme>`, and tell the reviewer:

> A structure that reproduces another theme's component with different materials (the same grid, the same order, the
> same proportions, other colours and faces) caps dimension 2, Composition, at 6. Score the subject's own move.

Name the family's move from `themes/<theme>/BRIEF.md` in the brief when the file exists. When it does not (Foundation
has none), derive the move from the component's source and manifest and DESIGN.md §4's family notes, write it into the
brief as one sentence, and record in the ledger that it was derived, not given.

Record `distinctness: applied | not applicable ({why})` in the ledger header.

## The attachment set

At most **30 images** per Codex call; past that the call fails outright. A contact sheet counts as one image and holds
at most **12 tiles** (`sheet.sh`), which is the most that stay legible. You choose the set at round 1 and keep it for
every round, so scores compare like with like; add an image only when a finding needs it, and say so in the round log.

Spend in this order:

1. **The native look at the widths that carry the design.** For a component: `default` at 1280, 768 and 360 as three
   single images (the reviewer must see full-size type); the variant options at 1280 tiled into one sheet; the fixtures
   at 1280 into one or two sheets; the stress fixtures (long copy, RTL, CJK, one item, the maximum) at 360 into one sheet.
2. **Every foreign host**: `default` at 1280 and 360 per host, as single images or one sheet per host when there are
   several.
3. **States** (`--states`): hover and focus at 1280 of the first case that has a link, a button or a `summary` in it
   (often a filled fixture, since a component's defaults leave its actions empty), tiled into one sheet. A subject with
   no such target has no state shots: record `states: none to show` rather than asking for files that do not exist.
4. **References** for distinctness (above).

For a **family**, each component gets its row of a sheet (default 1280, default 360, its strongest fixture, its host
captures), 3 to 5 components a sheet, so a family of twelve is one call.

For a **kit**, each page at 1280 cut by `slice.mjs` into parts of 1800 px (overlapping by 120, so a section on a cut
is whole in one of them), each a single image the reviewer reads at full size; each page at 360 cut the same way and
tiled 6 parts to a sheet at their own width (`sheet.mjs --width 360 --max-height 1800`, so no part is scaled up or
cut); Home in the variation as parts; and every page in the variation tiled into one overview sheet.
A five-page kit is about twenty images.

For a **theme**, the showcase's Home and every other page at 1280 in sheets of 3, each kit's Home at 1280 and 360, the
foreign captures' `default--1280` tiled 12 to a sheet, and the Insert thumbnails from
`dist/packs/<theme>/previews/` (`dist/packs-dev/` for a development theme; `npm run build -- --only <theme>`) tiled 12 to a sheet, worst first once known.

Write the set into the ledger: each image's path, its label (the name the reviewer cites), and why it made the cut, and
one line for what was left out. Then write the commands that build it into `<run>/attach.sh <round>`, printing the
paths in attachment order, so every round rebuilds the same set from its own captures and the prompt's image list
stays true.

## Labels

Every image is named in the prompt by a label the findings cite: `native/default--1280`, `on-foundation/default--360`,
`sheet:fixtures-1280` (and that sheet's tiles by their file names), `studio/home--1280@harbour`,
`reference:foundation/default--1280`. A finding whose `screenshot` names no attached label is checked against the source
before anything else.
