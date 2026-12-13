<script>
	/** Current price and, on sale, the previous price. Both follow the chosen options. */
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
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.product-price {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* Prices are tabular figures, the current one first and the struck regular price quiet beside it. */
	.product-price :global(.shop-price) {
		gap: 2px var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.product-price :global(.shop-price__now) { font-weight: inherit; }
	.product-price :global(.shop-price__was) {
		font-family: var(--so-text-body-family);
		letter-spacing: normal;
		color: var(--so-color-muted);
		font-size: var(--so-text-body-size);
	}
	:where(:global([class*='--tone-inverse'])) .product-price :global(.shop-price__was) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
</style>
