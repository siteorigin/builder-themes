# Component build playbook

The order to build a component in, so the design review starts from a good component instead
of spending its rounds on things we already know. `AUTHORING.md` is the process (branch,
scaffold, sidecar, publish); `DESIGN.md` is the standard; this file is the build sequence in
between. Every step lists what reviews kept catching when it was skipped.

Keep the mission in view the whole way: an AI agent will copy this component as the starting
point for a real site, and that site might be a clinic, a bakery, a charity or a SaaS product.
Build something familiar, then make it clearly better than what the agent would have written.

## Step 1: Write the content before the markup

The default fixture is the thumbnail, the pitch and the thing the reviewer scores first.

- Write the `default` fixture in the Halcyon voice (DESIGN §3.9): real names, specific numbers,
  no promise the fixture cannot show. Reuse Halcyon facts already published.
- Write one fixture from a site outside software (a clinic, a bakery, a pool, a course, a
  charity). It is the proof that the component is a starting point for most sites.
- List the stress fixtures now: `long-content`, `single`, `empty`, `many`, `rtl`, and `cjk` for
  type-heavy components. Decide what `empty` renders and document it.
- If the component needs context to make sense (a header, an effect fired by a control), plan
  the `Preview.svelte` scene now. The scene is scored too. Style it with a scoped `<style>`
  block, not Tailwind classes: the preview stylesheet only compiles utilities it finds in the
  generated export, so a class used only in the scene silently renders unstyled.

_Skipped, this cost:_ site-header-01 sat at 5.0 for two rounds on copy; every one of the first
seven components lost at least one round to preview copy.

## Step 2: Name the structure and the refinement

- Pick the **conventional** structure a visitor already understands for this pattern (DESIGN §4
  family notes). Do not invent a novel layout to look distinctive.
- Name, in one sentence, the refinement that lifts it above the agent's unaided version: the
  price set large on a shared baseline, the question rows as one hairline list, the tab panel
  holding a framed product surface. That sentence goes in the PR.
- Check it against §2 House taste before writing code.

_Skipped, this cost:_ the full-width header sheet, built to escape a "generic" cap and reverted.

## Step 3: Start from the foundations

`npm run catalogue:new` emits the section padding, gutters, container, heading block, token set
and an RTL reset. Keep them, and hold to these as you build:

- **Tokens:** `accent`, `on-accent`, `ink`, `muted`, `hairline` (+ `surface` if it paints a
  background), named `--<slug>-*` with `--_*` private fallbacks. Every colour goes through
  them.
- **Three text tones:** `zinc-900`/`950`, `zinc-600`, `zinc-500`. No `zinc-700`, no `zinc-400`
  text, no second gray family.
- **Spacing:** four-pixel grid; at most five values inside the section per breakpoint, section
  padding excluded. Group by proximity (eyebrow to title 6 to 8 px, title to description 12 to
  16, text to action 24 to 32).
- **Logical properties only:** `ps`/`pe`, `ms`/`me`, `start`/`end`, `text-start`,
  `border-s`, `rounded-s`.
- **Type:** the §3.1 scale, weights 400/500/600 at most, `text-balance` on headings,
  `text-pretty` on paragraphs, `tabular-nums` on anything numeric, measure at 70 characters
  or less, counted on rendered lines (`65ch` holds about 84 Inter characters).
- **Surfaces:** one-pixel alpha hairlines; at most one elevation, layered and lit from above;
  quiet over heavy.
- **Where styles live (DESIGN §3.10):** utilities first, states included, token reads as
  `bg-(--_accent)`. The `<style>` block holds tokens, formulas, `:lang()` rules, relations,
  pseudo-element boxes and keyframes, with hover inside `@media (hover: hover)` and every
  class named for the component. A state's transition and its reduced-motion override live
  in the same place.

_Skipped, this cost:_ a spacing-count finding on six components, a fourth text tone on three.
The first forty components solved hover, reduced motion and RTL resets both ways (11 files
with `motion-reduce:`, 24 with CSS; 14 with `rtl:`, 28 with `:dir(rtl)`) and needed a
cleanup pass across the whole catalogue.

## Step 4: Design every state

