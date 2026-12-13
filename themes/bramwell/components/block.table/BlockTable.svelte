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
	class={['table-block', `table-block--density-${variant_density}`, variant_tone !== 'default' && `table-block--tone-${variant_tone}`, so_o?.root, className]}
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
