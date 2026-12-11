<script>
	/**
	 * Add to cart, Cruet's order line: the stock of the options chosen in the Product details section around it as a small
	 * caption, a quantity (unless it is turned off) in a ruled rectangle, and the rust button that adds them to the cart,
	 * with the site's own words wherever a label is left empty. Outside that section it tells the editor where it belongs
	 * and shows visitors nothing.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase {showQuantity} {quantityLabel} {buttonLabel} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* The runtime's rules weigh two classes, so these repeat the class to match them, inside the block's own :where(). */
	/* design-lint-allow selector-weight: the runtime buy row's rules weigh two classes, so these repeat the class to match */
	:where(.product-purchase) :global(.shop-buy__stock.shop-buy__stock) {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* design-lint-allow selector-weight: matches the runtime buy row's weight */
	:where(.product-purchase) :global(.shop-buy__quantity.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* design-lint-allow selector-weight: matches the runtime buy row's weight */
	:where(.product-purchase) :global(.shop-buy__result.shop-buy__result) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