Write the states into the component, not into a later round.

- **Hover** changes tone (never `opacity`), exists only where a click lands, 120 to 150 ms.
- **Press:** 80 ms, `active:scale-[.98]` paired with `motion-reduce:active:scale-100`.
- **Focus:** two-pixel accent ring, two-pixel offset, `:focus-visible` only, following the
  radius.
- **Open and close:** open 200 to 250 ms with the enter curve, close faster (150 to 180 ms)
  with the exit curve. Never `transition-all`.
- **Reduced motion:** movement becomes opacity or disappears.
- **Stability:** no state change alters the component's outer size. Reserve feedback lines,
  stack tab panels in one grid cell, hold pending widths, lay out reveals at final size.
- **Service states** (pending, success, error) are designed, announced politely and paired
  with a mark as well as colour.

_Skipped, this cost:_ site-header-01 needed seven commits for press, close timing and reduced
motion; four components shipped a layout shift to review.

## Step 5: Make it work in other languages

- Reset letter-spacing to `0` under `:dir(rtl)`, including eyebrows; drop the caps treatment
  there.
- Tighten the measure for Arabic, which runs wider.
- For CJK in headings or word-by-word effects, use `word-break: keep-all` and check that no
  line breaks mid-word. For Japanese, `word-break: auto-phrase` on headings, paragraphs and
  notes; body copy breaks mid-word too.
- Flip directional icons (chevrons, arrows) with the logical direction, not a hard-coded
  rotation.

_Skipped, this cost:_ six of the first seven components; text-reveal-01 took three commits on
CJK wrapping alone.

## Step 6: Make it work at 360 px

- No horizontal overflow in any fixture. Long unbroken tokens (filenames, URLs, emails) break
  with `break-words` or `overflow-wrap: anywhere`.
- Touch targets at least 44 px wherever a coarse pointer is likely.
- Controls with long labels go full width; the refinement from step 2 survives in some form.
- Marks sit level with the first line (`h-lh`); rows that compare share their lines (subgrid).
- A trailing arrow on a label that can wrap sits inline, joined to the last word with `&#8288;`
  (word joiner), so it follows the last line instead of floating at the end of the row.

_Skipped, this cost:_ five rounds of 360 px crowding on site-header-01, overflow fixes on
faq-accordion-01 and pricing-grid-01.

## Step 7: Write the tests with the component

The scaffold writes `tests/catalogue/components/<slug>.test.ts` on the shared helpers in
`tests/helpers/component.ts`. Fill it in before the review, not after Codex asks:

- SSR render of every fixture; the default fixture renders without client JS where the
  component allows it.
- Two instances on one page have unique IDs and independent state.
- Keyboard: every key the APG pattern names (Enter, Space, arrows, Home, End, Escape).
- Token overrides reach the rendered output.
- Versions come from `sidecarVersion(slug)`, never a string, so a version bump breaks nothing.
- A component built on a dependency such as Bits UI warms its import first,
  `beforeAll(async () => { await loadComponent(slug); }, 30_000)`, so the first test doesn't
  pay the compile inside its 5 s budget. Keep the body `async` with no return value: Vitest
  runs a function returned from `beforeAll` as teardown.

_Skipped, this cost:_ code review added these late on four components; five tests broke on a
single version bump; two Bits UI components timed out on their first render in the full-suite
release gate.

## Step 8: Lint, capture, then review

1. `npm run catalogue:lint -- --component <slug>`: fix every warning, or write down why it
   stays.
2. Run the capture harness (AUTHORING §8). Read `measurements.json` (overflow, small targets,
   height changes between states) and look at the hover, focus, pressed and reduced-motion
   captures yourself.
3. Then `/design-review`. Give the reviewer §2 House taste as constraints, the lint output and
   the measurements. Re-score the final round's fixes before ending.
4. `npm run thumbnails:generate`, `npm run sizes:generate`, prettier on both JSON files, and the
   full gate.

## When a reviewer and the owner disagree

The owner's words win (DESIGN §2 House taste). Decline structural novelty, keep elements and
air the owner asked for, and record any deliberate override in the source with a short comment
so the next review does not file it as drift.
