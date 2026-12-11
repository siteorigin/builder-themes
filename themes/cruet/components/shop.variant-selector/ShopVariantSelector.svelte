<script>
	/**
	 * Variant selector, Cruet's option rows: the options of the product in the Product details section around it, one group
	 * per option, as ruled rectangular buttons, dropdowns or square swatches (the Options as choice, also a modifier
	 * class), each group headed by a small tracked caption. Sold-out and unavailable values say so. Outside that section
	 * it tells the editor where it belongs and shows visitors nothing.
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
	/* The runtime's rules weigh two classes, so these repeat the class to match them, inside the block's own :where(). */
	/* design-lint-allow selector-weight: the runtime options' rules weigh two classes, so these repeat the class to match */
	:where(.variant-selector) :global(.shop-options__legend.shop-options__legend) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* design-lint-allow selector-weight: matches the runtime options' weight */
	:where(.variant-selector) :global(.shop-options__chosen.shop-options__chosen) {
		text-transform: none;
		letter-spacing: 0;
	}
	/* design-lint-allow selector-weight: matches the runtime options' weight */
	:where(.variant-selector) :global(.shop-options__value.shop-options__value), :where(.variant-selector) :global(.shop-options__select.shop-options__select) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: matches the runtime options' weight */
	:where(.variant-selector) :global(.shop-options__swatch.shop-options__swatch) {
		border-radius: var(--so-radius-sm);
	}
</style>
