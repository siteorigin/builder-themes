<script>
	/**
	 * Add to cart: the stock of the options chosen in the Product details section around it, a quantity (unless it is
	 * turned off) and the button that adds them to the cart, with the site's own words wherever a label is left empty.
	 * Outside that section it tells the editor where it belongs and shows visitors nothing. Mullion sets the stock line small
	 * and muted, the quantity as a square box and the button as the theme's primary.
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
	.product-purchase {
		--product-purchase-muted: var(--so-color-muted);
	}
	:where(.so-surface--inverse, [class*='--tone-inverse']) .product-purchase {
		--product-purchase-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}

	/* The stock line small and muted, the quantity a square box, the button the theme's primary across the rest of the row. */
	/* design-lint-allow selector-weight: the runtime purchase rules weigh a class and its scoping class, so these name the block too */
	.product-purchase :global(.shop-buy__stock),
	.product-purchase :global(.shop-buy__result) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-purchase-muted);
	}
	/* design-lint-allow selector-weight: as above */
	.product-purchase :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
	}
</style>
