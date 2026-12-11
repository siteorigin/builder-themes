<script>
	/**
	 * Table, as a ruled panel: one white surface on a hairline, the caption as the panel's own title bar (it names the
	 * scrolling region), small column headings over a hairline, rows divided by hairlines and no cards, figures in
	 * tabular numerals. A block with no heading or padding around it, for a column, a slot or a design to place.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		variant_density = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(caption)}<p class="table-block__caption">{caption}</p>{/if}
	<SoTable {table} label={caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's own table elements are styled by two-class rules (their class and Svelte's scope class), so reaching them from this block takes the block's class too; none of them is a part, and the block's own parts are one class. */
	/*
	 * The panel. The runtime Table draws the table, its scrolling region and its pinned row headings; its elements are
	 * reached through :global() from this block's own root, and the parts' classes still win over these rules, since
	 * the editor's styles arrive as one class rule heavier than this block's.
	 */
	.table-block {
		--so-table-pin-fill: var(--so-color-surface);
		--so-table-pin-text: var(--so-color-text);
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* Compact: tighter cells, for a long timetable or price list. */
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}

	/*
	 * The caption is the panel's title bar: the display face at body size, over a hairline. It is drawn above the table's
	 * scrolling region rather than inside it, so a long one wraps at the panel's width whatever width the table scrolls
	 * at; the runtime names the region with it (label).
	 */
	.table-block__caption {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: var(--so-border-default);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The scrolling region is a tab stop: its ring sits inside the panel's clipped edge. */
	.table-block :global(.so-table__scroll:focus-visible) {
		outline-offset: -3px;
	}

	/* Every cell sits on one hairline, the last row on the panel's own edge. Figures line up. */
	.table-block :global(.so-table__cell) {
		border-block-end: var(--so-border-default);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	.table-block :global(tbody tr:last-child .so-table__cell) {
		border-block-end: 0;
	}
	/* The first column keeps the panel's inset, pinned or not (the runtime would run it to the edge). */
	.table-block :global(.so-table__cell:first-child) {
		padding-inline-start: var(--so-space-md);
	}
	/* A pinned name column is wide enough for a short name on one line. */
	.table-block :global(.so-table__scroll--pinned .so-table__cell:first-child:not(.so-table__group-head)) {
		width: min(13em, 40cqi);
		min-width: min(13em, 40cqi);
	}
	.table-block :global(.so-table__cell:last-child) {
		padding-inline-end: var(--so-space-md);
	}
	/* Column headings: small, set in the muted ink over the one stronger rule. */
	.table-block :global(.so-table__column-head) {
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-text) 30%, transparent);
		background: var(--so-color-surface);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.table-block :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-text);
	}
	.table-block :global(.so-table__cell-link) {
		color: var(--so-color-brand);
	}
</style>
