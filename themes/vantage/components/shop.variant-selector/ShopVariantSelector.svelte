<script>
	/**
	 * Variant selector, plain: the options of the product in the Product details section around it, one group per
	 * option, as buttons, dropdowns or swatches (the Options as choice, also a modifier class for the theme to design).
	 * Sold-out and unavailable values say so. Outside that section it tells the editor where it belongs and shows
	 * visitors nothing. It keeps the contract and carries no design: redesign it in the theme's own language.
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
	{#if shop}
		<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
