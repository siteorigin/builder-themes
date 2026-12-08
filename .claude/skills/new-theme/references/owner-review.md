# Owner review: turning the author's notes into rules

At every gate the author looks at real output and says what they see, in their own words, in any order: "where does
the gap under the menu come from?", "nobody sets a hero headline that wide over a standfirst that narrow", "that
eyebrow is tiny". These notes are the most valuable input a theme gets. The reviewer's score does not replace them: a
theme the reviewer scores 8.5 can still fail the author's eye, and when it does, the system was missing a rule.

So a note is never fixed only where it was seen. Each one is a symptom of a rule the theme lacks or breaks. The run
finds the rule, settles its value by reference synthesis when no rule exists, writes it where the system enforces it,
and applies it everywhere it reaches. The author writes notes and judges results. They never have to say which token
or component is at fault, and they never sort their own notes.

## Where the notes go

`themes/<id>/REVIEW.md`, committed with the theme (the template is `review-template.md`). It holds two things:

- **Rules**: the theme's usage rules, each with an ID (`R1`, `R2`…). The first ones are written at Gate A2 (the usage
  map, `foundations.md`); every round of notes can add or change them. The design loop pastes this section into every
  reviewer brief.
- **Rounds**: one section per round of notes, dated, naming the gate and the commit the author looked at, with the
  notes first and the findings below them as the run's reading. REVIEW.md is committed and public, so the notes are
  written up, not pasted: each observation the author made, in their terms and with their examples, in plain,
  neutral sentences. No profanity, no asides about people or tools, nothing private, and nothing added, softened or
  dropped. A note the run disagrees with is still recorded. The author's own words, as given in the conversation or
  on the pull request, go to `.tmp/new-theme/<id>/notes-<round>.md` and are never committed.

## Which gate takes which note

Notes arrive wherever the author sees the problem. Each finding is routed by what it would change, not by where it
was said:

| The finding would change | It belongs to | Examples |
|---|---|---|
| Whether an element exists, what it is for, which pattern carries it | **A1**, the brief | an eyebrow over the hero, an action in a centered masthead, stockists set as a quote, a margin note |
| A value, or which value a relation uses | **A2**, the foundations and the usage map | a heading and its standfirst, the measure of prose, the smallest size of a role, the gap between sections |
| How one section or page is composed with approved values | **B**, the theme | the footer's spacing, the gap under the nav, an archive list's width, an aside stranded from its text |

A finding that changes something an earlier gate approved reopens that gate: the change and its reason go in front of
the author at the next gate, beside what they approved (SKILL.md, "An approval covers what it showed"). A note given
at Gate B about a value is still an A2 question, and the usage map is corrected, not the one page.

## Step 1: split the notes into observations

A note often holds several observations ("the hero is wide, the standfirst narrow, and the eyebrow is tiny"). Split
them, and give each an ID (`1.3`: round 1, observation 3) with the page, variant and width it was seen at. Repeats of
one observation on other pages are kept as extra places, not new observations.

## Step 2: trace each observation to its source

Open the page it names and measure it before forming a view:

```bash
npm run showcase -- --theme <id> --starter <kit> --watch --port 5173   # a kit, live
node scripts/measure.mjs http://localhost:5173/<page>/ --width 1280      # and 768, 360
```

`measure.mjs` prints every vertical gap with the margins, paddings and gaps that make it, every font size in use, and
every width a text block is held to, each named by the token it matches or marked `off-token`. A value that matches a
token by number is a lead, not proof: open the declaration that wins (the component's style, the base stylesheet, the
layout) and name it. Write the finding as the measured fact and its source: "nav to hairline is 20 px:
`.so-header__brand` padding-end `space.md` + `.so-header__list` padding-start `space.2xs`; neither is a rhythm tier".

Line length is measured in characters on real copy, not only in pixels: the same 464 px is a good measure for body
text and a cramped one for a list of titles.

