<script>
	/**
	 * Collection filters: the sorting and filters of the Product grid around it.
	 */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		variant_layout = 'stacked',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

<div class={['collection-filters', `collection-filters--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if grid?.canSort}<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />{:else}<ShopHint needs="Product grid (showing a collection)" />{/if}
</div>

<style>
	.collection-filters {
		min-width: 0;
	}
	.collection-filters:where(:has(:global(.shop-filters:empty))) {
		display: none;
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.collection-filters) {
		:scope:where(.collection-filters--layout-row) :global(:where(.shop-filters)) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
			align-items: start;
		}
		:scope :global(:where(.shop-filters__sort select, .shop-filters__price input, .shop-filters__price label)) {
			min-width: 0;
			max-width: 100%;
		}
		:scope :global(:where(.shop-filters__sort option)) {
			color: var(--so-color-text);
			background: var(--so-color-surface);
		}
		/* The whole label is a target, including the count at the end. */
		:scope :global(:where(.shop-filters__option)) {
			min-block-size: 44px;
			cursor: pointer;
		}
		:scope :global(:where(.shop-filters__option input)) {
			flex-shrink: 0;
			width: 1.25em;
			height: 1.25em;
			margin: 0;
			color: inherit;
			accent-color: currentColor;
		}
		:scope :global(:where(.shop-filters__option:has(:disabled))) {
			cursor: default;
		}
		:scope :global(:where(.shop-filters__count)) {
			margin-inline-start: auto;
			font-variant-numeric: tabular-nums;
		}
	}
</style>
