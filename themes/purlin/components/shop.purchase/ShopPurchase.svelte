<script>
	/**
	 * Add to cart, plain: the stock of the options chosen in the Product details section around it, a quantity (unless
	 * it is turned off) and the button that adds them to the cart, with the site's own words wherever a label is left
	 * empty. Outside that section it tells the editor where it belongs and shows visitors nothing. It keeps the contract
	 * and carries no design: redesign it in the theme's own language.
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
	/*
	 * Purlin's purchase row: a squared quantity stepper beside the primary button, the stock line above it small and in
	 * Space Grotesk. The runtime draws the controls on the theme's tokens: 3px corners, a hairline edge, 44px targets.
	 */
	.product-purchase { max-width: 32rem; }
	:where(.product-purchase) :global(.shop-buy__stock) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); letter-spacing: var(--so-text-eyebrow-tracking); color: var(--so-color-muted); }
	:where(.product-purchase) :global(.shop-buy__quantity) { font-family: var(--so-text-h3-family); }
</style>
