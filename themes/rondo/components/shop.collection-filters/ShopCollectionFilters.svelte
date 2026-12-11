<script>
	/**
	 * Collection filters: the sorting and filters of the Product grid around it. Rondo: drawn
	 * by the Builder's shop pieces on the theme's tokens (square corners, ink edges, hairlines), so it needs no look of its own.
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
	{#if grid?.canSort}<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />{:else}<ShopHint needs="Product grid (showing a collection)" />{/if}
</div>
