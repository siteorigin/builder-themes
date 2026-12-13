<script>
	/** The amount and any previous price are always the store's. A unit belongs to this particular product. */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		unit = '',
		variant_size = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', `product-price--size-${variant_size}`, so_o?.root, className]} id={so_id}>
	{#if !shop}
		<ShopHint needs="Product details" />
	{:else if shop.variant?.price}
		<ShopPrice money={shop.variant.price} compareAt={shop.variant.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
		{#if has(unit)}<span class={['product-price__unit', so_o?.unit]} data-so-text={so_text?.('unit')}>{unit}</span>{/if}
	{/if}
</div>

<style>
	.product-price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		min-width: 0;
		font-family: var(--so-text-price-family, var(--so-text-body-family));
		font-size: var(--so-text-price-size, var(--so-text-lead-size));
		line-height: var(--so-text-price-line-height, var(--so-text-lead-line-height));
		font-weight: var(--so-text-price-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-price-tracking, var(--so-text-lead-tracking));
		font-variant-numeric: tabular-nums;
	}
	.product-price:where(:empty) {
		display: none;
	}
	.product-price:where(.product-price--size-large) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.product-price__unit {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
