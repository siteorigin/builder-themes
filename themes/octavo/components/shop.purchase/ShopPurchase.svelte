<script>
	/**
	 * Add to cart: the stock of the options chosen in the Product details section around it, a quantity (unless
	 * it is turned off) and the button that adds them to the cart, with the site's own words wherever a label is left
	 * empty. Outside that section it tells the editor where it belongs and shows visitors nothing.
	 * The move: stock in muted small sans, a hairline quantity box and the theme's one primary button; nothing
	 * rounded.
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
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', so_o?.root, className]} id={so_id}>
	{#if shop?.product}
		<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim()} buttonLabel={buttonLabel?.trim()} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
		{#if has(note)}
			<p data-so-text={so_text?.('note')} class={['product-purchase__note', so_o?.note]}>{note}</p>
		{/if}
	{:else if !shop}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-purchase :global(.shop-buy__stock) {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-purchase :global(.shop-buy__result) {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-purchase :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}

	.product-purchase__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-surface-ink, var(--so-color-muted));
		max-inline-size: 44em;
		margin-block-start: var(--so-space-sm);
	}

	.product-purchase :global(.shop-buy),
	.product-purchase :global(.shop-buy__row),
	.product-purchase :global(.shop-buy__button) {
		max-inline-size: 100%;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(.shop-buy) {
		inline-size: 100%;
	}
	.product-purchase :global(.shop-buy__quantity) {
		max-inline-size: 100%;
		flex-wrap: wrap;
	}
	.product-purchase :global(.shop-buy__quantity button),
	.product-purchase :global(.shop-buy__quantity input) {
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		font-size: var(--so-text-body-size);
	}
	.product-purchase :global(.shop-buy__quantity button:disabled) {
		opacity: 0.65;
	}
	.product-purchase :global(.shop-buy__button) {
		white-space: normal;
		text-wrap: balance;
	}

	.product-purchase {
		min-inline-size: 0;
		max-inline-size: 100%;
		inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-purchase:where(:empty) {
		display: none;
	}
</style>
