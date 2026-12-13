<script>
	/** Stock and quantity for the selected variant, with the shop’s Add to cart action. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shop?.product || so_editing}
<div class={['product-purchase', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim() || ''} buttonLabel={buttonLabel?.trim() || ''} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's purchase row: a squared quantity stepper beside the primary button, the stock line above it small and in
	 * Archivo. The runtime draws the controls on the theme's tokens: 3px corners, a hairline edge, 44px targets.
	 */
	.product-purchase { max-width: 32rem; }
	:where(.product-purchase) :global(.shop-buy__stock) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); letter-spacing: var(--so-text-eyebrow-tracking); color: color-mix(in srgb, currentColor 86%, transparent); }
	:where(.product-purchase) :global(.shop-buy__quantity) { font-family: var(--so-text-h3-family); }
	:where(.product-purchase) :global(.shop-buy__quantity) { border-color: color-mix(in srgb, currentColor 60%, transparent); }
	:where(.product-purchase) :global(.shop-buy__quantity input) { font-variant-numeric: tabular-nums; }
	.product-purchase :global(button:where(.shop-buy__button)) { min-width: 0; white-space: normal; }
	.product-purchase :global(:where(.shop-buy__quantity) button:where(:disabled)) { opacity: 0.76; }
	@media (hover: hover) {
		.product-purchase :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) { background: color-mix(in srgb, currentColor 12%, transparent); }
	}
</style>
