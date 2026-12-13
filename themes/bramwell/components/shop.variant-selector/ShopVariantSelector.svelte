<script>
	/**
	 * Each group is a choice on the same order. The store decides availability, the selected price and image.
	 * An optional guide sits beside the choices, including on products with long option names.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		guideLabel = '',
		guideLink = null,
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		{#if shop.hasChoices}
			<ShopOptions
				presentation={variant_presentation}
				rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend}
				optionClass={so_o?.option} swatchClass={so_o?.swatch}
			/>
			{#if has(guideLabel) && (has(guideLink) || so_editing)}
				<SoLink link={guideLink} appearance="link" class={['variant-selector__guide', so_o?.guide]} data-so-text={so_text?.('guideLabel')}>{guideLabel}</SoLink>
			{/if}
		{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.variant-selector:where(:empty) {
		display: none;
	}
	.variant-selector {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	:where(.variant-selector) :global(.variant-selector__guide) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	/* A selected value has an ink edge. The separate outer line follows keyboard focus. */
	.variant-selector :global(label:where(.shop-options__value)),
	.variant-selector :global(select:where(.shop-options__select)) {
		min-width: 0;
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.variant-selector :global(select:where(.shop-options__select)) {
		width: 100%;
	}
	.variant-selector :global(select:where(.shop-options__select) option) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.variant-selector :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(span:where(.shop-options__swatch)) {
		flex: none;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:checked))) {
		border-color: currentColor;
		background: color-mix(in srgb, currentColor 7%, transparent);
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.variant-selector :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
</style>
