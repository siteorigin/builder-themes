# Theme evidence for the global design review

Use these notes when filling the installed `design-review` skill's brief template. Its owner controls the
rounds, review team, budget, score and delivery. Here we supply the product knowledge a general UI review
would miss. For a local critique use the same questions with the evidence you have.

## Step 0. Identify the surface and its owners

Record the revision, source theme, host, component and fixture or kit and route, shipping look, selected
variation, sample media, data state, shell, viewport and input. Identify the surface a person can actually
open. A placement in a kit, the default in Insert and an entry generated from a collection can share a
component and still be three different experiences.

Read the user's goal, relevant issue requirements, `BRIEF.md`, settled `REVIEW.md` decisions and the
theme's [ledger entry](../../../../docs/THEMES.md). If an older theme has no decision record, derive
the claim from the shipped files and label it inferred. Note the strongest existing result, including
the *other* page or state most likely to regress. List the people and tasks separately.

- The **visitor** must understand enough to choose and follow a route, including when arriving deep.
- The **site owner** must understand and change the thing they see. A beautiful opening that takes a
  designer to maintain is a weak template. Where pictures tell one story, ask what happens with the
  owner's own unrelated photos ([worked example](../../../../docs/IMAGES.md#when-the-pictures-tell-one-story)).
- The **host site** supplies typography, spacing, grid and base hooks even when the component arrives
  from a different theme. Changing a host can change the weakest case.

## Steps 1 and 2. Fill the standard brief

Use one stable brief. Fill the global workflow's standards section from its own research step. Distinguish
requirements, conventions, house rules and taste. Existing themes are evidence and counterexamples.
They set neither the score ceiling nor a licence to copy their composition.

| Brief field | What the reviewer needs |
| --- | --- |
| Surface | The business, the task, the first decision, the URL or path to it and what the next screen should do |
| Ranked questions | First the reason to stay, then the evidence for a choice, then the consequence of acting. Include issue requirements and owner constraints as acceptance checks |
| How driven | Touch, pointer, keyboard, direct entry, enlarged text. For authoring, identify the actual edit, control, default and reset. Name print, RTL or motion states that matter |
| House constraints | Paste the relevant [DESIGN](../../../../docs/DESIGN.md) rules with reasons, the theme's strong move, usage map and decisions by ID. Include contracts, content honesty and art direction |
| Standards and prior rulings | Keep the global standards block in its prescribed position. Preserve settled decisions and note conflicts. Do not promote a local exception to house taste |
| Files | Exact paths for the placement, manifest, source, fixtures, base/tokens, query or layout, media registry, guidance and dependent surfaces. State which file owns the choice |
| Rubric | Use §7's eight dimensions, calibration and hard gates for this surface. Define an excellent result in visible terms. Ask for the limiting case and what must survive |

The local standard can be extracted with `bash .agents/skills/theme-design/scripts/design-standard.sh`.
It prints five sections and the current document hash. Add the relevant §3 and §4 material, the brief
and the decisions. Keep the original as the authority.

## Worked brief for an existing kit

**Surface.** Purlin's Harbour Plumbing, Home to the leaking taps service. A visitor on a phone needs the
right repair or a call. An owner needs to change a service without breaking the branching pipe or links.
Preview with `npm run showcase -- --theme purlin --starter harbour-plumbing`, then open “Leaks and taps”.

**Rank the questions.**

1. Can I see what is repaired, where and how to call, before scrolling past a decorative picture?
2. Can I recognise my problem and tell which note and action belong to it?
3. Does the whole visual target land on the intended service and leave a clear boundary to the next one?
4. On arrival can I confirm the service, see how a visit works and ask about the work?

**Drive it.** At 360 touch the name, the space beneath it, the far edge and the gap to the next row. At
768 inspect the turn in the pipe. At 1280 use Tab and Enter and inspect the focus shape. Test a long name,
one fewer item, reversed direction and a different host. Visit the destination directly and return.

**Protect.** Keep the graphic connected to the service choices, the call before the photograph on the
phone and the readable destination names without the drawing. A coloured pipe alone cannot identify a
link. Preserve the owner's ability to change the name and destination together.

**Trace.** Inspect [the kit](../../../../themes/purlin/kits/harbour-plumbing.ts),
[service data](../../../../themes/purlin/kits/services.ts), [the contract, fixtures and rendering](../../../../themes/purlin/components/hero.split/),
[base CSS](../../../../themes/purlin/base.css.ts) and the linked [field test](../../../../docs/research/services.md#purlin).
The capture measured a 140 × 24 label. The linked example tests the extended target. Reproduce the hit
area at the current revision before prescribing padding. A static screenshot cannot prove the click.

**Apply the rubric.** Follow the eye from the call to a service, trace the branch with and without its
words, compare the label with the note, test spacing against hit area, read the ink on every ground,
operate the controls, inspect the reflow and reconcile the service name with the landing page.
An urgent visitor who opens the wrong service is a more consequential finding than a slightly uneven bend.

## How to turn a finding into a change

Write one observation per row. Keep observations separate from suspected causes. A useful row includes
the case, visible cost, source, smallest correction, preserved behaviour and result of the same test again.

| Evidence | Competing explanations | Test before deciding |
| --- | --- | --- |
| Pressroom's workshop fee appears to belong to the next date | The gap is too small, a grid reorders cells, or the query pairs the wrong records | Inspect the DOM and record IDs, widen the text and remove a row |
| A title disappears in one variation | The image owns the ground, a part override wins, or the host pair is missing | Remove the picture, reset the part, compare a foreign section on the same ground |
| Every page has a long pause below the menu | The header, section root and first child each contribute space | Measure each boundary in the browser before editing a shared token |
| One kit feels like another theme | Identical lead, proportions and sequence beneath different type | Compare unbranded silhouettes and phone order. Change the decision reached first |

Consult [the capture plan](captures.md). Ask for a specific case, effect on a person and file for every
finding. Judge the weakest relevant rendering. Accessibility, broken links, false claims and a broken
contract remain blockers at any score. Follow the global workflow's scoring rules during a global run.
Keep a local family target and a global score distinct. Record the revision actually **scored** and the
revision **verified**. An unscored final recapture can demonstrate a fix without earning a new number.
