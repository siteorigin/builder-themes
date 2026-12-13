<script>
	/** An ink-filled choice, a square swatch or a ruled select. Availability and choice stay with the product. */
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
		<ShopOptions
			presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group}
			legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch}
		/>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.variant-selector {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(legend:where(.shop-options__legend)),
	.variant-selector :global(label:where(.shop-options__legend)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(label:where(.shop-options__value)),
	.variant-selector :global(select:where(.shop-options__select)) {
		min-height: 48px;
		min-width: min(48px, 100%);
		max-width: 100%;
		padding: var(--so-space-xs) var(--so-space-md);
		border-radius: var(--so-radius-sm);
		overflow-wrap: anywhere;
	}
	.variant-selector :global(select:where(.shop-options__select)) {
		border: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.variant-selector) :global(.shop-options__select option) {
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.variant-selector :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		justify-content: center;
	}
	.variant-selector :global(span:where(.shop-options__swatch)) {
		border-radius: 0;
		flex: none;
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:checked))) {
		background: var(--so-surface-ink, var(--so-color-text));
		color: var(--so-surface-ink-text, var(--so-color-background));
		border-color: transparent;
		box-shadow: none;
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.variant-selector :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
	@media (forced-colors: active) {
		.variant-selector :global(label:where(.shop-options__value:has(input:checked))) {
			outline: 2px solid Highlight;
			outline-offset: -4px;
			text-decoration: underline;
		}
		.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) {
			outline: 3px solid Highlight;
			outline-offset: 3px;
		}
	}
</style>
