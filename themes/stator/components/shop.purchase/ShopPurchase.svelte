<script>
	/**
	 * Add to cart, plain: the stock of the options chosen in the Product details section around it, a quantity (unless
	 * it is turned off) and the button that adds them to the cart, with the site's own words wherever a label is left
	 * empty. Outside that section it tells the editor where it belongs and shows visitors nothing. It keeps the contract
	 * and carries no design: redesign it in the theme's own language.
	 */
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
		<ShopPurchase {showQuantity} {quantityLabel} {buttonLabel} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.product-purchase {
		min-width: 0;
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
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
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
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -3px;
	}
	/* On a dark band the quiet text is a softer shade of the band's own text; the controls keep their light surfaces. */
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-options__legend),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-buy__stock),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-buy__result),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-price__was),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__sort > label),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__legend),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__price label),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__count),
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__option > span) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-options__chosen) {
		color: var(--so-color-on-inverse);
	}
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__group) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where([class*='--tone-inverse']) .product-purchase :global(.shop-filters__wrong) {
		color: var(--so-color-error-on-inverse);
	}
</style>
