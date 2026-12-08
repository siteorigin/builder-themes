<script>
	/**
	 * Broadsheet's Add to cart: a compact order row of three peers, the quantity (unless it is turned off), the stock of
	 * the options chosen in the Product details section around it as a small-caps word, and the button that adds them
	 * to the cart, with the site's own words wherever a label is left empty. In a narrow column the quantity and the
	 * stock share the first line and the button takes the whole second. Outside that section it tells the editor where
	 * it belongs and shows visitors nothing.
	 *
	 * The runtime draws the controls and its own rules weigh more than a block's, so these styles add only what it leaves
	 * to the theme. Its border on the quantity is too faint and weighs more than a block's rules, so while the placement
	 * leaves the Quantity unstyled its resting edge is an outline at 3:1 over it; a Quantity with its own Border (or none)
	 * keeps that, and this steps aside.
	 */
	import { has } from '../runtime/util.js';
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
	/** Whether the placement styles a part itself; the editor's own part markers do not count. */
	const own = (part) => /(^|\s)so-o-/.test(so_o?.[part] ?? '');
</script>

<div class={['product-purchase', !showQuantity && 'product-purchase--no-quantity', !own('quantity') && 'product-purchase--edged', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPurchase {showQuantity} quantityLabel={has(quantityLabel) ? quantityLabel : ''} buttonLabel={has(buttonLabel) ? buttonLabel : ''} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/*
	 * One compact group, the built-in order row's width: beside other blocks in a row it wraps whole onto the next line
	 * when it does not fit, rather than parting the quantity from the button.
	 */
	.product-purchase {
		container: product-purchase / inline-size;
		inline-size: min(100%, 26rem);
		min-width: 0;
		gap: var(--so-space-sm) var(--so-space-md);
	}
	/*
	 * The order row: the runtime's column and its inner row step aside for one grid, so the quantity, the stock and the
	 * button are peers on a line, spaced by the Purchase area's own gap. Narrow, the quantity and the stock share the first line and the button the second; a
	 * retry and what came of adding take whole lines under them.
	 */
	/* design-lint-allow selector-weight: the runtime ShopPurchase lays its box out as a flex column at two classes; a tag and two classes outweighs it by one element, and a placement's part style still wins */
	:where(.product-purchase) :global(div.shop-buy.shop-buy) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas: 'quantity stock' 'button button';
		align-items: center;
		gap: inherit;
	}
	/* design-lint-allow selector-weight: the runtime's inner row is a flex row at two classes; a tag and two classes outweighs it so its quantity and button join the grid */
	:where(.product-purchase) :global(div.shop-buy__row.shop-buy__row) {
		display: contents;
	}
	:where(.product-purchase) :global(.shop-buy__quantity) {
		grid-area: quantity;
	}
	:where(.product-purchase) :global(.shop-buy__stock) {
		grid-area: stock;
	}
	:where(.product-purchase) :global(.shop-buy__button) {
		grid-area: button;
		justify-self: stretch;
		inline-size: auto;
	}
	:where(.product-purchase) :global(.so-btn--secondary:where(.shop-buy > *)),
	:where(.product-purchase) :global(.shop-buy__result) {
		grid-column: 1 / -1;
		justify-self: start;
	}
	@container product-purchase (min-width: 24rem) {
		/* design-lint-allow selector-weight: as above, the runtime's two-class column is outweighed by one element */
		:where(.product-purchase) :global(div.shop-buy.shop-buy) {
			grid-template-columns: auto minmax(0, max-content) minmax(9rem, 1fr);
			grid-template-areas: 'quantity stock button';
		}
	}
	/* Without the quantity, the stock leads the line. */
	/* design-lint-allow selector-weight: as above, the runtime's two-class column is outweighed by one element */
	:where(.product-purchase--no-quantity) :global(div.shop-buy.shop-buy) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'stock' 'button';
	}
	@container product-purchase (min-width: 24rem) {
		/* design-lint-allow selector-weight: as above, the runtime's two-class column is outweighed by one element */
		:where(.product-purchase--no-quantity) :global(div.shop-buy.shop-buy) {
			grid-template-columns: minmax(0, max-content) minmax(9rem, 1fr);
			grid-template-areas: 'stock button';
		}
	}
	/* The stock, a small-caps word in a quieter tone of the ground's ink. */
	:where(.product-purchase) :global(.shop-buy__stock) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	/* The quantity: square, its figures in the label face, and unstyled, its edge at 3:1. */
	:where(.product-purchase--edged) :global(.shop-buy__quantity) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}
	:where(.product-purchase) :global(div.shop-buy__quantity input),
	:where(.product-purchase) :global(div.shop-buy__quantity button) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.product-purchase) :global(.shop-buy__result) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
