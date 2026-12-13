<script>
	/** Option groups and availability for the selected product. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shop?.product || so_editing}
<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's options: each group's name in small Archivo, the values as squared choices at least 44px tall
	 * (the runtime's), the chosen one ringed in the ink. Dropdowns and swatches follow the same corners.
	 */
	.variant-selector { max-width: 32rem; }
	:where(.variant-selector) :global(.shop-options__legend) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); letter-spacing: var(--so-text-eyebrow-tracking); }
	.variant-selector :global(label:where(.shop-options__value)),
	.variant-selector :global(select:where(.shop-options__select)) { font-family: var(--so-text-h3-family); }
	.variant-selector :global(select:where(.shop-options__select)) { width: 100%; min-width: 0; max-width: 100%; }
	:where(.variant-selector) :global(.shop-options__select option) { background: var(--so-color-surface); color: var(--so-color-text); }
	.variant-selector :global(label:where(.shop-options__value)) { min-width: 44px; max-width: 100%; justify-content: center; }
	.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) { outline-color: var(--so-surface-ink, currentColor); }
</style>
