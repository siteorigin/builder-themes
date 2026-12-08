# {Name}: review

The theme's usage rules and the author's notes, gate by gate, with what the run made of them
(`.claude/skills/new-theme/references/owner-review.md`). The Rules section is pasted into every design review's brief
for this theme.

## Rules

Rules this theme holds itself to beyond DESIGN.md. The first come from the usage map at Gate A2; later ones from the
author's notes. Each keeps its ID for good; a changed rule is edited in place with the round that changed it.

| ID | Rule | From | Synthesis | Where it lives | Check |
|---|---|---|---|---|---|
| {R1} | {A hero's standfirst runs 45 to 75 characters and at least half its heading's measure} | {A2, or round 1, 1.3} | {synthesized from 6 editorial front pages at 1280: 560 to 680 px} | {tokens.ts container.reading; HeroCentered.svelte} | {measure.mjs widths on every kit's home, 1280 and 768} |

## Round {N}: {gate}, {date}, {commit}

### Notes

{Each observation the author made, in their terms, written up in plain, neutral sentences.}

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Rule | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| {1.1} | {the gap under the menu} | {20 px, review/home at 1280} | {.so-header__brand padding-end space.md + .so-header__list padding-start space.2xs} | Rhythm | {A2} | {R4} | {ShellHeader.svelte: …} | {20 → 56} |
