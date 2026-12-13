<script>
	/**
	 * One group per option. Stock, price and the gallery follow the selected combination.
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
		width: 100%;
	}
	.variant-selector :global(label:where(.shop-options__value)),
	.variant-selector :global(select:where(.shop-options__select)) {
		/* The radio fills the inside of the label’s one-pixel border. */
		min-width: min(100%, 46px);
		min-height: max(46px, 2.75rem);
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
	}
	.variant-selector :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		justify-content: center;
		padding-inline: var(--so-space-md);
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:checked))) {
		background: color-mix(in srgb, currentColor 8%, transparent);
		box-shadow: inset 0 0 0 1px currentColor;
		border-color: currentColor;
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.variant-selector :global(select:where(.shop-options__select)) {
		width: 100%;
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.variant-selector :global(span:where(.shop-options__name, .shop-options__note)),
	.variant-selector :global(legend) {
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(span:where(.shop-options__note)) {
		font-size: var(--so-text-small-size);
	}
	@media (hover: hover) {
		.variant-selector :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
</style>
