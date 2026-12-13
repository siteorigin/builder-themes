# Optional independent checks

Use these focused, read-only checks for overlap, foundations and distinctness when an independent review
is available and within scope. For the scored visual workflow use [theme-design](../../theme-design/SKILL.md)
with the installed global design review. Keep the two sets of evidence separate. When the CLI is unavailable,
carry out the same comparisons locally and mark the independent verdict unjudged.

The wrapper uses the configured Codex CLI model. Give each call a new output path under the local ledger.

```sh
o=".tmp/new-theme/<id>/codex/<slug>.out"
bash .agents/skills/new-theme/scripts/codex.sh "$o" --schema .agents/skills/new-theme/references/<schema>.json \
  [--image <png>]... < .tmp/new-theme/<id>/codex/<slug>.prompt.md
```

- Write the prompt to a file first (beside the answer), then launch the wrapper in the background and wait for
  `<slug>.out.exit`, checking every few minutes. Do other work in the meantime.
- Codex is stateless: every prompt is self-contained. Name files by path for it to read (it runs read-only in this
  repository) and summarise the approved context. Omit private notes. Tell it that it is read-only and must not write.
- At most 30 images a call. Say in the prompt what each image is, by its order and path.
- The answer is JSON in `<slug>.out`. An empty file or a non-zero `.exit` is a failed call: read `<slug>.log`, retry
  once, then go on without it and record the gap in the run ledger.
- **Verify before you act.** Check each finding against the files and the pixels. A finding that does not hold is
  declined, with the reason, in the ledger; it is never silently dropped. The author's words outrank Codex
  (DESIGN.md §2, House taste).

## Overlap (stage 1)

Schema: `overlap.schema.json`. No images.

> You are reviewing the brief for a new SiteOrigin Builder theme before any of it is designed. You are in a read-only
> sandbox: read files, but do not write any. Read `docs/THEMES.md` (every existing theme: audience, mood, fonts,
> colour, surface model, motion and the structural move in each component family), `docs/DESIGN.md` §2 and §4, and the
> brief at `themes/<id>/BRIEF.md`.
>
> Flag every place the brief overlaps an existing theme closely enough that a person seeing the two side by side would
> take them for one theme, or one theme recoloured: the audience, the mood, the faces, the colour model, the surface
> model, the motion, the kits, and each family's move. A shared convention is not an overlap (every theme has a header
> with navigation; DESIGN.md §2 asks for familiar structures): the overlap is in the move that makes it the theme's
> own. Rate each overlap high, medium or low, quote the words that coincide, and give a concrete change to the brief
> that keeps its audience and mood. The verdict is `revise` when any overlap is high.

## Foundations (stage 3)

Schema: `foundations.schema.json`. Images: this theme's `sheet--1280.png`, `sheet--360.png` and its four
`focus--<tone>.png`, then Foundation's `sheet--1280.png` (and each other theme's), in that order.

> You are reviewing the foundations of a new SiteOrigin Builder theme: its tokens, base stylesheet, fonts, contrast
> pairs and motion, before any component is designed on them. You are in a read-only sandbox: read files, but do not
> write any. Read `themes/<id>/BRIEF.md` (Materials is the commitment), `docs/DESIGN.md` §3 (the standard) and §7 (the
> score bands), and the theme's `tokens.ts`, `base.css.ts`, `fonts.ts`, `contrast.ts`, `pack.ts` and `content.ts`.
>
> Images: <list each by number, path and what it shows>.
>
> Score how well the foundations carry the brief's materials, out of 10, on §7's bands. List what to change, each
> finding with the file it belongs in, the image that shows it, and the change with token IDs and values. A contrast,
> contract or legibility failure is a `gate`. Compare with the other themes' sheets: if these foundations read as one
> of them recoloured (the same faces and weights, ground, boundaries, button shape and rhythm of space), name it in
> `restyleOf`.

## Distinctness (stage 4)

Schema: `distinct.schema.json`. Images, for each component in the family: this theme's `default--1280.png` and
`default--360.png` from `.tmp/captures/<id>/<componentId>/`, captured from the current candidate, then the
same component ID's `default--1280.png` from every other theme that has it (`npm run capture -- --component
<componentId> --theme <other>`; not `foundation-alt`, the development fixture). For a component of the theme's own,
the components its brief names as closest. Split a large family (`block`, `shop`) into calls of at most 30 images.

> You are judging whether a new SiteOrigin Builder theme's components are its own designs or another theme's
> components with different materials. You are in a read-only sandbox: read files, but do not write any. Read
> `themes/<id>/BRIEF.md` (its move for the `<prefix>` family), `docs/THEMES.md`, and `docs/DESIGN.md` §4 and §5.
>
> Images: <list each by number, path, theme and component ID>.
>
> For each component of this theme, compare its structure with the same component ID in every other theme (for a
> component of this theme's own, with the components its brief names as closest, under "Its own components"):
> hierarchy, grouping, proportions, where the eye lands, and how it reflows at 360 px. Different colours, faces,
> radii or shadows on the same structure is a `restyle`. A shared convention (a header with navigation, a form with
> labels above) is not; what must differ is the move that makes it the theme's own. For a restyle, give a structural
> change, from the brief's move for the family, that would make it this theme's own.
