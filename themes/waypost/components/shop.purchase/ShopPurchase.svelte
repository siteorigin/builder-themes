<script>
	/**
	 * The product's selected options determine its price and stock. The store supplies both, the quantity
	 * stepper and the button. An optional note beneath can explain delivery or collection.
	 */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		note = '',
		so_text,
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
			<ShopPurchase
				{showQuantity}
				quantityLabel={quantityLabel?.trim()}
				buttonLabel={buttonLabel?.trim()}
				rootClass={so_o?.purchase}
				quantityClass={['product-purchase__quantity', so_o?.quantity]}
				buttonClass={['product-purchase__buy', so_o?.button]}
				stockClass={so_o?.stock}
			/>
			{#if has(note)}<p class={['product-purchase__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.product-purchase {
		min-inline-size: 0;
	}
	.product-purchase__note {
		margin-block-start: var(--so-space-sm);
		max-inline-size: 52ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	.product-purchase :global(button:where(.product-purchase__buy)) {
		min-block-size: 44px;
		overflow-wrap: anywhere;
		white-space: normal;
	}
	.product-purchase :global(button:where(.product-purchase__buy:disabled)) {
		cursor: default;
	}
	.product-purchase :global(div:where(.product-purchase__quantity)) {
		max-inline-size: 100%;
	}
	.product-purchase :global(div:where(.product-purchase__quantity)) :global(input) {
		min-inline-size: 3ch;
		font-variant-numeric: tabular-nums;
		/* design-lint-allow literal-font-size: keep the page at its chosen zoom on phones */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.product-purchase :global(div:where(.product-purchase__quantity)) :global(:where(button, input):where(:focus-visible)) {
		outline-offset: -4px;
	}
</style>
