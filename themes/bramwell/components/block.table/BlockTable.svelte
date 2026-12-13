<script>
	/**
	 * Table, Bramwell: a ruled ledger. The runtime Table already draws the ink rule under the column headings and a
	 * hairline under every row; this sets the headings in small tracked capitals, every figure tabular, and the cell
	 * padding from the space tokens. On the page it takes its ink from its surroundings. An optional caption names it; the first column may name
	 * each row.
	 *
	 * The table, its column headings, its row and group headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		rowWidth = 'standard',
		variant_density = 'default',
		variant_tone = 'default',
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if so_editing || (table?.columns?.length && table?.rows?.length)}
<div
	class={['table-block', rowHeaders && `table-block--names-${rowWidth}`, `table-block--density-${variant_density}`, variant_tone !== 'default' && `table-block--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<SoTable
		{table}
		{caption}
		{rowHeaders}
		tableClass={so_o?.table}
		columnHeadClass={so_o?.columnHead}
		rowHeadClass={so_o?.rowHead}
		groupHeadClass={so_o?.rowHead}
		cellClass={so_o?.cell}
	/>
</div>
{/if}

<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. */
	.table-block {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		max-width: 100%;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	:where(.table-block--tone-muted, .table-block--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.table-block--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--so-table-pin-fill: var(--so-color-surface-alt);
		--so-table-pin-text: var(--so-color-text);
	}
	:where(.table-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	.table-block:where(.table-block--density-roomy) {
		--so-table-cell-padding-block: var(--so-space-md);
	}
	/* Compact: tighter cells for a dense schedule or a price list. */
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/* Column headings read as the ledger's labels: the runtime's own rule and weight stay, the type is the eyebrow's. */
	:where(.table-block) :global(.so-table__column-head) {
		color: inherit;
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* Keep focused links clear of the pinned row headings. The scroll padding and the
	   column share a measure, including the runtime's cap in a narrow viewport. */
	.table-block:where(.table-block--names-compact) {
		--table-block-names: 6rem;
	}
	.table-block:where(.table-block--names-wide) {
		--table-block-names: 17rem;
	}
	@media screen {
		/* A sliver of a link at an edge can count as in view on Tab. Aim for a two-pixel
		   strip at the centre of the visible columns, shifted half a pinned column where
		   there is one. This leaves the reader free to scroll by hand between stops. */
		/* design-lint-allow selector-weight: the runtime sets the scroll padding on this region */
		.table-block :global(.so-table__scroll) {
			scroll-padding-inline: calc(50% - 1px);
		}
		/* design-lint-allow selector-weight: the pinned column uses its own scroll padding */
		.table-block :global(.so-table__scroll--pinned) {
			--table-block-offset: min(20%, calc(var(--table-block-names, 8em) / 2));
			scroll-padding-inline: calc(50% - 1px + var(--table-block-offset)) calc(50% - 1px - var(--table-block-offset));
		}
		/* design-lint-allow selector-weight: match the runtime's pinned cells, leaving group headings full width */
		.table-block :global(:where(.so-table__scroll--pinned) .so-table__cell:where(:first-child:not(.so-table__group-head))) {
			width: min(var(--table-block-names, 8em), 40cqi);
			min-width: min(var(--table-block-names, 8em), 40cqi);
		}
	}

	/* The region clips outlines at its edges. Keep its own focus ring inside the scrollport
	   and let a linked document or figure occupy the width of a fingertip. */
	:where(.table-block) :global(.so-table__scroll:where(:focus-visible)) {
		outline-offset: -2px;
	}
	:where(.table-block) :global(.so-table__cell-link) {
		display: inline-block;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		align-content: center;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.table-block) :global(.so-link:where(:focus-visible)) {
		text-decoration-thickness: 2px;
		outline-offset: 0;
	}
</style>
