<script>
	/**
	 * Quantity and availability above the last rule of the order. The store handles the cart and the result.
	 * An optional delivery note sits below the controls and can link to the full terms.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		note = '',
		noteLink = null,
		so_text,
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
			rootClass={so_o?.purchase} quantityClass={so_o?.quantity}
			buttonClass={so_o?.button} stockClass={so_o?.stock}
		/>
		{#if shop.product && has(note)}
			<p class={['product-purchase__note', so_o?.note]}>
				<SoLink link={noteLink} appearance="link" data-so-text={so_text?.('note')}>{note}</SoLink>
			</p>
		{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-purchase:where(:empty) {
		display: none;
	}
	.product-purchase {
		min-width: 0;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.product-purchase__note {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		margin-block-start: var(--so-space-md);
		padding-block-start: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.product-purchase__note) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	.product-purchase :global(div:where(.shop-buy__quantity)) {
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.product-purchase :global(:where(.shop-buy__quantity) input) {
		padding: 0;
		font-variant-numeric: tabular-nums;
	}
	.product-purchase :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.9;
		background: color-mix(in srgb, currentColor 7%, transparent);
		cursor: not-allowed;
	}
	.product-purchase :global(:where(.shop-buy__quantity) button:where(:focus-visible)),
	.product-purchase :global(:where(.shop-buy__quantity) input:where(:focus-visible)) {
		outline-offset: -3px;
	}
	@media (hover: hover) {
		.product-purchase :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
</style>
