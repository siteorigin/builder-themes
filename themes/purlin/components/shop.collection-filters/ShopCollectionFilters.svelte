<script>
	/** Sorting and availability controls for the surrounding collection. */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

{#if (grid?.canSort && (showSort || showFilters)) || so_editing}
<div class={['collection-filters', so_o?.root, className]} id={so_id}>
	{#if grid?.canSort}
		<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />
	{:else}
		<ShopHint needs="Product grid (showing a collection)" />
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's filters: sort and filter groups as plain stacked fields, each group's name in small uppercase
	 * Archivo, with a full row to tap beside each checkbox.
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
	.collection-filters :global(label:where(.shop-filters__option)) { min-height: 44px; cursor: pointer; }
	:where(.collection-filters) :global(.shop-filters__option input) { flex: none; width: 1.25rem; height: 1.25rem; accent-color: currentColor; }
	:where(.collection-filters) :global(.shop-filters__sort select) { min-width: 0; max-width: 100%; }
	:where(.collection-filters) :global(.shop-filters__sort option) { background: var(--so-color-surface); color: var(--so-color-text); }
</style>
