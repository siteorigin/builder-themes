<script>
	/** Stock, quantity and an action that follows the availability of the current selection. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		variant_layout = 'row',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', `product-purchase--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase
			{showQuantity}
			quantityLabel={quantityLabel?.trim()}
			buttonLabel={buttonLabel?.trim()}
			rootClass={so_o?.purchase}
			quantityClass={so_o?.quantity}
			buttonClass={so_o?.button}
			stockClass={so_o?.stock}
		/>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.product-purchase {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* Purchase: a mono stock line, a joined quantity stepper, one primary action. */
	.product-purchase :global(.shop-buy) {
		gap: var(--so-space-md);
	}
	.product-purchase :global(.shop-buy__stock) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-purchase :global(.shop-buy__result) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.product-purchase :global(.shop-buy__row) {
		align-items: stretch;
	}
	.product-purchase :global(.shop-buy__quantity) {
		overflow: clip;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
	}
	@media (hover: hover) {
		.product-purchase :global(.shop-buy__quantity button:hover:not(:disabled)) {
			background: var(--so-color-surface-alt);
		}
	}
	.product-purchase :global(.shop-buy__quantity button:focus-visible),
	.product-purchase :global(.shop-buy__quantity input:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: -3px;
	}
	.product-purchase :global(.shop-buy__button:disabled) {
		cursor: default;
		box-shadow: none;
	}
	.product-purchase:where(.product-purchase--layout-stacked) :global(.shop-buy__button) { flex-basis: 100%; }
	:where(:global([class*='--tone-inverse'])) .product-purchase :global(.shop-buy__stock),
	:where(:global([class*='--tone-inverse'])) .product-purchase :global(.shop-buy__result) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
</style>
