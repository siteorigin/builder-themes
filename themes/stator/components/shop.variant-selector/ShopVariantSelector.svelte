<script>
	/** Each group chooses one option. The runtime marks combinations that cannot be bought. */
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

{#if !shop || shop.hasChoices || so_editing}
	<div class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, so_o?.root, className]} id={so_id}>
		{#if shop}
			<ShopOptions
				presentation={variant_presentation}
				rootClass={so_o?.options}
				groupClass={so_o?.group}
				legendClass={so_o?.legend}
				optionClass={so_o?.option}
				swatchClass={so_o?.swatch}
			/>
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.variant-selector {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* Options: mono legends and a full hit area around each value. */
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
		min-width: 2.75rem;
		max-width: 100%;
		flex-wrap: wrap;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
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
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.variant-selector :global(.shop-options__value--off) {
		color: var(--so-color-muted);
		border-style: dashed;
	}
	.variant-selector :global(.shop-options__name) { min-width: 0; }
	.variant-selector :global(.shop-options__note) {
		font-size: var(--so-text-eyebrow-size);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.variant-selector :global(.shop-options__swatch) {
		flex: none;
		border-color: color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
	}
	.variant-selector :global(.shop-options__select) {
		max-width: 100%;
		min-width: 0;
		width: 100%;
		font-size: var(--so-text-body-size);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.variant-selector :global(.shop-options__select:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (forced-colors: active) {
		.variant-selector :global(.shop-options__value:has(input:checked)) {
			outline: 2px solid Highlight;
			outline-offset: -4px;
		}
		.variant-selector :global(.shop-options__value input) {
			position: static;
			width: 1rem;
			height: 1rem;
			opacity: 1;
		}
	}
	:where(:global([class*='--tone-inverse'])) .variant-selector :global(.shop-options__legend) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(:global([class*='--tone-inverse'])) .variant-selector :global(.shop-options__chosen) {
		color: var(--so-color-on-inverse);
	}
</style>
