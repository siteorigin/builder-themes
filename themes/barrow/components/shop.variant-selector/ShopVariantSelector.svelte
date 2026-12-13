<script>
	/** Put the guide at the point of choice. Shopify still supplies the options and their availability. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		guideLabel = '',
		guideLink = undefined,
		variant_presentation = 'buttons',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, `variant-selector--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if !shop}
		<ShopHint needs="Product details" />
	{:else if shop.hasChoices}
		{#if has(guideLabel) && has(guideLink)}
			<SoLink link={guideLink} appearance="link" class={['variant-selector__guide', so_o?.guide]} data-so-text={so_text?.('guideLabel')}>{guideLabel}</SoLink>
		{/if}
		<ShopOptions
			presentation={variant_presentation}
			rootClass={so_o?.options}
			groupClass={so_o?.group}
			legendClass={so_o?.legend}
			optionClass={so_o?.option}
			swatchClass={so_o?.swatch}
		/>
	{/if}
</div>

<style>
	.variant-selector {
		--options-flow: column nowrap;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.variant-selector:where(:empty) {
		display: none;
	}
	.variant-selector:where(.variant-selector--layout-row) {
		--options-flow: row wrap;
	}
	:where(.variant-selector--layout-row) :global(.shop-options) {
		flex-flow: row wrap;
	}
	:where(.variant-selector--layout-row.variant-selector--presentation-dropdowns) :global(.shop-options__group) {
		flex: 1 1 10rem;
	}
	:where(.variant-selector) :global(.variant-selector__guide) {
		display: inline-flex;
		align-items: center;
		align-self: start;
		min-height: 44px;
		max-width: 100%;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
</style>
