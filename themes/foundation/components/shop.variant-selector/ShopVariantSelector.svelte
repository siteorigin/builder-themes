<script>
	/**
	 * Variant selector: the options of the product around it.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		variant_layout = 'wrap',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, `variant-selector--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />{:else}<ShopHint needs="Product details" />{/if}
</div>

<style>
	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.variant-selector) {
		:scope :global(:where(.shop-options__value)) {
			min-block-size: 46px;
			min-inline-size: 46px;
			max-inline-size: 100%;
			overflow-wrap: anywhere;
		}
		:scope :global(:where(.shop-options__name, .shop-options__legend, .shop-options__select)) {
			min-width: 0;
			max-width: 100%;
		}
		:scope :global(:where(.shop-options__select)) {
			width: 100%;
		}
		:scope :global(:where(.shop-options__select option)) {
			color: var(--so-color-text);
			background: var(--so-color-surface);
		}
		:scope :global(:where(.shop-options__value:has(input:focus-visible))) {
			outline-color: currentColor;
		}

		:scope:where(.variant-selector--layout-stacked) :global(:where(.shop-options__value)) {
			flex: 1 0 100%;
		}
		:scope :global(:where(.shop-options__swatch)) {
			flex-shrink: 0;
		}
	}
</style>
