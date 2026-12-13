<script>
	/**
	 * The current price and, when it is higher, the original price of the chosen variant.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		variant_layout = 'standard',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', `product-price--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-price {
		min-width: 0;
		width: 100%;
	}
	.product-price :global(span:where(.shop-price)) {
		max-width: 100%;
		font-variant-numeric: tabular-nums;
		line-height: var(--so-text-h3-line-height);
	}
	.product-price :global(span:where(.shop-price__now)),
	.product-price :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		overflow-wrap: anywhere;
	}
	.product-price :global(s:where(.shop-price__was)) {
		font-size: var(--so-text-small-size);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	.product-price:where(.product-price--layout-large) {
		font-size: var(--so-text-h3-size);
	}
</style>
