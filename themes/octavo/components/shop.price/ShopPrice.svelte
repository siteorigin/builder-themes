<script>
	/**
	 * Product price: the price of the options chosen in the Product details section around it, with the regular
	 * price struck through beside it while they are on sale (unless that is turned off). Outside that section it tells
	 * the editor where it belongs and shows visitors nothing.
	 * The move: a tabular sans price at heading size, the regular price struck through beside it in muted body
	 * size.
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
	.product-price {
		--so-shop-price-muted: var(--so-color-muted);
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-price :global(.shop-price) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-price :global(.shop-price__was) {
		color: var(--so-shop-price-muted);
		font-size: var(--so-text-body-size);
	}
</style>
