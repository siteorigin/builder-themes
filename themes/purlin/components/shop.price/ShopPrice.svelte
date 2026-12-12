<script>
	/**
	 * Product price, plain: the price of the options chosen in the Product details section around it, with the regular
	 * price struck through beside it while they are on sale (unless that is turned off). Outside that section it tells
	 * the editor where it belongs and shows visitors nothing. It keeps the contract and carries no design: redesign it in
	 * the theme's own language.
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
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/*
	 * Purlin's price: Space Grotesk at the size of a card heading, figures on tabular digits (the runtime's), the
	 * regular price struck through beside it in the body size and the muted colour.
	 */
	.product-price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	:where(.product-price) :global(.shop-price__was) { font-size: var(--so-text-body-size); }
</style>
