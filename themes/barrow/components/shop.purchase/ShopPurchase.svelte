<script>
	/** Keep the active variant's stock, quantity and action together, then answer the delivery question. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		variant_layout = 'default',
		slot_after = undefined,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', `product-purchase--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase
			showQuantity={showQuantity && shop.state !== 'sold-out'}
			quantityLabel={quantityLabel.trim()}
			buttonLabel={buttonLabel.trim()}
			rootClass={so_o?.purchase}
			quantityClass={so_o?.quantity}
			buttonClass={so_o?.button}
			stockClass={so_o?.stock}
		/>
		{#if slot_after}<div class="product-purchase__after">{@render slot_after()}</div>{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-purchase {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-xs);
	}
	/* A full line for each control, even in a wide column. Flex basis keeps the button free to wrap. */
	.product-purchase:where(.product-purchase--layout-stacked) {
		--buy-button-basis: 100%;
	}
	:where(.product-purchase--layout-stacked) :global(.shop-buy__button) {
		flex-basis: 100%;
	}
	.product-purchase__after {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-muted));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.product-purchase__after) > :global(p) {
		max-width: 34em;
	}
</style>