An observation about purpose or structure rather than a number ("a list set as a quote", "why is there an eyebrow at
all") is traced to the component, property and content that produce it.

## Step 3: group by cause into questions

Observations repeat across pages because they share a cause. Group them by the question they raise, not by page:

| Question | Typical notes | What answers it |
|---|---|---|
| **Rhythm**: which tier does each relation use? | "where does that gap come from", "cramped", "the footer spacing is wrong" | the spacing tiers (DESIGN.md §3.3) and the usage map's row for that relation |
| **Measure**: which width does each role get? | "fat, skinny, fat, skinny", "why 464", "headline wide, standfirst narrow" | the container and reading widths, and a pairing rule (a heading and its standfirst, a section's opening and its content) |
| **Type**: the smallest size of each role, and the step between neighbors | "too small", "12 px next to 84 px" | the text tokens, and which role uses which |
| **Purpose**: does it earn its place, and is it the right element? | "why is there an eyebrow", "a list forced into a quote", "what is that doing on the right" | the brief's description of the element, the component's markup, defaults or variant |
| **Structure**: is this how the pattern is normally built? | "who puts a button in a centered masthead" | the component's composition, settled by reference synthesis |
| **Borders and alignment** | "rules everywhere", "doesn't line up with the body" | DESIGN.md House taste on rules and alignment, and the shared edges |

Then decide the layer that owns the cause (DESIGN.md "Theme-level and component-level rules"): a token, the base
stylesheet, a layout, one component, a kit, or the copy. A question that already has a rule (the theme breaks it) goes
to step 5. A question with no rule goes to step 4.

## Step 4: reference synthesis

A value nobody has settled is settled by measuring how comparable, well-made sites do it, never by opinion. For each
open question:

1. Gather at least five live pages of the same kind as the one in question: an editorial front page against front
   pages, article prose against article prose, a subscription masthead against mastheads. Use whatever reference
   collections and searches the run has.
2. Measure each with the same tool and widths (`node scripts/measure.mjs <url> --width 1280`, then 390), after its
   fonts load. Note the copy length and the face, since both move a measure.
3. Synthesize a range and read the outliers before trusting it.
4. Record the synthesis in REVIEW.md as the range, the number and kind of pages, and the widths: "synthesized from 6
   editorial front pages at 1280: standfirst 560 to 680 px, 55 to 75 characters". The pages themselves, their URLs and
   where they were found stay in the run's working notes in `.tmp/`, never in a commit, a pull request or the repo.

The range is evidence for a decision, not the decision. The theme's value sits inside it unless the brief's character
needs it outside, and then REVIEW.md says why.

## Step 5: write the rule where the system enforces it

One rule per question, with an ID, in every place that applies:

1. **The value** in the theme's `tokens.ts` when a token carries it (a size, a width, a space step).
2. **The rule** in REVIEW.md's Rules when it holds for this theme, or in `docs/DESIGN.md` (§2 House taste, §3
   foundations) when the author confirms it holds for every theme. Rules are ranges by role ("a standfirst is 45 to 75
   characters and at least half its heading's measure"), not one theme's exact number.
3. **The check**: how a break is caught without the author. Name the measurement (`measure.mjs` gaps, type, widths) and
   the page and width it runs on; when the design lint or the capture gate can answer it, add it there.
4. **The reviewer**: the design loop pastes REVIEW.md's Rules into every brief, so a break of a rule is a finding with
   its ID, priced, and cannot be outscored.

## Step 6: apply it everywhere it reaches

Fix the cause at the layer it belongs to. A token moves every component at once; a component rule goes to every
component it names, not only the one the author saw; a usage rule is checked on every page of every kit and the
showcase. Measure again at 1280, 768 and 360, and record before and after in the round's findings. Run the design loop
on what changed so the reviewer scores it with the new rules in its brief.

## Step 7: back to the gate

Show the author the round's findings table (observation, measurement and source, question, rule, change, before and
after) beside the live previews. Their next notes open the next round. A note the run disagrees with is argued in the
table with its measurement and synthesis, and the author decides.

## Keeping the rules honest

- One note does not make a house rule. A rule moves into DESIGN.md only when the author says it holds for every theme.
- Prefer a range per role to a single number, and a hard check only for what is stable and repeatable.
- Purpose, optical balance and whether an aside feels attached to its text stay with the author. Measurement proves
  the agreed geometry; it does not decide whether the theme works.
