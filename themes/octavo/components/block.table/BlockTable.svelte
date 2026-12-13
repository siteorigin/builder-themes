<script>
	/**
	 * Table block, Octavo: a typeset table with no heading or section of its own.
	 * The one strong move: sans figures in tabular widths, one heavy rule under the header row and a hairline between
	 * rows, scrolling inside itself when it is wider than its column. Its Compact option tightens the cells.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		source = '',
		sourceLink = null,
		rowHeaders = false,
		variant_density = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(table?.columns) || so_editing}
	<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
		{#if has(source)}
			<p data-so-text={so_text?.('source')} class={['table-block__source', so_o?.source]}>
				{#if has(sourceLink)}
					<SoLink link={sourceLink} appearance="link" class="table-block__credit">{source}</SoLink>
				{:else}
					{source}
				{/if}
			</p>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Set in the metadata family at a reading size; the runtime Table draws the rules and reads its padding from here. */
	.table-block {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.table-block:where(.table-block--density-open) {
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-lg);
		font-size: var(--so-text-body-size);
	}
	.table-block__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-inline-size: 48em;
		margin-block-start: var(--so-space-md);
	}
	:where(.table-block__source) :global(.table-block__credit) {
		display: inline-block;
		max-inline-size: 100%;
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
	}

	/* Links in cells can also be part of a sentence. Keep them in line with surrounding text. */
	@media screen {
		:where(.table-block) :global(:where(td, th) > a.so-link:where(:only-child)) {
			display: inline-block;
			min-block-size: 1.5rem;
			min-inline-size: 1.5rem;
			align-content: center;
		}
	}
	@media screen and (pointer: coarse) {
		:where(.table-block) :global(:where(td, th) > a.so-link:where(:only-child)) {
			min-block-size: 2.75rem;
			min-inline-size: 2.75rem;
		}
	}
</style>
