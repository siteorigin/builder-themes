<script>
	/** The section’s closing rule separates stock, quantity and the action from the options above. */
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
		<ShopPurchase
			{showQuantity} quantityLabel={quantityLabel.trim()} buttonLabel={buttonLabel.trim()}
			rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock}
		/>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-purchase {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(div:where(.shop-buy)) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-sm);
	}
	.product-purchase :global(p:where(.shop-buy__stock)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		overflow-wrap: anywhere;
	}
	.product-purchase :global(button:where(.shop-buy__button)) {
		min-height: 48px;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(button:where(.shop-buy__button:disabled)) {
		background: transparent;
		color: inherit;
		border: var(--so-space-rule, 2px) dashed currentColor;
		cursor: default;
	}
	.product-purchase :global(div:where(.shop-buy__quantity)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: var(--so-radius-sm);
		font-variant-numeric: tabular-nums;
	}
	.product-purchase :global(div:where(.shop-buy__quantity) input) {
		border-inline: 1px solid currentColor;
		border-radius: 0;
	}
	.product-purchase :global(div:where(.shop-buy__quantity) button:where(:focus-visible)),
	.product-purchase :global(div:where(.shop-buy__quantity) input:where(:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.product-purchase :global(div:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
</style>
