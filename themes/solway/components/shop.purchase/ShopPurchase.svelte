<script>
	/**
	 * The stock message, quantity and order use the variant chosen in the enclosing product.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		variant_layout = 'auto',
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
		<ShopPurchase {showQuantity} quantityLabel={quantityLabel.trim()} buttonLabel={buttonLabel.trim()} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-purchase {
		min-width: 0;
		width: 100%;
	}
	.product-purchase :global(div:where(.shop-buy__quantity)) {
		border-color: color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
	}
	.product-purchase :global(div:where(.shop-buy__quantity) button) {
		color: inherit;
		font-size: var(--so-text-lead-size);
	}
	.product-purchase :global(div:where(.shop-buy__quantity) input) {
		font-variant-numeric: tabular-nums;
	}
	.product-purchase :global(div:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.82;
	}
	.product-purchase :global(div:where(.shop-buy__quantity) :where(input:focus-visible, button:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -3px;
	}
	.product-purchase :global(button:where(.shop-buy__button)) {
		min-height: max(44px, 3rem);
		width: 100%;
	}
	.product-purchase :global(button:where(.shop-buy__button:disabled)) {
		cursor: default;
	}
	@media (hover: hover) {
		.product-purchase :global(div:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background-color: color-mix(in srgb, currentColor 8%, transparent);
			border-radius: var(--so-radius-sm);
		}
	}
	.product-purchase:where(.product-purchase--layout-stacked) :global(div:where(.shop-buy__row)) {
		flex-direction: column;
		align-items: start;
	}
	.product-purchase:where(.product-purchase--layout-stacked) :global(button:where(.shop-buy__button)) {
		flex-basis: auto;
	}
</style>
