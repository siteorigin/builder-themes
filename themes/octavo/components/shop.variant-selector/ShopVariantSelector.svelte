<script>
	/**
	 * Variant selector: the options of the product in the Product details section around it, one group per
	 * option, as buttons, dropdowns or swatches (the Options as choice, also a modifier class for the theme to design).
	 * Sold-out and unavailable values say so. Outside that section it tells the editor where it belongs and shows
	 * visitors nothing.
	 * The move: option groups under kicker legends, values as square hairline buttons (the chosen one doubled),
	 * square swatches.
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
		hint = '',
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
			<ShopOptions presentation={variant_presentation} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
			{#if has(hint)}
				<p data-so-text={so_text?.('hint')} class={['variant-selector__hint', so_o?.hint]}>{hint}</p>
			{/if}
			{#if has(guideLabel) && has(guideLink)}
				<SoLink link={guideLink} appearance="link" data-so-text={so_text?.('guideLabel')} class={['variant-selector__guide', so_o?.guide]}>{guideLabel}</SoLink>
			{/if}
		{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.variant-selector :global(.shop-options__legend) {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.variant-selector :global(.shop-options__chosen) {
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	.variant-selector :global(.shop-options__value) {
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.variant-selector :global(.shop-options__swatch) {
		border-radius: 0;
	}
	.variant-selector :global(.shop-options__select) {
		border-radius: var(--so-radius-sm);
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	.variant-selector__hint {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-surface-ink, var(--so-color-muted));
		max-inline-size: 44em;
		margin-block-start: var(--so-space-sm);
	}

	.variant-selector :global(.shop-options),
	.variant-selector :global(.shop-options__group),
	.variant-selector :global(.shop-options__legend),
	.variant-selector :global(.shop-options__value),
	.variant-selector :global(.shop-options__select) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.variant-selector :global(.shop-options) {
		inline-size: 100%;
	}
	.variant-selector :global(.shop-options__value) {
		min-block-size: calc(2.75rem + 2px);
	}
	.variant-selector :global(.shop-options__value:has(input:focus-visible)) {
		outline-color: currentColor;
	}
	.variant-selector :global(.shop-options__swatch) {
		flex: none;
	}
	.variant-selector :global(.shop-options__select) {
		inline-size: 100%;
		min-block-size: 2.75rem;
		font-size: var(--so-text-body-size);
		text-overflow: ellipsis;
	}
	.variant-selector :global(.shop-options__select option) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}

	:where(.variant-selector) :global(.variant-selector__guide) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		display: inline-block;
		align-content: center;
		min-block-size: 2.75rem;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
	}

	.variant-selector {
		min-inline-size: 0;
		max-inline-size: 100%;
		inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.variant-selector:where(:empty) {
		display: none;
	}
</style>
