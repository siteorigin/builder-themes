<script>
	/** The current price in the display face, with a small field for the sale price. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		variant_size = 'default',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', variant_size === 'display' && 'product-price--display', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-price {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.product-price:where(.product-price--display) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.product-price) :global(.shop-price) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-price :global(s:where(.shop-price__was)) {
		color: inherit;
		text-decoration-thickness: 0.1em;
		text-decoration-color: currentColor;
	}
	.product-price :global(span:where(.shop-price__now--sale)) {
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		padding-inline: var(--so-space-xs);
	}
</style>
