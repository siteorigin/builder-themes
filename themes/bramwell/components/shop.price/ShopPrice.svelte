<script>
	/**
	 * The live price in tabular figures, with the regular price and the selling unit on the same line
	 * while they fit. Keep the unit with its price when a product combination is unavailable.
	 */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		unit = '',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', so_o?.root, className]} id={so_id}>
	{#if shop}
		{#if shop.variant?.price}
			<ShopPrice money={shop.variant.price} compareAt={shop.variant.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
			{#if has(unit)}<span class={['product-price__unit', so_o?.unit]} data-so-text={so_text?.('unit')}>{unit}</span>{/if}
		{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-price:where(:empty) {
		display: none;
	}
	.product-price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.product-price :global(s:where(.shop-price__was)) {
		color: inherit;
	}
	.product-price__unit {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
</style>
