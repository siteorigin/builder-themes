<script>
	/**
	 * Product price: the price of the options chosen in the product around it. Rondo: drawn
	 * by the Builder's shop pieces on the theme's tokens (square corners, ink edges, hairlines), so it needs no look of its own.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', so_o?.root, className]} id={so_id}>
	{#if shop}<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />{:else}<ShopHint needs="Product details" />{/if}
</div>
