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

{#if !shop}
	<ShopHint needs="Product details" />
{:else if shop.hasChoices}
	<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
		<ShopOptions
			presentation={variant_presentation}
			rootClass={so_o?.options}
			groupClass={so_o?.group}
			legendClass={so_o?.legend}
			optionClass={so_o?.option}
			swatchClass={so_o?.swatch}
		/>
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime scopes these controls, so the block class leads */
	.variant-selector {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(.shop-options) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.variant-selector :global(.shop-options__legend) {
		max-inline-size: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.variant-selector :global(.shop-options__chosen) {
		text-transform: none;
		letter-spacing: 0;
		font-size: var(--so-text-small-size);
	}
	.variant-selector :global(.shop-options__value),
	.variant-selector :global(.shop-options__select) {
		min-inline-size: 0;
		max-inline-size: 100%;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 65%, transparent);
		padding: var(--so-space-xs) var(--so-space-md);
	}
	.variant-selector :global(.shop-options__select) {
		inline-size: 100%;
	}
	.variant-selector :global(.shop-options__select option) {
		color: var(--so-color-text);
		background-color: var(--so-color-background);
	}
	.variant-selector :global(.shop-options__value) {
		min-block-size: 3rem;
		min-inline-size: min(3rem, 100%);
		flex-wrap: wrap;
	}
	.variant-selector :global(.shop-options__value:has(input:checked)) {
		background-color: color-mix(in srgb, currentColor 7%, transparent);
		border-color: currentColor;
	}
	.variant-selector :global(.shop-options__value:has(input:focus-visible)) {
		outline: 2px dashed currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.variant-selector :global(.shop-options__swatch) {
		flex: none;
		border-radius: var(--so-radius-sm);
	}
	@media (forced-colors: active) {
		.variant-selector :global(.shop-options__value:has(input:checked)) {
			border: 3px double Highlight;
		}
	}
</style>
