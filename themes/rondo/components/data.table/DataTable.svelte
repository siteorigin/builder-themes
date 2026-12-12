<script>
	/**
	 * Data table: a heading, supporting text and a table, its columns and rows of cells each a line of words that may be
	 * bold, italic or linked, under a heavy 2px rule: mono column headings over a hairline, hairline rows, the first
	 * column in display type and every figure on tabular numerals.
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
		heading = 'Our working week',
		headingLevel = 'h2',
		lead = '',
		caption = 'Sample timetable, replace with your own',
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
</script>

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		<SoTable {table} {caption} label={headingText} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
	</div>
</section>

<style>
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
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.so-table__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The marker: a square and a mono label. */
	.so-table__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.so-table__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.so-table--tone-inverse) .so-table__eyebrow::before {
		background: var(--so-color-accent);
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.so-table__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.so-table--tone-inverse) .so-table__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}


	/* The table under a heavy rule: mono column headings over a hairline, hairline rows, the first column in display type
	   and every figure on tabular numerals. These rules outweigh the runtime Table's own scoped ones. */
	/* design-lint-allow selector-weight: the runtime Table styles itself with scoped classes; Rondo draws it over them */
	.so-table__inner :global(.so-table__scroll) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	/* design-lint-allow selector-weight: outweighs the runtime's cell */
	.so-table__inner :global(.so-table__cell) {
		padding-block: var(--so-space-md);
	}
	/* design-lint-allow selector-weight: outweighs the runtime's column heading */
	.so-table__inner :global(.so-table__column-head) {
		padding-block-start: var(--so-space-sm);
		border-block-end: 1px solid currentColor;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* design-lint-allow selector-weight: outweighs the runtime's first column */
	.so-table__inner :global(.so-table__cell:first-child:not(.so-table__column-head)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* design-lint-allow selector-weight: outweighs the runtime's caption */
	.so-table__inner :global(.so-table__caption) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. */
	@media (min-width: 768px) {
		.so-table__intro {
			--so-table-tracks: max(2, var(--so-grid-columns));
			--so-table-step: calc(round(down, var(--so-table-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--so-table-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.so-table__eyebrow:where(.so-table__intro > *),
		.so-table__heading:where(.so-table__intro > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.so-table__lead:where(.so-table__intro > *) {
			grid-column: var(--so-table-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
	}
	@media (min-width: 1024px) {
		.so-table__intro {
			--so-table-step: calc(round(down, var(--so-table-tracks) / 2, 1) + 1);
		}
		.so-table__heading:where(.so-table__intro > *) {
			grid-column: 1 / min(calc(var(--so-table-step) + 2), calc(var(--so-table-tracks) + 1));
		}
	}
</style>
