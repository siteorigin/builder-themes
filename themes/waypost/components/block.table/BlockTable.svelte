<script>
	/** The runtime Table handles cell links, row and group headings, scrolling and print. */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = 'Example prices per person',
		table,
		rowHeaders = false,
		variant_density = 'default',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Browsers can stop scrolling when only the first letters of a focused link show.
	// Keep the whole link and its focus outline clear of the pinned row heading.
	function reveal(event) {
		const region = event.currentTarget;
		if (region.scrollWidth <= region.clientWidth || !event.target.closest('td')) return;
		const head = region.querySelector('th[scope="row"]');
		const pinned = head && getComputedStyle(head).position === 'sticky' ? head.getBoundingClientRect().width : 0;
		const rtl = getComputedStyle(region).direction === 'rtl';
		const box = region.getBoundingClientRect();
		const link = event.target.getBoundingClientRect();
		const left = box.left + (rtl ? 0 : pinned) + 5;
		const right = box.right - (rtl ? pinned : 0) - 5;
		if (link.left < left) region.scrollLeft += link.left - left;
		else if (link.right > right) region.scrollLeft += link.right - right;
	}
</script>

{#if has(table?.columns) && has(table?.rows) || so_editing}
	<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<SoTable {table} {caption} onfocusin={reveal} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} groupHeadClass={so_o?.rowHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}
<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. The runtime Table draws the ruled table itself, on the theme's tokens. */
	.table-block {
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.table-block:where(.table-block--density-roomy) {
		--so-table-cell-padding-block: var(--so-space-lg);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	/* Keep the table's name within its visible width as wide rows move beneath it. */
	@media screen {
		:where(.table-block) :global(.so-table__scroll) {
			container-type: inline-size;
		}
		:where(.table-block) :global(.so-table__caption) {
			position: sticky;
			inset-inline-start: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
	}
</style>
