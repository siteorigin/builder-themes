<script>
	/**
	 * Table: a table property drawn by the site's runtime Table, whose ruled rows (a firm rule under the column
	 * headings, hairlines between the rows, figures in tabular numerals) are the look. Mullion sets the type and the cell
	 * padding; the block has no heading, band or padding of its own, so a design can place it anywhere.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		variant_density = 'default',
		variant_tone = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['table-block', `table-block--density-${variant_density}`, variant_tone !== 'default' && `table-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>

<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. */
	.table-block {
		min-width: 0;
		max-width: 100%;
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* The plain block takes both its ink and pinned heading fill from the section. */
	:where(.table-block--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
		padding: var(--so-space-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.table-block--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		padding: var(--so-space-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* Measure the caption against the visible region even when the table itself scrolls. */
	@media screen {
		:where(.table-block) :global(.so-table__scroll) {
			container: table-window / inline-size;
		}
		:where(.table-block) :global(.so-table__caption) {
			position: sticky;
			inset-inline: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
		:where(.table-block) :global(.so-table__cell-link) {
			display: inline-block;
			min-inline-size: 44px;
			min-block-size: 44px;
			align-content: center;
		}
		/* Give the pinned names the same type as the column headings in a narrow rail. */
		@container table-window (width < 16rem) {
			.table-block :global(:where(.so-table__row-head)) {
				font-size: var(--so-text-small-size);
				line-height: var(--so-text-small-line-height);
			}
		}
	}
</style>
