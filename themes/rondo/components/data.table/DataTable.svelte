<script>
	/**
	 * Data table: a heading, supporting text and a table, its columns and rows of cells each a line of words that may be
	 * bold, italic or linked, under a heavy 2px rule: column headings over a hairline, hairline rows, the first
	 * column in display type and every figure on tabular numerals.
	 *
	 * The table is the site's runtime Table: each column's name is a header cell, so a screen reader announces it with
	 * every cell below it; with row headings on, the first column names its row the same way and stays pinned at the
	 * region's start while the values scroll past. A column aligned to the end lines its figures up on their last
	 * digit, figures alone keep their own reading order on a right-to-left page, and a table wider than the screen
	 * scrolls sideways inside its own focusable region, so the page itself never does. That region is named by the
	 * caption, else the heading. Or, with "One row under another", a phone reads each row as a short group: its first
	 * cell as the title and every other cell under its column's name. Printed, every column is on the sheet.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Our working week',
		headingLevel = 'h2',
		lead = '',
		caption = 'Sample timetable',
		table,
		rowHeaders = false,
		striped = false,
		so_editing,
		variant_density = 'default',
		variant_tone = 'default',
		variant_narrow = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	/**
	 * Each column's name, for the cells to carry once the rows are stacked and the header row is out of sight:
	 * the runtime Table draws the cells, so the names reach them as custom properties its styles write out before each.
	 */
	const labels = $derived(
		variant_narrow === 'stack' ? (Array.isArray(table?.columns) ? table.columns : []).map((c, i) => `--table-label-${i + 1}: ${JSON.stringify(text(c?.label))}`).join('; ') : undefined
	);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const populated = $derived(so_editing === true || (table?.rows?.length > 0 && table?.columns?.length > 0));
</script>

<section
	hidden={!hasIntro && !populated}
	style={labels}
	class={[
		'so-table',
		'so-section',
		`so-table--tone-${variant_tone}`,
		`so-table--narrow-${variant_narrow}`,
		variant_density === 'compact' && 'so-table--compact',
		striped && 'so-table--striped',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['so-table__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['so-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if populated}
			<SoTable {table} {caption} {rowHeaders} label={heading}
				tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead}
				groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
		{/if}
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
	/* The eyebrow: a short line in the display face over the heading. */
	.so-table__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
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

	}

	.so-table:where([hidden]) {
		display: none;
	}
	.so-table:where(.so-table--compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}

	/* The table under a heavy rule: column headings over a hairline, hairline rows, the first column in display type
	   and every figure on tabular numerals. These rules outweigh the runtime Table's own scoped ones. */
	/* design-lint-allow selector-weight: the runtime Table styles itself with scoped classes; Rondo draws it over them */
	.so-table__inner :global(.so-table__scroll) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	/* design-lint-allow selector-weight: outweighs the runtime's cell */
	.so-table__inner :global(.so-table__cell) {
		padding-block: var(--so-table-cell-padding-block, var(--so-space-md));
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
		color: inherit;
	}
	/* Group headings use the label face on one square patch of accent. The runtime
	   keeps the text in view over the columns as they scroll under it. */
	.so-table :global(th:where([scope='rowgroup']) > span) {
		padding: var(--so-space-xs) var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.so-table:where(.so-table--striped) :global(tbody tr:where(:nth-child(even of :has(td)))) {
		background: color-mix(in srgb, currentColor 6%, transparent);
	}

	/* One row under another, on a phone: the header row leaves the page but not the reading order, and each cell after the
	   first says its column's name above it. */
	@media screen and (max-width: 767.98px) {
		:where(.so-table--narrow-stack) .so-table__inner :global(:is(table, tbody, tr, caption, td, tbody th)) {
			display: block;
			width: auto;
			min-width: 0;
			max-width: none;
			text-align: start;
			/* A stacked cell has the whole line: its words go down whole, and only one longer than the line breaks. */
			hyphens: manual;
			overflow-wrap: anywhere;
		}
		:where(.so-table--narrow-stack) .so-table__inner :global(thead) {
			display: block;
			position: absolute;
			inset-inline-start: 0;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			/* Its sticky headings would otherwise still count towards the page's width. */
			contain: strict;
		}
		:where(.so-table--narrow-stack) .so-table__inner :global(tbody tr) {
			padding-block: var(--so-table-cell-padding-block, var(--so-space-md));
			border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}
		/* design-lint-allow selector-weight: outweighs the runtime's cell */
		:where(.so-table--narrow-stack) .so-table__inner :global(tbody .so-table__cell) {
			position: static;
			padding: 0;
			border: 0;
			background: none;
			box-shadow: none;
		}
		/* design-lint-allow selector-weight: outweighs the runtime's cell */
		:where(.so-table--narrow-stack) .so-table__inner :global(tbody .so-table__cell:not(:first-child)) {
			margin-block-start: var(--so-space-sm);
		}
		/* The shadow a pinned column casts over what scrolls under it: nothing scrolls here. */
		/* design-lint-allow selector-weight: outweighs the runtime's pinned cell */
		:where(.so-table--narrow-stack) .so-table__inner :global(tbody .so-table__cell:first-child::after) {
			content: none;
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell:not(:first-child))::before) {
			content: var(--table-label, '');
			content: var(--table-label, '') / '';
			display: block;
			font-family: var(--so-text-eyebrow-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			font-weight: var(--so-text-eyebrow-weight);
			letter-spacing: var(--so-text-eyebrow-tracking);
			unicode-bidi: isolate;
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(2)) {
			--table-label: var(--table-label-2, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(3)) {
			--table-label: var(--table-label-3, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(4)) {
			--table-label: var(--table-label-4, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(5)) {
			--table-label: var(--table-label-5, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(6)) {
			--table-label: var(--table-label-6, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(7)) {
			--table-label: var(--table-label-7, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(8)) {
			--table-label: var(--table-label-8, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(9)) {
			--table-label: var(--table-label-9, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(10)) {
			--table-label: var(--table-label-10, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(11)) {
			--table-label: var(--table-label-11, '');
		}
		:where(.so-table--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(12)) {
			--table-label: var(--table-label-12, '');
		}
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
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-table-tracks));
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
