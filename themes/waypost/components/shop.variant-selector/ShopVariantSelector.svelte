<script>
	/**
	 * Use the product's own option names and keep availability in words, even on a swatch. Unavailable
	 * combinations can still be explored. It is the purchase control that prevents ordering one.
	 */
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

{#if shop?.hasChoices || so_editing}
	<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
		{#if shop}
			<ShopOptions
				presentation={variant_presentation}
				rootClass={so_o?.options}
				groupClass={so_o?.group}
				legendClass={so_o?.legend}
				optionClass={['variant-selector__option', so_o?.option]}
				swatchClass={so_o?.swatch}
			/>
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.variant-selector {
		min-inline-size: 0;
	}

	.variant-selector :global(label:where(.variant-selector__option)) {
		max-inline-size: 100%;
		min-inline-size: 44px;
		min-block-size: 44px;
		flex-wrap: wrap;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(label:where(.variant-selector__option:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.variant-selector :global(select:where(.variant-selector__option)) {
		min-width: 0;
		max-width: 100%;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		/* design-lint-allow literal-font-size: keep the page at its chosen zoom on phones */
		font-size: max(var(--so-text-body-size), 16px);
	}
</style>
