<script>
	/**
	 * Collection filters, plain: the sorting and Shopify's own filters, with their counts, of the collection the Product
	 * grid around it shows, each turned on or off on its own, and a button to clear what is chosen. Outside a grid of a
	 * collection it tells the editor where it belongs and shows visitors nothing. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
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
	/*
	 * Purlin's filters: sort and filter groups as plain stacked fields, each group's name in small uppercase Space
	 * Grotesk like an eyebrow, the counts muted, squared controls at 44px (the runtime's, on the theme's tokens).
	 */
	.collection-filters { min-width: 0; }
	:where(.collection-filters) :global(.shop-filters__legend) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.collection-filters) :global(.shop-filters__sort label) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); }
</style>
