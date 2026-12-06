# Print button

## Prepare the page, not the button

The button opens the browser's print dialog for the page as it is. What lands on paper is up to
your print styles:

```svelte
<header class="print:hidden">…site navigation…</header>
<article class="print:text-[11pt]">…recipe…</article>
```

Hide navigation, banners and other controls with `print:hidden`. The print button already hides
itself, helper line included.

## Expanding collapsed content

Collapsed `<details>` print closed. Either open them in print with CSS, or open them in
`beforePrint` and put them back in `afterPrint`:

```svelte
<script lang="ts">
	import PrintButton from '$lib/components/print-button-01/PrintButton.svelte';

	let open = $state([true, false, false]);
	let saved: boolean[] = [];
</script>

<PrintButton
	label="Print itinerary"
	beforePrint={() => {
		saved = [...open];
		open = open.map(() => true);
	}}
	afterPrint={() => (open = saved)}
/>

{#each open as _, i}
	<details bind:open={open[i]}>…</details>
{/each}
```

The component waits one tick after `beforePrint` so Svelte's update reaches the page before the
browser takes its snapshot. `afterPrint` is best effort: some mobile browsers do not fire
`afterprint` when the print sheet is dismissed, so keep it to restoring view state.

## Where printing makes no sense

Do not render the button on pages without a print layout. Where `window.print` is missing (some
embedded browsers), the button removes itself once the page hydrates.
