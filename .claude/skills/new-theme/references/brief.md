# The brief: `themes/<id>/BRIEF.md`

Copy the outline below into the theme's folder and fill every section. Write it for two readers: the designer
(Claude Code) choosing a structure, and the reviewer (Codex) deciding whether a capture keeps it. Every line should be
specific enough to be wrong: "warm" is not a material, "unbleached paper ground, ink-brown text, no pure white
anywhere" is.

The families are the prefixes in `themes/foundation/components/order.json` (`shell`, `hero`, `intro`, `logos`,
`features`, `content`, `tabs`, `stats`, `testimonials`, `team`, `pricing`, `data`, `faq`, `blog`, `media`, `cta`,
`contact`, `site`, `shop`, `layout`, `block`). Every one gets a move, even the small ones.

```markdown
# <Name>

<One paragraph: what the theme is, for whom, and the feeling a visitor leaves with.>

Licence: <SPDX> (MIT-0 unless the author chose another open one).

## Audience

- The sites: <the kinds of business or person, three to five, concrete: "a physiotherapy clinic", not "health">.
- Their visitors, and what those visitors come to do.
- What the owner types in: <the copy and pictures they will really have>.

## Mood

<Three to five words, then a paragraph. Where it sits on DESIGN.md §2's axes (restrained to expressive, flat to
layered), and which of §2's moods it takes: Precision, Editorial, Soft, Material.>

Admired: <sites, objects, print, places>. Avoided: <the look it must not drift into>.

## Materials

- **Faces:** display and body, from the fonts the Builder ships (`builder/src/catalogue/builtin-fonts.ts`), and why.
  Weights, tracking, and where each face is used.
- **Colour:** ground, ink, brand, accent, dark ground; how much colour a page carries.
- **Surfaces:** how a boundary is made (space, hairline, tint, shadow), the one elevated surface, the card model.
- **Shape:** radii, the button's shape, how pictures are cropped and framed.
- **Motion:** the entrance and pace (`defaults.motion`), hover and press.
- **Imagery:** what pictures the sites will show, their ratio and treatment (no sample pictures ship for now).
- **Voice:** how the defaults talk; one example headline and one example button label.

## Moves by family

One line each: the family's structural move in this theme, named in a sentence (DESIGN.md §4, "The strong move"), and
how it differs from the same family's move in every theme in `docs/THEMES.md`.

- `shell`: …
- `hero`: …
- …

## Its own components

New component IDs this theme adds beyond Foundation's, each with the job it does, why no existing ID can do it
(PLAYBOOK step 2), and the existing components closest to it (any theme's), which its distinctness review compares
it with. None is a fine answer.

## Kits

Each kit: its ID, the site it is (a business in a sentence, fictional), its pages, any collections, and the layouts
it needs. Two or three kits that show the theme's range.

## How it differs

One paragraph per theme in `docs/THEMES.md`: what a person seeing both side by side would notice first. Then the
overlap check's verdict (`references/codex.md`, "Overlap") and what was changed because of it.

## Progress

Bar: 8

| Step | Status | Date | Commit |
| --- | --- | --- | --- |
| Gate A1: brief | pending | | |
| Scaffold | pending | | |
| Gate A2: foundations | pending | | |
| Content | pending | | |
| Gate B: showcase and kits | pending | | |
| Handover | pending | | |

| Family | Status | Score | Rounds | Send-backs | Distinctness | Commit | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shell | pending | | | | | | |
| … | | | | | | | |

### Theme review

The score tree from `/recursive-design-improvement <id> --theme`: the theme, each kit and page, each child it
descended into, with scores and what is under the bar.
```

Statuses: `pending`, `designing`, `at bar <score>`, `under bar <score>: <reason>`, `sent back` (with the theme and
component it restyled), `kept by the author`, and for gates `approved` or `reopened` (what changed since). Distinctness
is `distinct`, `restyle of <theme>` or `unjudged`. The commit is the one the score and verdict were recorded against.
Update the tables as the run goes and commit them with the work they describe.
