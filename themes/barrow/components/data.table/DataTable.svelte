<script>
	/**
	 * Data table: a heading, supporting text and a table, its columns and rows of cells each a line of words that may be
	 * bold, italic or linked, on a section of its own.
	 *
	 * The table is the site's runtime Table: each column's name is a header cell, so a screen reader announces it with
	 * every cell below it; with row headings on, the first column names its row the same way and stays pinned at the
	 * region's start while the values scroll past. A column aligned to the end lines its figures up on their last
	 * digit, figures alone keep their own reading order on a right-to-left page, and a table wider than the screen
	 * scrolls sideways inside its own focusable region, so the page itself never does. That region is named by the
	 * caption, else the heading. Printed, every column is on the sheet.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'A table with named columns',
		headingLevel = 'h2',
		lead = '',
		caption = 'What the table lists',
		table,
		rowHeaders = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	const headingText = $derived(text(heading).trim());
	const empty = $derived(!Array.isArray(table?.rows) || table.rows.length === 0);
</script>

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, empty && 'so-table--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-table__inner', so_o?.container]}>
		{#if eyebrow || headingText || lead}
			<div class={['so-table__intro', so_o?.intro]}>
				{#if eyebrow}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if headingText}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if lead}<p data-so-text={so_text?.('lead')} class={['so-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="so-table__region">
			<SoTable {table} {caption} label={headingText} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
		</div>
	</div>
</section>

<style>
	/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
	.so-table {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.so-table:where(.so-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.so-table:where(.so-table--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The runtime Table paints pinned row headings on the tone's own ground in its own text colour, whichever theme's
	   stylesheet the site loads and whatever colours a placement gives the section. */
	.so-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.so-table:where(.so-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.so-table:where(.so-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	.so-table__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	.so-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.so-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		line-height: var(--so-text-eyebrow-line-height);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.so-table--tone-inverse) .so-table__eyebrow {
		color: var(--so-color-accent);
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
		text-transform: var(--so-text-h2-transform, none);
	}
	.so-table__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		.so-table__lead {
			margin-block-start: var(--so-space-md);
		}
	}
	:where(.so-table--tone-inverse) .so-table__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Barrow's tables are reference sheets a shopper reads across (a size chart, a brew ratio): held to a reading
	   width under their heading, so a row's figures sit close to its name instead of spread across the page. */
	.so-table__inner {
		display: grid;
		grid-template-columns: minmax(0, 52rem);
		container-type: inline-size;
	}
	/* A caption is read before the columns are scrolled: it wraps to the width that shows and stays at the start. */
	:where(.so-table__inner) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		max-inline-size: 100cqi;
	}
	/* A table with no rows yet is left off the published page; its heading and text stay. */
	.so-table__region {
		min-inline-size: 0;
	}
	:global(:where(html:not([data-so-editing]))) .so-table__region:where(.so-table--empty *) {
		display: none;
	}
	/* Five columns or more is a comparison read across the page, not a reference sheet: it takes the section's content
	   width before it scrolls, and its heading keeps its own reading measure. */
	/* A word is never cut to fit its column: the columns share the width by their longest words. */
	.so-table__region :global(:is(th, td)) {
		overflow-wrap: break-word;
	}
	.so-table__inner:where(:has(:global(.so-table__column-head:nth-child(5)))) {
		grid-template-columns: minmax(0, 1fr);
	}
	/* On a phone a sheet of four columns or fewer fits the screen: smaller, closer, its words wrapping whole, so the last
	   column (a care note, a time) is read without scrolling. A wider comparison still scrolls. */
	@media screen and (max-width: 767.98px) {
		.so-table__region {
			--so-table-cell-padding-block: 0.6rem;
			--so-table-cell-padding-inline: 0.35rem;
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.so-table__region :global(:is(th, td):where(table:not(:has(th:nth-child(5))) *)) {
			width: auto;
			min-width: 0;
			overflow-wrap: break-word;
		}
	}
</style>
