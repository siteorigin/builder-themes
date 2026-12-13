<script>
	/**
	 * Table, Cruet's ruled table: a printed price list. A double rule under the column headings (small tracked capitals),
	 * dotted hairlines between the rows, figures in tabular lining numerals so a column of prices lines up, and the
	 * caption set as a menu category above it. The table, its column headings, its row headings and its other cells are
	 * parts of their own: their classes go to the runtime Table, which gives each to its elements.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		variant_density = 'default',
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if table?.rows?.length || so_editing}
<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
</div>
{/if}

<style>
	/* The cell padding the runtime Table reads: roomier for a menu, tighter when compact. */
	.table-block {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/*
	 * The runtime's own rules weigh a class and Svelte's scoping class, so each rule that restyles one of its elements
	 * names the class twice to match them (still inside the block's own :where()), and a placement's part still wins.
	 */
	/* design-lint-allow selector-weight: the runtime Table's rules weigh two classes, so these double the class to match */
	:where(.table-block) :global(.so-table__table.so-table__table) {
		font-variant-numeric: lining-nums tabular-nums;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(.so-table__caption.so-table__caption) {
		padding-block-end: var(--so-space-sm);
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
	}
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(.so-table__column-head.so-table__column-head) {
		border-block-end: 3px double currentColor;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(td.so-table__cell.so-table__cell), :where(.table-block) :global(.so-table__row-head.so-table__row-head) {
		border-block-end: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
	}
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(.so-table__row-head.so-table__row-head) {
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(tbody > tr:last-child > .so-table__cell.so-table__cell) {
		border-block-end: 1px solid currentColor;
	}

	/* Group headings, for instance Lunch and Dinner, span the table and stay with their rows. */
	/* design-lint-allow selector-weight: matches the runtime Table's weight */
	:where(.table-block) :global(.so-table__group-head.so-table__group-head) {
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		color: inherit;
		border-block-end: 1px solid currentColor;
	}
	/* Keep even a long caption in view while the columns scroll beneath it. */
	@media screen {
		:where(.table-block) :global(.so-table__scroll:where(:has(caption))) {
			container-type: inline-size;
			contain-intrinsic-inline-size: 24em;
		}
		:where(.table-block) :global(.so-table__caption) {
			position: sticky;
			inset-inline-start: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
	}
	/* Keep a short link tappable even when there are other words in the same cell. */
	@media screen and (max-width: 767.98px), screen and (pointer: coarse) {
		:where(.table-block) :global(.so-table__cell a) {
			display: inline-block;
			min-inline-size: min(44px, 100%);
			min-block-size: 44px;
			max-inline-size: 100%;
			overflow-wrap: anywhere;
			align-content: center;
			vertical-align: middle;
		}
	}
</style>
