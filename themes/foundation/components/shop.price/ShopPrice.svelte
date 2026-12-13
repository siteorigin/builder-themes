<script>
	/**
	 * Product price: the price of the options chosen in the product around it.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		variant_size = 'body',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', `product-price--size-${variant_size}`, so_o?.root, className]} id={so_id}>
	{#if shop}<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />{:else}<ShopHint needs="Product details" />{/if}
</div>

<style>
	.product-price {
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}
	.product-price:where(.product-price--size-lead) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.product-price:where(.product-price--size-large) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-price :global(:where(.shop-price)) {
		max-width: 100%;
	}
</style>
