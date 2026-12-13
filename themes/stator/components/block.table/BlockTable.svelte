<script>
	/**
	 * Table, as a block: a table property drawn by the site's runtime Table, with an optional caption and the first column
	 * naming each row, and nothing around it for the column, slot or design it is placed in. Ruled like Data table: a
	 * strong rule above mono column heads, hairlines between rows, figures tabular. Its colours are the text's own, so
	 * it sits on any ground it is placed on.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = 'Add-ons',
		table,
		rowHeaders = true,
		emptyMessage = '',
		so_editing = undefined,
		variant_density = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if so_editing || table?.rows?.length}
		<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
	{:else if has(emptyMessage)}
		<p data-so-text={so_text?.('emptyMessage')}>{emptyMessage}</p>
	{/if}
</div>

<style>
	.table-block {
		--table-block-line: color-mix(in srgb, currentColor 16%, transparent);
		--table-block-muted: color-mix(in srgb, currentColor 68%, transparent);
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-md);
	}

	/*
	 * The runtime Table draws the elements, so these reach them by its own classes (the parts' classes are the site
	 * owner's alone). Its own rules weigh a class and its scope, so these weigh one step more, the least that wins (a site owner's own styles
	 * on a part still win over these).
	 */
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.table-block :global(.so-table__scroll) {
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.table-block :global(.so-table__column-head) {
		border-block-end: 1px solid var(--table-block-line);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--table-block-muted);
		vertical-align: bottom;
		border-inline-end-color: transparent;
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.table-block :global(.so-table__cell) {
		border-block-end-color: var(--table-block-line);
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.table-block :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
		border-block-end-color: var(--table-block-line);
		border-inline-end-color: transparent;
	}
</style>
