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
	import SoLink from '../runtime/Link.svelte';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Engagements',
		heading = 'Time and scope',
		headingLevel = 'h2',
		lead = '',
		caption = 'What each engagement covers',
		table,
		rowHeaders = true,
		rowWidth = 'standard',
		fold = true,
		note = '',
		source = '',
		sourceLink,
		variant_layout = 'rail',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const columns = $derived(table?.columns?.length ?? 0);
	const onRail = $derived(variant_layout === 'rail' && hasIntro && columns < 5);
	const folded = $derived(fold && rowHeaders && columns === 3);
</script>

<!-- Keep the headings in the editor while the author fills in a new table. -->
{#if so_editing || (columns && table?.rows?.length)}
<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['data-table__inner', onRail && 'data-table__inner--rail', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['data-table__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['data-table__body', rowHeaders && `data-table__body--names-${rowWidth}`, folded && 'data-table__body--fold', so_o?.body]}>
			<SoTable
				{table}
				{caption}
				label={has(heading) ? heading.trim() : ''}
				{rowHeaders}
				columnHeadClass={['data-table__column-head', so_o?.columnHead]}
				rowHeadClass={['data-table__row-head', so_o?.rowHead]}
				groupHeadClass={['data-table__group-head', so_o?.groupHead]}
				cellClass={['data-table__cell', so_o?.cell]}
			/>
			{#if has(note) || has(source)}
				<div class={['data-table__notes', so_o?.notes]}>
					{#if has(note)}<p class="data-table__note" data-so-text={so_text?.('note')}>{note}</p>{/if}
					{#if has(source)}
						{#if has(sourceLink)}
							<SoLink link={sourceLink} appearance="plain" class="data-table__source" data-so-text={so_text?.('source')}>{source}</SoLink>
						{:else}
							<p class="data-table__source" data-so-text={so_text?.('source')}>{source}</p>
						{/if}
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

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
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.data-table:where(.data-table--tone-inverse) {
		--data-table-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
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
		text-wrap: balance;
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
		--data-table-space: 1;
		--so-table-cell-padding-block: calc(var(--data-table-space) * var(--so-space-md));
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	/* The runtime sets a heavier rule under the column names, and its own heading weight,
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
	/* design-lint-allow selector-weight: the runtime sets its own heading weights */
	.data-table__body :global(:is(.data-table__row-head, .data-table__group-head)) {
		font-weight: var(--so-text-h3-weight);
	}
	/* design-lint-allow selector-weight: distinguish a whole group from the row names below it */
	.data-table__body :global(.data-table__group-head) {
		border-block-end-color: currentColor;
	}
	.data-table__notes {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--data-table-quiet);
	}
	:where(.data-table__notes) p {
		max-width: 56ch;
	}
	:where(.data-table__notes) :global(.data-table__source:where(a)) {
		display: block;
		min-width: min(44px, 100%);
		min-height: 44px;
		max-width: 100%;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		color: inherit;
	}

	/* Measure the space left to the table, even in a narrow rail, and leave print widths to Table.
	   The pinned column keeps at most two fifths. A code or a URL must wrap in the remaining space. */
	@media screen {
		.data-table__body {
			container: table-body / inline-size;
		}
		/* design-lint-allow selector-weight: override the runtime cell minimum without widening its pinned column */
		.data-table__body :global(:is(.data-table__cell, .data-table__column-head):not(:first-child)) {
			min-width: min(9em, 58cqi);
			overflow-wrap: anywhere;
		}
		/* design-lint-allow selector-weight: long unpinned names can also hold a link */
		.data-table__body :global(.so-table__cell:first-child) {
			overflow-wrap: anywhere;
		}
		/* design-lint-allow selector-weight: a caption should never set the table width */
		.data-table__body :global(.so-table__caption) {
			overflow-wrap: anywhere;
		}
	}
	@container table-body (max-width: 40rem) {
		:where(.data-table__body) :global(.so-table__scroll) {
			--so-table-cell-padding-inline: var(--so-space-xs);
		}
		/* design-lint-allow selector-weight: give prose room between the pin and the scroll shadow */
		.data-table__body :global(:is(.data-table__cell, .data-table__column-head):not(:first-child)) {
			min-width: min(11em, 58cqi);
		}
		/* Fold a three-column table into a row name over its answers. The column headers fold
		   the same way. The rows fit the available width with no pin or scroll shadow. */
		/* design-lint-allow selector-weight: outweighs the runtime Table's own row */
		.data-table__body--fold :global(.so-table__table tr) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-md);
			padding-block: calc(var(--data-table-space) * var(--so-space-sm));
			border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		}
		/* design-lint-allow selector-weight: the column names hang over the first row on the table's own rule */
		.data-table__body--fold :global(.so-table__table thead tr) {
			padding-block-start: 0;
			border-block-end-color: currentColor;
		}
		/* design-lint-allow selector-weight: outweighs the runtime Table's cells: the pinned column, the least widths, the padding and the rules */
		.data-table__body--fold :global(.so-table__table .so-table__cell) {
			position: relative;
			overflow-wrap: anywhere;
			width: auto;
			min-width: 0;
			max-width: none;
			padding: var(--so-space-2xs) 0;
			border: 0;
		}
		/* design-lint-allow selector-weight: the row's name, across both answers */
		.data-table__body--fold :global(.so-table__table .so-table__cell:first-child) {
			grid-column: 1 / -1;
		}
		/* design-lint-allow selector-weight: the scroll shadows of a table that no longer scrolls */
		.data-table__body--fold :global(.so-table__scroll::before),
		.data-table__body--fold :global(.so-table__scroll::after),
		.data-table__body--fold :global(.so-table__cell.so-table__cell::after) {
			content: none;
		}
	}
	@media screen and (min-width: 1024px) {
		.data-table__inner:where(.data-table__inner--rail) {
			--dt-columns: max(2, var(--so-grid-columns));
			--dt-span: round(max(1, min(var(--dt-columns) - 1, var(--dt-columns) * var(--data-table-split) / 12)), 1);
			--dt-line: calc(var(--dt-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--dt-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.data-table__inner--rail) .data-table__intro {
			grid-column: 1 / var(--dt-line);
		}
		:where(.data-table__inner--rail) .data-table__body {
			grid-column: var(--dt-line) / -1;
		}
	}

	/* Keep focused links clear of the pinned row headings. The scroll padding and the
	   column share a measure, including the runtime's cap in a narrow viewport. */
	.data-table__body:where(.data-table__body--names-compact) {
		--data-table-names: 6rem;
	}
	.data-table__body:where(.data-table__body--names-wide) {
		--data-table-names: 17rem;
	}
	@media screen {
		/* A sliver of a link at an edge can count as in view on Tab. Aim for a two-pixel
		   strip at the centre of the visible columns, shifted half a pinned column where
		   there is one. This leaves the reader free to scroll by hand between stops. */
		/* design-lint-allow selector-weight: the runtime sets the scroll padding on this region */
		.data-table__body :global(.so-table__scroll) {
			scroll-padding-inline: calc(50% - 1px);
		}
		/* design-lint-allow selector-weight: the pinned column uses its own scroll padding */
		.data-table__body :global(.so-table__scroll--pinned) {
			--data-table-offset: min(20%, calc(var(--data-table-names, 8em) / 2));
			scroll-padding-inline: calc(50% - 1px + var(--data-table-offset)) calc(50% - 1px - var(--data-table-offset));
		}
		/* design-lint-allow selector-weight: match the runtime's pinned cells, leaving group headings full width */
		.data-table__body :global(:where(.so-table__scroll--pinned) .so-table__cell:where(:first-child:not(.so-table__group-head))) {
			width: min(var(--data-table-names, 8em), 40cqi);
			min-width: min(var(--data-table-names, 8em), 40cqi);
		}
	}

	/* The region clips outlines at its edges. Keep its own focus ring inside the scrollport
	   and let a linked document or figure occupy the width of a fingertip. */
	:where(.data-table__body) :global(.so-table__scroll:where(:focus-visible)) {
		outline-offset: -2px;
	}
	:where(.data-table__body) :global(.so-table__cell-link) {
		display: inline-block;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		align-content: center;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.data-table__body) :global(.so-link:where(:focus-visible)) {
		text-decoration-thickness: 2px;
		outline-offset: 0;
	}
</style>
