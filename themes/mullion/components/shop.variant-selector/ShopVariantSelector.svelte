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
		--variant-selector-muted: var(--so-color-muted);
	}
	:where(.so-surface--inverse, [class*='--tone-inverse']) .variant-selector {
		--variant-selector-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}

	/* Each option's name in small medium type over its values, the chosen one set off by a heavier edge. */
	/* design-lint-allow selector-weight: the runtime option rules weigh a class and its scoping class, so these name the block too */
	.variant-selector :global(.shop-options__legend) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--variant-selector-muted);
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
</style>
