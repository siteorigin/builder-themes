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
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.variant-selector {
		min-width: 0;
	}
	/* Options: a mono legend with the chosen value beside it, values as 8px segmented buttons. */
	.variant-selector :global(.shop-options) {
		gap: var(--so-space-lg);
	}
	.variant-selector :global(.shop-options__legend) {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.variant-selector :global(.shop-options__chosen) {
		color: var(--so-color-text);
		font-weight: var(--so-text-h3-weight);
	}
	.variant-selector :global(.shop-options__value) {
		gap: var(--so-space-xs);
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	/* The hidden radio spans the whole button, border included, so the target is the button's own size. */
	.variant-selector :global(.shop-options__value input) {
		inset: -1px;
		width: calc(100% + 2px);
		height: calc(100% + 2px);
	}
	.variant-selector :global(.shop-options__value:has(input:checked)) {
		border-color: var(--so-color-brand);
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px var(--so-color-brand);
		color: var(--so-color-brand-strong);
	}
	.variant-selector :global(.shop-options__value:has(input:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.variant-selector :global(.shop-options__value--off) {
		color: var(--so-color-muted);
		border-style: dashed;
	}
	.variant-selector :global(.shop-options__note) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.variant-selector :global(.shop-options__swatch) {
		border-color: var(--so-color-border);
	}
	.variant-selector :global(.shop-options__select) {
		min-width: 12rem;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.variant-selector :global(.shop-options__select:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* On a dark band the quiet text is a softer shade of the band's own text; the controls keep their light surfaces. */
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-options__legend),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-buy__stock),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-buy__result),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-price__was),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__sort > label),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__legend),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__price label),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__count),
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__option > span) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-options__chosen) {
		color: var(--so-color-on-inverse);
	}
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__group) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where([class*='--tone-inverse']) .variant-selector :global(.shop-filters__wrong) {
		color: var(--so-color-error-on-inverse);
	}
</style>
