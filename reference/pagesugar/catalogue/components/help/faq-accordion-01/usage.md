## Using the accordion

Copy `FaqAccordion.svelte` into `src/lib/components/faq-accordion-01/`. The quick-start example and props reference describe its inputs. Replace the Halcyon questions and answers with your own product's.

### Writing the section

The title reads best as the question visitors bring to the page ("Questions teams ask before moving to Halcyon") rather than a label like "Frequently asked questions". Use `description` to say who answers and where an unanswered question should go. Keep answers to two or three sentences; they are capped at about 65 characters a line so they stay readable in the wide column.

### Managing open answers

Clicking a question, or pressing Enter or Space on its button, toggles the answer. With `multiple` off, opening another answer closes the previous one. Up and Down move between questions, and Home and End jump to the first and last.

`defaultOpen` is read once when the component is created. Changing `multiple` later does not collapse answers already open. State is tracked by index: remount the component with a Svelte `{#key}` block after reordering `items` or changing the interaction mode.

### Before hydration

Answers listed in `defaultOpen` (only the first one when `multiple` is off) are in the server-rendered HTML and visible straight away. Opening or closing an answer by click or keyboard waits for hydration. Closed answers are rendered with `hidden="until-found"`: in browsers that support it, find-in-page can reveal a matching answer even before hydration, and once the component is hydrated it marks that question open. Other browsers keep a closed answer hidden.

### Retoning

The section has no background of its own, so it takes the page's. On a tinted or dark page, set the four variables on the section or any ancestor:

```css
.pricing-page {
	--faq-accordion-ink: #fafafa;
	--faq-accordion-muted: #a1a1aa;
	--faq-accordion-hairline: rgb(255 255 255 / 0.1);
	--faq-accordion-accent: #93c5fd;
}
```

The accent colours the focus ring and the chevron of an open question, so keep it at 3:1 against the background. Muted carries the answers and needs 4.5:1.

### Right to left

Spacing and alignment use logical properties, so under `dir="rtl"` the questions start on the right and the chevron moves to the left with no changes.
