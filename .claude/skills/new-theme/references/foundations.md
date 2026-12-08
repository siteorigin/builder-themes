# Stage 3: the foundations

The foundations are everything a theme decides before a component is designed on it. They are [Theme] rules in
DESIGN.md's sense: a component cannot fix them and must not try. Get them right here and every family starts on a
good ground; get them wrong and every family's review spends its rounds on them.

The scaffold copied Foundation's files as a start. Replace their values from the brief's materials; keep their shape.

## What each file decides

| File | Decides | Keep |
| --- | --- | --- |
| `tokens.ts` | colours, the two faces, the ten text styles, the space scale, containers, radii, borders, shadows | every core token (`CORE_TOKEN_IDS`: the Builder's 49 and the site grid's two), with the same IDs, groups and meaning; a theme may add tokens, and a component reads an added one only with a fallback |
| `fonts.ts` | the faces the theme ships and offers in Site styles | fonts the Builder ships (`builtinFont`); a font token's stack written exactly as that font's `stack` |
| `base.css.ts` | buttons, links, rich text, focus, section hooks, form and header hooks, the runtime's dialogs and viewer, print | every core class styled (`CORE_CLASSES`); the tone rules (`--tone-inverse`, `--tone-brand` set `--so-surface-ink` and its pair); no rule reaching into one component's classes |
| `contrast.ts` | every colour pair the stylesheet and components set against each other | a pair for each: text and muted text on each ground, links, every button state, focus on each ground, errors; DESIGN.md §3.2 minimums |
| `pack.ts` | the theme's description and its AI guidance | guidance in the theme's own terms: its rhythm of tones, what opens a page, what to avoid |
| `content.ts` | `defaults.motion`: the entrance (`fade`, `lift`, `scale-subtle`) and its speed | none, if the theme is still |

DESIGN.md §3 is the standard for each: §3.1 type (a real scale, weight contrast, tracking that tightens with size),
§3.2 colour (two text tones, brand colour only for its jobs), §3.3 spacing, §3.4 shape (nested radii), §3.5 surfaces
(hairlines first, one elevation), §3.6 motion, §3.8 controls (focus that fits the shape, a pressed state).

## Distinct from the other themes

The foundations are where a theme first risks being another theme in other colours. Change the things a visitor sees
before they read a word: the faces and their weights, the ground and ink, how a boundary is drawn, the button's
shape, the rhythm of space. Foundation's sheet goes to the reviewer beside this theme's for exactly that reason.

## The sheet

```sh
npm run foundations -- --theme <id>
```

Writes `.tmp/foundations/<id>/`:

- `sheet--1280.png`, `sheet--360.png`: every colour token, the contrast pairs measured (failures marked), every text
  style as a specimen in its own face, the space, radius, border, shadow and container scales, then the core actions
  (four buttons, links, a checked list, a light card) on each ground a section paints: the page, the soft ground, the
  dark one and the brand one.
- `focus--<tone>.png`: each ground with its primary action focused, to judge the focus ring.
- `contrast.json`: every pair with its ratio. `sheet.html` is the page itself.

Before Gate A2: no failing pair, no horizontal overflow at 360 px, no missing core token (the sheet names any), and
`tests/portability.test.ts` green. Hover and pressed states are judged in the component captures (`npm run capture --
--states`). So are form fields: the base stylesheet gives forms only their colour and print hooks, and a field's look,
focus and error states are drawn by the components that have fields (`contact.form`, `block.signup`). A capture shows
a field at rest, so in stage 4 also open those sections in the showcase, tab into a field and send the form empty,
and look at the focus ring and the error messages.
