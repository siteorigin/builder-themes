<script>
	/**
	 * Variant selector: the options of the product in the Product details section around it, one group per option, as
	 * buttons, dropdowns or swatches (the Options as choice, also a modifier class). Sold-out and unavailable values say so.
	 * Outside that section it tells the editor where it belongs and shows visitors nothing. Mullion names each option in
	 * small medium type over its values, which are square boxes, the chosen one on a heavier edge.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.variant-selector {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	/* Each option's name in small medium type over its values, the chosen one set off by a heavier edge. */
	/* design-lint-allow selector-weight: the runtime option rules weigh a class and its scoping class, so these name the block too */
	.variant-selector :global(.shop-options__legend) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: inherit;
		opacity: 0.78;
	}
	/* design-lint-allow selector-weight: as above */
	.variant-selector :global(.shop-options__value),
	.variant-selector :global(.shop-options__select) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: swatches are squares too */
	.variant-selector :global(.shop-options__swatch) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: the dropdown on the page's own field ground */
	.variant-selector :global(.shop-options__select) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* A block outside its product or without any choices takes no space on the page. */
	:global(:where(html:not([data-so-editing]))) .variant-selector:where(:not(:has(> :global(*)))) {
		display: none;
	}
	:where(.variant-selector) :global(.shop-options__value),
	:where(.variant-selector) :global(.shop-options__legend),
	:where(.variant-selector) :global(.shop-options__select) {
		max-width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* design-lint-allow selector-weight: the radio inside the runtime label needs a 44px target inside its border */
	.variant-selector :global(.shop-options__value) {
		min-width: 46px;
		min-height: 46px;
		flex-wrap: wrap;
	}
	:where(.variant-selector) :global(.shop-options__select) {
		width: 100%;
	}
	/* design-lint-allow selector-weight: override the runtime's fixed colour on a dark ground */
	.variant-selector :global(.shop-options__value:where(:focus-within)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	/* Native menu buttons can ignore their minimum height on WebKit. */
	/* design-lint-allow selector-weight: the runtime sets the field's background and padding on a scoped class */
	.variant-selector :global(.shop-options__select) {
		appearance: none;
		min-height: 44px;
		padding-inline-end: calc(var(--so-space-md) + 1.5rem);
		background-image: conic-gradient(from -45deg at 50% 100%, currentColor 90deg, transparent 0);
		background-position: calc(100% - var(--so-space-md)) 50%;
		background-size: 12px 6px;
		background-repeat: no-repeat;
	}
	/* design-lint-allow selector-weight: place that same arrow at the other end in right-to-left text */
	.variant-selector :global(.shop-options__select:where(:dir(rtl))) {
		background-position: var(--so-space-md) 50%;
	}
	@media (forced-colors: active) {
		/* design-lint-allow selector-weight: restore the browser's arrow in forced colours */
		.variant-selector :global(.shop-options__select) {
			appearance: auto;
			background-image: none;
		}
	}
</style>
