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
		variant_layout = 'default',
		quantityLabel = '',
		buttonLabel = '',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', `product-purchase--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase showQuantity={showQuantity && shop.state !== 'sold-out' && shop.state !== 'unsupported' && shop.state !== 'missing'} {quantityLabel} {buttonLabel} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-purchase {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	/* The stock line small and muted, the quantity a square box, the button the theme's primary across the rest of the row. */
	/* design-lint-allow selector-weight: the runtime purchase rules weigh a class and its scoping class, so these name the block too */
	.product-purchase :global(.shop-buy__stock),
	.product-purchase :global(.shop-buy__result) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
	/* design-lint-allow selector-weight: as above */
	.product-purchase :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
	}
	/* A block outside its product or without any choices takes no space on the page. */
	:global(:where(html:not([data-so-editing]))) .product-purchase:where(:not(:has(> :global(*)))) {
		display: none;
	}
	:where(.product-purchase) :global(.shop-buy__button) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.product-purchase) :global(.shop-buy__quantity) {
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 56%, transparent);
	}
	.product-purchase :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.78;
	}
	:where(.product-purchase) :global(.shop-buy__quantity input) {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	/* design-lint-allow selector-weight: the runtime gives the button a fixed starting width */
	.product-purchase--layout-stacked :global(.shop-buy__button) {
		flex-basis: 100%;
	}
	:where(.product-purchase) :global(.shop-buy__button:where(:disabled)) {
		cursor: default;
	}
</style>
