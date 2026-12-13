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
		rowHeaders = true,
		emptyText = 'No entries yet.',
		variant_treatment = 'ruled',
		variant_density = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Browsers can leave a partly visible link clipped on focus, especially in right-to-left tables.
	// The region’s scroll padding reserves the pinned heading’s share of the row.
	function revealLink(event) {
		const link = event.target.closest('a:focus-visible');
		if (link && event.currentTarget.scrollWidth > event.currentTarget.clientWidth) {
			link.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
		}
	}
</script>

<div class={['table-block', 'so-surface', `table-block--density-${variant_density}`, `table-block--treatment-${variant_treatment}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(caption)}<p data-so-text={so_text?.('caption')} class="table-block__caption">{caption}</p>{/if}
	<SoTable
		{table}
		label={caption}
		{rowHeaders}
		onfocusin={revealLink}
		data-columns={table?.columns?.length}
		tableClass={so_o?.table}
		columnHeadClass={so_o?.columnHead}
		rowHeadClass={so_o?.rowHead}
		cellClass={so_o?.cell}
	/>
	{#if !table?.rows?.length && has(emptyText)}
		<p data-so-text={so_text?.('emptyText')} class="table-block__empty">{emptyText}</p>
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's own table elements are styled by two-class rules (their class and Svelte's scope class), so reaching them from this block takes the block's class too; none of them is a part, and the block's own parts are one class. */
	/*
	 * The caption is the panel's title bar: the display face, over a hairline. It is drawn above the table's
	 * scrolling region rather than inside it, so a long one wraps at the panel's width whatever width the table scrolls
	 * at; the runtime names the region with it (label).
	 */
	.table-block__caption {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: var(--so-border-default);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	.table-block {
		--so-table-pin-fill: var(--so-color-surface);
		--so-table-pin-text: var(--so-color-text);
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		width: 100%;
		max-width: 100%;
		min-width: 0;
		overflow: clip;
		overflow-wrap: anywhere;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.table-block__empty {
		padding: var(--so-space-md);
		color: var(--so-color-muted);
	}

	/* Measure within the slot. Match keyboard scroll clearance to the wider pinned heading. */
	.table-block :global(.so-table__scroll) {
		container-type: inline-size;
	}
	.table-block :global(.so-table__scroll--pinned) {
		scroll-padding-inline-start: min(12em, 40%);
	}
	.table-block :global(.so-table__scroll:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -3px;
	}
	.table-block :global(.so-table__cell) {
		border-block-end: var(--so-border-default);
		font-variant-numeric: tabular-nums;
	}
	.table-block :global(tbody:last-child tr:last-child .so-table__cell) {
		border-block-end: 0;
	}
	.table-block :global(.so-table__cell:first-child) {
		padding-inline-start: min(var(--so-table-cell-padding-inline), 4cqi);
	}
	.table-block :global(.so-table__scroll--pinned .so-table__cell:first-child:not(.so-table__group-head)) {
		width: min(12em, 40cqi);
		min-width: min(12em, 40cqi);
	}
	/* On a three-column timetable, leave room to read day and time together on a phone. */
	.table-block :global(.so-table__scroll[data-columns='3'] .so-table__cell) {
		min-width: min(8em, max(5.5em, 32cqi));
		padding-inline: min(var(--so-table-cell-padding-inline), 2cqi);
	}
	.table-block :global(.so-table__scroll--pinned[data-columns='3']) {
		scroll-padding-inline-start: min(12em, 33%);
	}
	.table-block :global(.so-table__scroll--pinned[data-columns='3'] .so-table__cell:first-child:not(.so-table__group-head)) {
		width: min(12em, 33cqi);
		min-width: min(12em, 33cqi);
	}
	.table-block :global(.so-table__column-head) {
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-text) 30%, transparent);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.table-block :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.table-block :global(.so-table__group-head) {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
		background: var(--so-color-surface-alt);
	}
	.table-block :global(.so-table__group-text) {
		max-inline-size: calc(100cqi - 2 * var(--so-table-cell-padding-inline));
	}
	.table-block:where(.table-block--treatment-brand) :global(.so-table__column-head) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.table-block:where(.table-block--treatment-striped) :global(tbody tr:nth-child(even of :not(.so-table__group-row))) :global(.so-table__cell) {
		background: var(--so-color-surface-alt);
	}
	/* Keep a whole-cell link clear of the pinned column. A link in a sentence stays inline. */
	.table-block :global(.so-table__cell-link) {
		display: inline-block;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		align-content: center;
		overflow-wrap: anywhere;
		margin-block: min(0px, (1lh - 44px) / 2);
	}
	.table-block :global(.so-link:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 1px;
	}

	@media print {
		/* Even the widest timetable must fit the paper. Long headings can wrap inside equal columns. */
		.table-block :global(.so-table__table:has(th:nth-child(12))) {
			table-layout: fixed;
		}
		.table-block :global(.so-table__table:has(th:nth-child(12)) .so-table__cell) {
			padding-inline: 0.1em;
			overflow-wrap: anywhere;
		}
		.table-block {
			overflow: visible;
		}
		.table-block :global(.so-table__scroll) {
			container-type: normal;
		}
		.table-block :global(.so-table__scroll[data-columns='3'] .so-table__cell) {
			min-width: 0;
		}
		.table-block :global(.so-table__scroll--pinned[data-columns] .so-table__cell:first-child:not(.so-table__group-head)) {
			width: auto;
			min-width: 0;
		}
		.table-block :global(.so-table__cell-link) {
			min-width: 0;
			min-height: 0;
			margin: 0;
		}
	}
</style>
