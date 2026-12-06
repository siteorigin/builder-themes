# Recursion: kits and whole themes, from the root

At `--kit` and `--theme` scope the subject is a tree: the theme (tokens, base CSS, fonts, contrast pairs) at the root,
then the kits and the showcase, their pages, and the components on those pages. A fault high in the tree shows up on
every page beneath it, so the run diagnoses the whole tree first and fixes from the root down.

```
theme (tokens.ts · base.css.ts · fonts.ts · contrast.ts)
├── kit: studio           ├── kit: business         ├── showcase          ├── foreign: Foundation's components
│   ├── page: home        │   └── …                 │   └── page: heroes  │   └── faq.list on <theme>
│   │   ├── hero.split    …
│   │   └── features.grid
│   └── page: process
│       └── content.steps
```

## The outer pass

An outer pass is one diagnosis of the parent, then fixes at every level it names, then a re-score of the parent.

1. **Diagnose top-down.** Capture every page (`references/matrix.md`), run the mechanical gates, and send one review
   with the **page brief**: score each page (`parts`: one row per page and look, such as `studio/home@harbour`) for
   rhythm, section transitions, tone alternation (no two neighbouring sections on the same tone unless a divider says
   so), cohesion, and copy honesty, and tag every finding with its layer and target:
   - `theme`, target the theme ID, file one of `tokens.ts`, `base.css.ts`, `fonts.ts`, `contrast.ts`;
   - `content`, target the kit, layout or pattern ID and page (`studio/process`), file under `kits/`, `layouts/`,
     `patterns/` or `variations/`;
   - `component`, target the component ID.

   Each finding carries its `predicted_delta` to the parent's score. Write the **score tree** into the ledger: the
   parent's score, each page's, and each component named in a finding with the deduction it costs.

2. **Fix the root first.** Verified `theme` findings come first because they lift every page. Before a theme-level
   change, checkpoint (`checkpoint.sh save <slug> theme-<pass>`). After it, recapture the showcase's Home and one
   kit's Home at 1280 and 360 and look at both yourself: the change must lift what it was meant to and break nothing
   else (a contrast pair, a component that read a token in a way you didn't expect). Run the portability test: a
   token renamed or removed breaks the contract for every theme. Keep the fix where it belongs (DESIGN.md
   "Theme-level and component-level rules"): the base stylesheet never reaches into one component's private classes,
   and a component never hard-codes a colour, face, size or tracking to dodge a token.

3. **Fix the content.** Verified `content` findings next: a page's section order, a tone that repeats, copy that is
   vague or invents proof. These are the kit's and the layouts' files, never a component's. A page layout can be
   shared (`grep -n "layout: '" themes/<theme>/kits/*.ts`): a fix that is right for every kit using it goes in the
   layout; one that is right only for this kit (copy that names its offer) goes in the kit, as that page's own
   sections (`kitPage({...}, (b) => [...])` in place of `layout:`), so another kit's page is not rewritten in this
   kit's voice. A component default that invents proof is fixed in the component's manifest, where every kit gets it.

4. **Descend into the weakest child.** Take the component with the biggest deduction in the score tree (or, when a
   page's deduction belongs to no single component, the page's biggest component finding). Run a **component-scope
   loop** on it, exactly as `/recursive-design-improvement <theme> --component <id>` would, with its own hosts, rounds
   and bar, in its own run folder and ledger (`.tmp/rdi/<theme>-component-<id>/`, so it resumes like any component
   run), with a line in the parent's ledger pointing to it. It makes no commit of its own: its changes stay in the
   tree and land in the parent's one commit. Its fixtures come first (SKILL.md Step 0.9).
   Then the next weakest, up to **8 children** a pass.

5. **Re-score the parent.** Recapture every page and run the page review again: the second round of the parent. Its
   score, set beside the first, is the evidence that the descents lifted the whole.

## Bounds

- At most **2 outer passes**. The second pass runs only when the parent is still under the bar and the first pass's
  re-score named something worth at least 0.3 that is not already in a child left under the bar.
- At most **8 descents a pass**, weakest first. Each child has the component budget (3 rounds plus the final re-score).
- A child that cannot reach the bar within its budget is recorded with its score, what holds it there, and what it would
  take; the run moves on and leaves it for a person. It never blocks the parent.
- A finding whose fix belongs to another theme (a foreign component that fails on this theme's site because of its own
  structure) is recorded against that theme, not fixed here, unless the run's subject is that theme.

## The score tree in the ledger

The format, with made-up numbers:

```
theme foundation                       6.8 → 7.9   pass 2 of 2
├── kit studio (default)               6.9 → 8.1
│   ├── home                           7.2 → 8.3
│   ├── process                        6.1 → 7.8   ← content.steps targets (gate), tone repeat
│   …
├── kit studio @harbour                6.6 → 7.9
└── children
    ├── content.steps   native 6.0 → 8.2 · on foundation-alt 6.0 → 8.1   at bar   r3
    └── hero.split      native 7.1 → 7.6 · on foundation-alt 6.9 → 7.6   under bar: budget spent; the photo's
                                                                         crop at 768 needs a focal-point property
```

Every node carries its native and foreign-host scores, its status (`at bar`, `under bar: {reason}`, `not reached`),
and its rounds.
