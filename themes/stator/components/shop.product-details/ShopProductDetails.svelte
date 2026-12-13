<script>
	/**
	 * Product details, plain: one product (the one chosen, else the one the page's address names) and the variant a
	 * visitor's options make, shared with every block inside it. Its gallery, then its vendor, title, price, options,
	 * Add to cart, the Details slot and its description. The Arrangement decides what is built in: Built in draws the
	 * gallery and the controls; Your own gallery shows the Gallery slot in place of the gallery; Your own blocks shows
	 * the Gallery slot and leaves the price, options and Add to cart to the blocks in the Details slot. While the store
	 * is read, or when it has no such product or cannot be reached, it says so, with a button to try again. Its options
	 * (tone, arrangement, and side by side or stacked) are modifier classes for the theme to design. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productDetails } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h1',
		optionStyle = 'buttons',
		showVendor = false,
		showThumbnails = true,
		showQuantity = true,
		showDescription = true,
		buttonLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		slot_gallery = undefined,
		slot_details = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
</script>

<section
	class={[
		'product-details',
		'so-section',
		`product-details--tone-${variant_tone}`,
		`product-details--content-${variant_content}`,
		`product-details--layout-${variant_layout}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
					{#if variant_content === 'built-in'}
						<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />
					{:else}
						{@render slot_gallery?.()}
					{/if}
				</div>
				<div class={['product-details__column', 'product-details__details', so_o?.details]}>
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					{#if variant_content !== 'blocks'}
						<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={so_o?.price} />
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						<ShopPurchase {showQuantity} {buttonLabel} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
					{/if}
					{@render slot_details?.()}
					{#if showDescription}<ShopDescription class={['product-details__description', so_o?.description]} />{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	/* Tone options paint the ground from core tokens, at no specificity. */
	:where(.product-details--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-details {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/*
	 * The Columns' split: how many of twelve columns the gallery takes beside the details. Side by side from tablet up,
	 * stacked below, and when the layout is stacked.
	 */
	.product-details__columns {
		--product-split: 6;
	}
	.product-details__columns {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-xl);
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__gallery-column) {
			flex: var(--product-split) 1 0;
			min-width: 0;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__details) {
			flex: calc(12 - var(--product-split)) 1 0;
			min-width: 0;
		}
	}
	.product-details__column {
		min-width: 0;
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.product-details__vendor {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__title {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	/* Ruled steps: price, options, purchase and description hang from hairlines. */
	.product-details__inner :global(.shop-options),
	.product-details__inner :global(.shop-buy),
	:where(.product-details__inner) :global(.product-details__description) {
		padding-block-start: var(--so-space-lg);
		border-block-start: var(--so-border-default);
	}
	:where(.product-details__inner) :global(.product-details__description) {
		max-width: var(--so-container-reading);
	}
	.product-details__inner :global(.shop-description) {
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__vendor,
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-description) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(:is(.shop-options, .shop-buy, .shop-description)) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	/* The picture of the product sits in an interface frame: hairline edge, 12px corners, one ratio, cropped from the top left. */
	.product-details__inner :global(.shop-gallery) {
		gap: var(--so-space-md);
	}
	.product-details__inner :global(.shop-gallery__frame) {
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
	}
	.product-details__inner :global(.shop-gallery__image) {
		aspect-ratio: 4 / 3;
		border-radius: 0;
		background: var(--so-color-surface-alt);
		object-position: top left;
	}
	.product-details__inner :global(.shop-gallery__image:where(div)) {
		display: grid;
		place-items: center;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-gallery__image:where(div))::after {
		content: 'Image';
	}
	.product-details__inner :global(.shop-gallery__thumbnails) {
		gap: var(--so-space-xs);
	}
	.product-details__inner :global(.shop-gallery__thumbnail) {
		width: 4.5rem;
		height: 3.5rem;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
	}
	.product-details__inner :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border-color: var(--so-color-brand);
		outline: 1px solid var(--so-color-brand);
		outline-offset: 0;
	}
	.product-details__inner :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-details__inner :global(.shop-gallery__thumbnail img) {
		object-position: top left;
	}
	/* Prices are tabular figures, the current one first and the struck regular price quiet beside it. */
	.product-details__inner :global(.shop-price) {
		gap: 2px var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.product-details__inner :global(.shop-price__now) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-details__inner :global(.shop-price__was) {
		color: var(--so-color-muted);
		font-size: var(--so-text-body-size);
	}
	/* Options: a mono legend with the chosen value beside it, values as 8px segmented buttons. */
	.product-details__inner :global(.shop-options) {
		gap: var(--so-space-lg);
	}
	.product-details__inner :global(.shop-options__legend) {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-options__chosen) {
		color: var(--so-color-text);
		font-weight: var(--so-text-h3-weight);
	}
	.product-details__inner :global(.shop-options__value) {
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
	.product-details__inner :global(.shop-options__value input) {
		inset: -1px;
		width: calc(100% + 2px);
		height: calc(100% + 2px);
	}
	.product-details__inner :global(.shop-options__value:has(input:checked)) {
		border-color: var(--so-color-brand);
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px var(--so-color-brand);
		color: var(--so-color-brand-strong);
	}
	.product-details__inner :global(.shop-options__value:has(input:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-details__inner :global(.shop-options__value--off) {
		color: var(--so-color-muted);
		border-style: dashed;
	}
	.product-details__inner :global(.shop-options__note) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-options__swatch) {
		border-color: var(--so-color-border);
	}
	.product-details__inner :global(.shop-options__select) {
		min-width: 12rem;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-details__inner :global(.shop-options__select:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Purchase: a mono stock line, a joined quantity stepper, one primary action. */
	.product-details__inner :global(.shop-buy) {
		gap: var(--so-space-md);
	}
	.product-details__inner :global(.shop-buy__stock) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-buy__result) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.product-details__inner :global(.shop-buy__row) {
		align-items: stretch;
	}
	.product-details__inner :global(.shop-buy__quantity) {
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
	}
	@media (hover: hover) {
		.product-details__inner :global(.shop-buy__quantity button:hover:not(:disabled)) {
			background: var(--so-color-surface-alt);
		}
	}
	.product-details__inner :global(.shop-buy__quantity button:focus-visible),
	.product-details__inner :global(.shop-buy__quantity input:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -3px;
	}
	/* On a dark band the quiet text is a softer shade of the band's own text; the controls keep their light surfaces. */
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-options__legend),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-buy__stock),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-buy__result),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-price__was),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__sort > label),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__legend),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__price label),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__count),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__option > span) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-options__chosen) {
		color: var(--so-color-on-inverse);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__group) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-filters__wrong) {
		color: var(--so-color-error-on-inverse);
	}
</style>
