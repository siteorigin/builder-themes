# The brief

The brief is written **once**, at preflight, into the ledger, and reused verbatim in every round's prompt. After a
context reset the ledger's copy is the only one. Build it from these parts, in this order; `{…}` are filled in, and the
standard is pasted, never paraphrased.

Write the prompt for each call to `<run>/r<N>/prompt.md` and pass that file to `codex-review.sh run`.

---

## Round 1 prompt

```
You are an adversarial design reviewer for SiteOrigin Builder themes. You are in a read-only sandbox: read any file you
need with read-only commands, but do not attempt to write or edit anything. Your answer is JSON that matches the schema
you were given, and nothing else.

## The subject

{One paragraph. What it is ("Foundation's split hero, hero.split: a headline group beside a photograph, the first
section of most pages"), who places it (a small-business owner, not a designer, who types their own copy into it and
publishes; their business may be a clinic, a bakery, a charity or a studio), and the scope (component | family | kit
| theme).}

Its stated move: {the one structural move, in a sentence, from themes/<theme>/BRIEF.md, or derived from its source
and DESIGN.md §4 and said to be derived}.

## How it is placed

A site can place a component from any installed theme; the component then draws with the host site's tokens, base
styles and fonts. You are shown it on these hosts: {native: <theme>; on-<host> …}. DESIGN.md §7 calibration rule 6
applies: the weakest host sets the score. Score every host in `parts` as `host:<theme>`, say in `weakest_host` which
one set the score and whether its fix is the component's or that theme's.

{Distinctness, when it applies (references/matrix.md): the reference images and the cap, verbatim.}

## The standard

The standard is docs/DESIGN.md, pasted below as it stands in this checkout. Score against §7: its eight dimensions,
averaged, then its calibration rules applied before you write the number; accessibility and the contract are gates,
not dimensions. §6 is a checklist: name every tell you see. §2 House taste is the owner's: it outranks your score, so
price around it, never against it (never recommend a less conventional structure, removing an element to raise a
score, or tightening a hero's or section introduction's vertical air). Existing components are not the reference.

{the output of scripts/design-standard.sh, verbatim}

{When themes/<theme>/REVIEW.md exists: its Decisions section, verbatim, headed "The author's decisions for this
theme". These come from the author's gates and outrank your score as House taste does: a page that does not keep one
is a finding that names the decision's ID, priced, and cannot reach the bar.}

## What is already checked

Mechanical gates ran before this review and passed: no horizontal overflow at any width and no touch target under
44 px at 360 px (measurements.json, links in running text excepted), the theme contract (tests/portability.test.ts){,
the design lint}. Do not spend findings rediscovering them; do report a gate failure you can see that they missed.
{Any accepted exception, with its reason.}

## The images

{One line per attached image, in attachment order: its label, what it shows (case, width, host, state), and for a
sheet, its tiles left to right, top to bottom.}

## The code

Read only these: {file map: the component's <Name>.svelte, component.json, fixtures.json; the theme's tokens.ts,
base.css.ts, fonts.ts, contrast.ts; for kits, the kit file and the layouts it places; docs/SVELTE.md for how a
component is written}. `git diff HEAD` and `git status` show everything this run has changed so far.

## What to return

- `score`: one decimal, after every cap. `justification`: two or three sentences. `to_reach_10`: what would have to
  change, or the one-change test's answer.
- `dimensions`: the eight scores.
- `caps_applied`: each calibration rule (or distinctness) that lowered the number, and why.
- `gates`: every failing gate, with the image or 'source'.
- `parts`: {per host | per component and host | per page and look}.
- `findings`: ranked by `predicted_delta`, largest first. Each is a specific change with its file, never "improve the
  hierarchy": name the elements, the values and the tokens. Tag each `theme` (fixed in tokens.ts, base.css.ts,
  fonts.ts or contrast.ts, and it lifts every component), `component` (its markup, scoped styles, variants, defaults)
  or `content` (a kit's, layout's or pattern's sections and copy). A component never hard-codes a colour, a font, a
  type size or tracking to dodge a token; a theme's base stylesheet never reaches into one component's classes.
- `must_not_change`: what is right now and must survive the next round.
- `nothing_left`: true when nothing remaining would move the score by 0.1 or more.

Name only what is genuinely wrong. No padding and nothing invented to avoid a top mark: if what remains is below what
would change the score, say so with `nothing_left`. Before awarding a 10, run the one-change test.
```

## Round 2 and later

The same prompt with **What to return** unchanged, and the section below added after **The code**. It keeps the
standard and the brief: only the open request narrows.

```
## Since the last round

Last round you scored it {x.x}. This is what was done with each finding (check the code and the pixels; do not take
this list's word for it):

{F1 · fixed · what changed, in which file}
{F2 · declined · why, with file:line or the House taste rule it would break}
{F3 · deferred · why, and its price}

Must not change, carried from earlier rounds: {list}.

Verify each fix in the pixels, then name anything else genuinely still blocking. From this round on, price every
remaining item in points (`predicted_delta`): triage is arithmetic.
```

## The final re-score

After the last round's fixes, one short call at `high` on the final captures (same attachment set), with the round-2
prompt and this instead of the open request:

```
This is the final re-score: score the subject as it now renders. Verify each fix listed above in the pixels; list a
finding only if it is a regression the fixes introduced or a gate failure. Everything else is out of scope this call.
```

## Kit and theme scope

The page brief replaces **The subject** and **How it is placed** (references/recursion.md):

```
## The subject

{The kit or theme}: {N} pages, shown with the shared header and footer, in {the theme's own look} and in {variation}.
Score each page in `parts` (`<kit>/<page>@<look>`) for rhythm (section padding and the gaps between sections), section
transitions and tone alternation, cohesion (one design language from header to footer), and copy honesty (no invented
proof, no copy vacuum). Then score the whole: the parent's score is not an average of pages but how the site reads.

Tag every finding `theme`, `content` or `component` with its target. The run fixes theme findings first, then content,
then descends into the weakest component, so be exact about which layer owns each fault.
```
