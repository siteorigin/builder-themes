<script>
	/**
	 * Data table: a ruled table on the rail. The heading group sits in the start rail and the table hangs from an ink
	 * rule in the wide column: a hairline under every row, figures set tabular, the first column naming each row and
	 * staying pinned at the start while the other columns scroll past on a narrow screen.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Engagements',
		heading = 'How engagements are structured',
		headingLevel = 'h2',
		lead = '',
		caption = 'Engagement options',
		table,
		rowHeaders = true,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['data-table__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="data-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['data-table__body', so_o?.body]}>
			<SoTable
				{table}
				{caption}
				label={has(heading) ? heading.trim() : ''}
				{rowHeaders}
				columnHeadClass={['data-table__column-head', so_o?.columnHead]}
				rowHeadClass={['data-table__row-head', so_o?.rowHead]}
				cellClass={['data-table__cell', so_o?.cell]}
			/>
		</div>
	</div>
</section>

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.data-table--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table {
		--data-table-quiet: var(--so-color-muted);
		/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.data-table:where(.data-table--tone-inverse) {
		--data-table-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* The runtime Table paints pinned row headings on the tone's own ground in its own text colour, whichever theme's
	   stylesheet the site loads and whatever colours a placement gives the section. */
	.data-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.data-table:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the table, from desktop
	   up; stacked, the heading sits above it. */
	.data-table__inner {
		--data-table-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	/* On a phone the content starts a step closer to its heading, as the theme's other lists do; the full step from a tablet. */
	@media (min-width: 768px) {
		.data-table__inner {
			row-gap: var(--so-space-2xl);
		}
	}
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.data-table__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.data-table--tone-inverse) .data-table__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.data-table__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.data-table__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-quiet);
	}

	/* The table hangs from an ink rule; its cells are looser than the runtime's default and its figures line up. */
	.data-table__body {
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	/* On a phone the cells sit closer, so more of a short table fits before it has to scroll. */
	@media (max-width: 639.98px) {
		.data-table__body {
			--so-table-cell-padding-inline: var(--so-space-xs);
		}
	}
	/* The runtime sets a heavier rule under the column names, a minimum column width and a row-heading weight of its own,
	   each at the weight of two classes; the table's parts are the way to restyle them, so each rule here is one class
	   heavier than the runtime's. */
	/* design-lint-allow selector-weight: outweighs the runtime Table's hairline, set a shade lighter to match the theme's rules */
	.data-table__body :global(.so-table__cell) {
		border-block-end-color: color-mix(in srgb, currentColor 16%, transparent);
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own column-heading rule, which sets a 2px rule */
	.data-table__body :global(.data-table__column-head) {
		border-block-end: 1px solid currentColor;
		color: var(--data-table-quiet);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own minimum column width (on every cell, headings too), so three columns fit a phone */
	.data-table__body :global(:is(.data-table__cell, .data-table__column-head, .data-table__row-head)) {
		min-width: 6.5em;
	}
	/* design-lint-allow selector-weight: the same minimum, narrower on a phone so a three-column table fits without scrolling */
	@media (max-width: 639.98px) {
		.data-table__body :global(:is(.data-table__cell, .data-table__column-head, .data-table__row-head)) {
			min-width: 5.5em;
		}
		/* design-lint-allow selector-weight: three columns keep a few words a line and a whole word in the pinned one, and scroll when that is more than the phone holds */
		.data-table__body:where(:has(:global(.data-table__column-head:nth-child(3)))) :global(:is(.data-table__cell, .data-table__column-head)) {
			min-width: min(10em, 44vw);
		}
		/* design-lint-allow selector-weight: the pinned column of such a table */
		.data-table__body:where(:has(:global(.data-table__column-head:nth-child(3)))) :global(:is(.data-table__row-head, .data-table__column-head:first-child)) {
			min-width: 7.75em;
		}
		/* design-lint-allow selector-weight: a table of four or more columns scrolls on a phone anyway, so its columns keep a readable width rather than a word a line: a short sentence in three lines, a row's name in two */
		.data-table__body:where(:has(:global(.data-table__column-head:nth-child(4)))) :global(:is(.data-table__cell, .data-table__column-head)) {
			min-width: min(11em, 56vw);
		}
		/* design-lint-allow selector-weight: the row names of such a table and their column's heading, narrower than its prose, so the pinned column leaves room for the next */
		.data-table__body:where(:has(:global(.data-table__column-head:nth-child(4)))) :global(:is(.data-table__row-head, .data-table__column-head:first-child)) {
			min-width: min(8em, 34vw);
		}
	}
	/* On a phone a table of exactly three columns is read whole rather than scrolled: each row's name across the page,
	   with its two answers side by side under it, so nothing is pinned and nothing needs a scroll shadow. */
	@media (max-width: 639.98px) {
		/* design-lint-allow selector-weight: outweighs the runtime Table's own row */
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__table tr) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-md);
			padding-block: var(--so-space-sm);
			border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		}
		/* design-lint-allow selector-weight: the column names hang over the first row on the table's own rule */
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__table thead tr) {
			padding-block-start: 0;
			border-block-end-color: currentColor;
		}
		/* design-lint-allow selector-weight: outweighs the runtime Table's cells: the pinned column, the least widths, the padding and the rules */
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__table .so-table__cell) {
			position: relative;
			width: auto;
			min-width: 0;
			max-width: none;
			padding: var(--so-space-2xs) 0;
			border: 0;
		}
		/* design-lint-allow selector-weight: the row's name, across both answers */
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__table .so-table__cell:first-child) {
			grid-column: 1 / -1;
		}
		/* design-lint-allow selector-weight: the scroll shadows of a table that no longer scrolls */
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__scroll::before),
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__scroll::after),
		.data-table__body:where(:has(:global(.data-table__row-head)):has(:global(.data-table__column-head:nth-child(3):last-child))) :global(.so-table__cell.so-table__cell::after) {
			content: none;
		}
	}
	/* design-lint-allow selector-weight: inside its scrolling region a word is never split across lines; a column too narrow for it grows and the table scrolls */
	.data-table__body :global(:is(.data-table__cell, .data-table__column-head, .data-table__row-head)) {
		overflow-wrap: normal;
	}
	/* design-lint-allow selector-weight: except in the pinned column, where a long code or name breaks rather than taking the room the values beside it need */
	.data-table__body :global(:is(.data-table__row-head, .data-table__column-head:first-child)) {
		overflow-wrap: anywhere;
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own row-heading rule */
	.data-table__body :global(.data-table__row-head) {
		font-weight: var(--so-text-h3-weight);
	}
	@media (min-width: 640px) {
		/* design-lint-allow selector-weight: beside a tablet's or desktop's room a row's name keeps a few words a line, however long the values beside it run */
		.data-table__body :global(:is(.data-table__row-head, .data-table__column-head:first-child)) {
			min-width: 9em;
		}
		/* design-lint-allow selector-weight: a table of five or more columns gives its sentences a readable width and scrolls in its own region, rather than one or two words a line */
		.data-table__body:where(:has(:global(.data-table__column-head:nth-child(5)))) :global(:is(.data-table__cell, .data-table__column-head)) {
			min-width: 9em;
		}
	}

	@media (min-width: 1024px) {
		.data-table__inner {
			--dt-columns: max(2, var(--so-grid-columns));
			--dt-span: round(max(1, min(var(--dt-columns) - 1, var(--dt-columns) * var(--data-table-split) / 12)), 1);
			--dt-line: calc(var(--dt-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--dt-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.data-table__intro {
			grid-column: 1 / var(--dt-line);
		}
		.data-table__body {
			grid-column: var(--dt-line) / -1;
		}
		.data-table__body:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* A table of five or more columns takes the whole width under its heading, so its columns are not squeezed into
		   the wide column beside the rail. */
		/* design-lint-allow selector-weight: the wide table's place must outweigh the rail placement above, one class heavier */
		.data-table__inner:where(:has(:global(.data-table__column-head:nth-child(5)))) :is(.data-table__intro, .data-table__body) {
			grid-column: 1 / -1;
		}
		:where(.data-table__inner:has(:global(.data-table__column-head:nth-child(5)))) .data-table__body {
			margin-block-start: var(--so-space-lg);
		}
	}
</style>
