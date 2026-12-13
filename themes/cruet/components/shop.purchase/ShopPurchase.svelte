<script>
	/**
	 * Add to cart, Cruet's order line: the stock of the options chosen in the Product details section around it as a small
	 * caption, a quantity (unless it is turned off) in a ruled rectangle, and the rust button that adds them to the cart,
	 * with the site's own words wherever a label is left empty. Outside that section it tells the editor where it belongs
	 * and shows visitors nothing.
	 */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		variant_layout = 'inline',
		quantityLabel = '',
		buttonLabel = '',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if !shop}
	<ShopHint needs="Product details" />
{:else if shop.product}
	<div class={['product-purchase', `product-purchase--${variant_layout}`, so_o?.root, className]} id={so_id}>
		<ShopPurchase
			{showQuantity}
			quantityLabel={has(quantityLabel) ? quantityLabel : ''}
			buttonLabel={has(buttonLabel) ? buttonLabel : ''}
			rootClass={so_o?.purchase}
			quantityClass={so_o?.quantity}
			buttonClass={so_o?.button}
			stockClass={so_o?.stock}
		/>
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime scopes these controls, so the block class leads */
	.product-purchase {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(.shop-buy) {
		inline-size: 100%;
		max-inline-size: 100%;
	}
	.product-purchase :global(.shop-buy__stock),
	.product-purchase :global(.shop-buy__result) {
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-purchase :global(.shop-buy__quantity) {
		max-inline-size: 100%;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 65%, transparent);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.product-purchase :global(.shop-buy__quantity button:disabled) {
		opacity: 1;
		color: color-mix(in srgb, currentColor 76%, transparent);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
	}
	.product-purchase :global(.shop-buy__quantity input) {
		padding-inline: 0;
	}
	.product-purchase :global(.shop-buy__button) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(.shop-buy__button:disabled) {
		opacity: 1;
		background-color: transparent;
		color: inherit;
		border: 1px dashed currentColor;
		box-shadow: none;
	}
	.product-purchase {
		inline-size: 100%;
	}
	.product-purchase--stacked :global(.shop-buy__row) {
		flex-direction: column;
		align-items: flex-start;
	}
	.product-purchase--stacked :global(.shop-buy__button) {
		flex: none;
		align-self: stretch;
	}
</style>
