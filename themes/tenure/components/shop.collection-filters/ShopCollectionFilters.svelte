<script>
	/**
	 * Collection filters: the sorting and Shopify's own filters, with their counts, of the collection the Product grid
	 * around it shows, each turned on or off on its own, and a button to clear what is chosen, drawn by the runtime on
	 * the theme's tokens (square fields, hairlines, labels above). A hairline under the filters separates them from the
	 * products. Outside a grid of a collection it tells the editor where it belongs and shows visitors nothing.
	 */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

<div class={['collection-filters', so_o?.root, className]} id={so_id}>
	{#if grid?.canSort}
		<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />
	{:else}
		<ShopHint needs="Product grid (showing a collection)" />
	{/if}
</div>

<style>
	.collection-filters {
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.collection-filters:not(:has(.shop-filters))) {
		padding-block-end: 0;
		border-block-end: 0;
	}
</style>
