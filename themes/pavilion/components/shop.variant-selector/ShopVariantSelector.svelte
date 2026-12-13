<script>
	/** Keep the option names and availability visible, including when Shopify supplies a colour. */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround, shopOn } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		note = '',
		so_text,
		variant_layout = 'stacked',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shopOn && (shop || so_editing)}
<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, `variant-selector--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
		{#if shop.hasChoices && has(note)}<p data-so-text={so_text?.('note')} class={['variant-selector__note', so_o?.note]}>{note}</p>{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	.variant-selector {
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.variant-selector:where(:empty) {
		display: none;
	}
	.variant-selector--layout-columns :global(div:where(.shop-options)) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		align-items: start;
	}

	/* Keep the option name, purchase state and colour visible together as a value wraps. */
	.variant-selector :global(:is(legend, label):where(.shop-options__legend)) {
		max-width: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.variant-selector :global(label:where(.shop-options__value)) {
		min-width: 44px;
		max-width: 100%;
		flex-wrap: wrap;
		justify-content: center;
		padding: var(--so-space-xs) var(--so-space-md);
		border-radius: var(--so-radius-button);
		text-align: center;
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:checked))) {
		background: color-mix(in srgb, currentColor 9%, transparent);
	}
	.variant-selector :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.variant-selector :global(span:where(.shop-options__note)) {
		font-size: var(--so-text-small-size);
	}
	.variant-selector :global(select:where(.shop-options__select)) {
		width: 100%;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border-color: color-mix(in srgb, var(--so-color-text) 60%, transparent);
	}
	.variant-selector :global(select:where(.shop-options__select:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.variant-selector :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
	.variant-selector__note {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
