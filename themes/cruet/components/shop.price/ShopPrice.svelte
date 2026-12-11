<script>
	/**
	 * Product price, Cruet's figure: the price of the options chosen in the Product details section around it, in the menu-item
	 * face with tabular lining numerals, and the regular price struck through beside it while they are on sale (unless
	 * that is turned off). Outside that section it tells the editor where it belongs and shows visitors nothing.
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
	/* design-lint-allow selector-weight: the runtime price's rules weigh two classes, so this repeats the class to match */
	:where(.product-price) :global(.shop-price.shop-price) {
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		font-variant-numeric: lining-nums tabular-nums;
	}
</style>
