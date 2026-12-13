<script>
	/** The runtime checks stock, announces price changes and adds the selected option to the cart. */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround, shopOn } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		note = '',
		so_text,
		variant_layout = 'inline',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shopOn && (shop || so_editing)}
<div class={['product-purchase', `product-purchase--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase {showQuantity} quantityLabel={quantityLabel.trim()} buttonLabel={buttonLabel.trim()} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
		{#if shop.product && has(note)}<p data-so-text={so_text?.('note')} class={['product-purchase__note', so_o?.note]}>{note}</p>{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	.product-purchase {
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.product-purchase:where(:empty) {
		display: none;
	}
	.product-purchase--layout-stacked :global(button:where(.shop-buy__button)) {
		flex-basis: 100%;
	}

	.product-purchase :global(div:where(.shop-buy__row)) {
		align-items: center;
	}
	.product-purchase :global(div:where(.shop-buy__quantity)) {
		min-width: 0;
		max-width: 100%;
		border-radius: var(--so-radius-button);
	}
	.product-purchase :global(:where(.shop-buy__quantity) input) {
		min-width: 0;
		width: max(3em, 44px);
		font-variant-numeric: tabular-nums;
	}
	.product-purchase :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.72;
	}
	.product-purchase :global(:where(.shop-buy__quantity) :is(button, input):where(:focus-visible)),
	.product-purchase :global(button:where(.shop-buy__button:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.product-purchase :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
		}
	}
	.product-purchase__note {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
