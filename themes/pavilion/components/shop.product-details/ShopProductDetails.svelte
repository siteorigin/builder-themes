<script>
	/**
	 * The gallery and order panel share a product and its current selection. An empty custom
	 * column shows its drop target in Edit and the built-in content on the website.
	 */
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productDetails, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h1',
		optionStyle = 'buttons',
		showVendor = false,
		showThumbnails = true,
		showQuantity = true,
		quantityLabel = '',
		showCompareAt = true,
		fit = 'contain',
		shape = 'square',
		thumbnails = 'below',
		descriptionLabel = '',
		note = '',
		showDescription = true,
		buttonLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		variant_surface = 'panel',
		so_text,
		so_editing,
		slot_gallery = undefined,
		slot_details = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	const builtGallery = $derived(variant_content === 'built-in' || (!so_editing && !slot_gallery));
	const builtControls = $derived(variant_content !== 'blocks' || (!so_editing && !slot_details));
	const hasPictures = $derived(shop.variant?.image || shop.product?.featuredImage || shop.product?.images?.nodes?.length);
	const hasDescription = $derived(showDescription && (has(shop.product?.descriptionHtml) || has(shop.product?.description)));
</script>

{#if shopOn}
<section
	class={[
		'product-details',
		'so-section',
		`product-details--tone-${variant_tone}`,
		`product-details--content-${variant_content}`,
		`product-details--layout-${variant_layout}`,
		`product-details--surface-${variant_surface}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				<div class={['product-details__gallery-column', builtGallery && `product-details__gallery-column--fit-${fit}`, builtGallery && `product-details__gallery-column--frame-${shape}`, so_o?.galleryColumn]}>
					{#if builtGallery && (hasPictures || so_editing)}
						<ShopGallery
							{showThumbnails}
							beside={thumbnails === 'beside'}
							rootClass={so_o?.gallery}
							imageClass={so_o?.image}
							thumbnailsClass={so_o?.thumbnails}
							thumbnailClass={so_o?.thumbnail}
						/>
					{:else if !builtGallery}
						{@render slot_gallery?.()}
					{/if}
				</div>
				<div class={['product-details__details-column', so_o?.detailsColumn]}>
					<div class={['product-details__details', variant_surface === 'panel' && 'so-surface', so_o?.details]}>
						{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
						{#if builtControls}
							<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} class={so_o?.price} />
							<ShopOptions presentation={optionStyle} legendClass={so_o?.legend} swatchClass={so_o?.swatch} rootClass={so_o?.options} optionClass={so_o?.option} />
							<ShopPurchase
								{showQuantity}
								quantityLabel={quantityLabel.trim()}
								buttonLabel={buttonLabel.trim()}
								quantityClass={so_o?.quantity}
								stockClass={so_o?.stock}
								rootClass={so_o?.purchase}
								buttonClass={so_o?.button}
							/>
						{/if}
						{@render slot_details?.()}
						{#if has(note)}<p class={['product-details__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
						{#if hasDescription}
							{#if has(descriptionLabel)}
								<details class="product-details__more">
									<summary class={['product-details__summary', so_o?.descriptionLabel]} data-so-text={so_text?.('descriptionLabel')}>{descriptionLabel}</summary>
									<ShopDescription class={so_o?.description} />
								</details>
							{:else}
								<ShopDescription class={so_o?.description} />
							{/if}
						{/if}
					</div>
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.product-details {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-details:where(.product-details--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-details:where(.product-details--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/*
	 * The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details.
	 * Side by side from tablet up, each its share of what the gap leaves; stacked below, and always in the stacked layout.
	 */
	.product-details__columns {
		--product-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__gallery-column) {
			flex: var(--product-split) 1 0;
			min-width: 0;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__details-column) {
			flex: calc(12 - var(--product-split)) 1 0;
			min-width: 0;
		}
	}
	.product-details__gallery-column:where(:empty) {
		display: none;
	}
	:where(.product-details__gallery-column:empty) + .product-details__details-column {
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	/* The details: vendor, title, price, options and the purchase in one reading column. */
	.product-details__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.product-details__vendor {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.product-details__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.product-details--layout-stacked) .product-details__columns {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.product-details--surface-panel) .product-details__details {
		padding: clamp(var(--so-space-md), 3vw, var(--so-space-xl));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	:where(.product-details--surface-plain.product-details--tone-inverse) .product-details__vendor {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}
	.product-details__details > :global(span:where(.shop-price)) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.product-details__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-details__more {
		border-block-start: var(--so-border-default);
	}
	.product-details__details :global(:where(.shop-description) p) {
		unicode-bidi: plaintext;
	}
	.product-details__summary {
		list-style: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		cursor: pointer;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.product-details__summary::-webkit-details-marker {
		display: none;
	}
	.product-details__summary::after {
		content: '';
		flex: none;
		width: 14px;
		height: 14px;
		background:
			linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat,
			linear-gradient(currentColor, currentColor) center / 2px 100% no-repeat;
	}
	:where(.product-details__more[open]) .product-details__summary::after {
		background-size: 100% 2px, 0 0;
	}
	.product-details__summary:where(:focus-visible) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		.product-details__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media print {
		.product-details__more::details-content {
			content-visibility: visible;
		}
		.product-details__summary::after {
			display: none;
		}
	}

	.product-details__gallery-column :global(:is(img, div):where(.shop-gallery__image)) {
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
	}
	.product-details__gallery-column--fit-contain :global(:is(img, div):where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-details__gallery-column--frame-portrait :global(:is(img, div):where(.shop-gallery__image)) {
		aspect-ratio: 4 / 5;
	}
	.product-details__gallery-column--frame-wide :global(:is(img, div):where(.shop-gallery__image)) {
		aspect-ratio: 4 / 3;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		border: 2px solid currentColor;
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}

	/* Each amount reads in its own direction, including its currency sign. */
	.product-details__details :global(span:where(.shop-price__now)),
	.product-details__details :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		direction: ltr;
	}
	.product-details__details :global(s:where(.shop-price__was)) {
		color: inherit;
		font-size: var(--so-text-small-size);
	}

	/* Keep the option name, purchase state and colour visible together as a value wraps. */
	.product-details__details :global(:is(legend, label):where(.shop-options__legend)) {
		max-width: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.product-details__details :global(label:where(.shop-options__value)) {
		min-width: 44px;
		max-width: 100%;
		flex-wrap: wrap;
		justify-content: center;
		padding: var(--so-space-xs) var(--so-space-md);
		border-radius: var(--so-radius-button);
		text-align: center;
	}
	.product-details__details :global(label:where(.shop-options__value:has(input:checked))) {
		background: color-mix(in srgb, currentColor 9%, transparent);
	}
	.product-details__details :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-details__details :global(span:where(.shop-options__note)) {
		font-size: var(--so-text-small-size);
	}
	.product-details__details :global(select:where(.shop-options__select)) {
		width: 100%;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border-color: color-mix(in srgb, var(--so-color-text) 60%, transparent);
	}
	.product-details__details :global(select:where(.shop-options__select:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.product-details__details :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}

	.product-details__details :global(div:where(.shop-buy__row)) {
		align-items: center;
	}
	.product-details__details :global(div:where(.shop-buy__quantity)) {
		min-width: 0;
		max-width: 100%;
		border-radius: var(--so-radius-button);
	}
	.product-details__details :global(:where(.shop-buy__quantity) input) {
		min-width: 0;
		width: max(3em, 44px);
		font-variant-numeric: tabular-nums;
	}
	.product-details__details :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.72;
	}
	.product-details__details :global(:where(.shop-buy__quantity) :is(button, input):where(:focus-visible)),
	.product-details__details :global(button:where(.shop-buy__button:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.product-details__details :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
		}
	}
</style>
