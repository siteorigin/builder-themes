<script>
	/**
	 * The product owns the selected variant. Both the built-in arrangement
	 * and the individual shop blocks in its slots read the same selection.
	 */
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import SoRichText from '../runtime/RichText.svelte';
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
		pictureFit = 'cover',
		pictureShape = 'upright',
		thumbnailPosition = 'below',
		showQuantity = true,
		quantityLabel = '',
		showCompareAt = true,
		showDescription = true,
		buttonLabel = '',
		storeNotice = [],
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		slot_gallery = undefined,
		slot_details = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
</script>

{#if shop.status !== 'idle' || has(storeNotice)}
	<section
		class={[
			'product-details',
			'so-section',
			`product-details--tone-${variant_tone}`,
			`product-details--content-${variant_content}`,
			`product-details--layout-${variant_layout}`,
			`product-details--fit-${pictureFit}`,
			`product-details--shape-${pictureShape}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-details__inner', so_o?.container]}>
			{#if shop.status !== 'idle'}
				<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if shop.product}
					<div class={['product-details__columns', so_o?.columns]}>
						<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
							{#if variant_content === 'built-in'}
								<ShopGallery {showThumbnails} beside={thumbnailPosition === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
							{:else}
								{@render slot_gallery?.()}
							{/if}
						</div>
						<div class={['product-details__column', 'product-details__details', so_o?.details]}>
							{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
							<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
							{#if variant_content !== 'blocks'}
								<ShopPrice {showCompareAt} money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} compareClass={so_o?.compare} class={so_o?.price} />
								<ShopOptions presentation={optionStyle} legendClass={so_o?.legend} groupClass={so_o?.group} swatchClass={so_o?.swatch} rootClass={so_o?.options} optionClass={so_o?.option} />
								<ShopPurchase showQuantity={showQuantity && shop.state !== 'sold-out' && shop.state !== 'unsupported' && shop.state !== 'missing'} {quantityLabel} stockClass={so_o?.stock} quantityClass={so_o?.quantity} {buttonLabel} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
							{/if}
							{@render slot_details?.()}
							{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
						</div>
					</div>
				{/if}
			{:else}
				<SoRichText data-so-text={so_text?.('storeNotice')} value={storeNotice} class={['product-details__notice', so_o?.notice]} />
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-details {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--product-details-rule: var(--so-color-border);
		--product-details-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-details:where(.product-details--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-details:where(.product-details--tone-inverse) {
		--product-details-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-details-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-details__inner {
		container: product / inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The gallery's picture in its chosen frame with square corners, its thumbnails a row of small squares. */
	.product-details__gallery-column {
		container: product-pictures / inline-size;
	}
	.product-details--content-built-in {
		--so-shop-gallery-ratio: 4 / 5;
	}
	/* design-lint-allow selector-weight: the runtime gallery's rules weigh a class and its scoping class, so these name the block too */
	.product-details--content-built-in :global(.shop-gallery__image) {
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}

	/* Each option's name in small medium type over its values, the chosen one set off by a heavier edge. */
	/* design-lint-allow selector-weight: the runtime option rules weigh a class and its scoping class, so these name the block too */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__legend) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--product-details-muted);
	}
	/* design-lint-allow selector-weight: as above */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__value),
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__select) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: swatches are squares too */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__swatch) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: the dropdown on the page's own field ground */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__select) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}

	/* The stock line small and muted, the quantity a square box, the button the theme's primary across the rest of the row. */
	/* design-lint-allow selector-weight: the runtime purchase rules weigh a class and its scoping class, so these name the block too */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-buy__stock),
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-buy__result) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-details-muted);
	}
	/* design-lint-allow selector-weight: as above */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
	}

	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split layout. */
	.product-details__columns {
		--product-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-details__vendor {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--product-details-muted);
	}
	.product-details__title {
		text-wrap: pretty;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* The price in lead type, regular figures muted when struck through. */
	:where(.product-details__details) > :global(.shop-price) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	/* design-lint-allow selector-weight: the price's own rule weighs a class and its scoping class; this one names the column too */
	.product-details__details :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	/* The description under a hairline, in body type. */
	:where(.product-details__details) :global(.shop-description) {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--product-details-rule);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* Give a stacked picture a measure of its own. Missing files and
	   unused gallery slots leave the product on the start edge. */
	:where(.product-details--layout-stacked) .product-details__gallery-column {
		max-width: 56rem;
	}
	:where(.product-details--layout-stacked) .product-details__details,
	:where(.product-details__gallery-column:empty) + .product-details__details,
	:where(.product-details--content-built-in .product-details__gallery-column:not(:has(:global(img)))) + .product-details__details {
		max-width: var(--so-container-reading);
	}
	:global(:where(html:not([data-so-editing]))) .product-details__gallery-column:where(:not(:has(> :global(*)))),
	:where(.product-details--content-built-in) .product-details__gallery-column:where(:not(:has(:global(img)))),
	.product-details__gallery-column:where(:has(> :global(.product-gallery:only-child)):not(:has(:global(img)))) {
		display: none;
	}

	/* From tablet the split layout sets the gallery beside the details, the gallery taking its share of twelve and the
	   details the rest: a row of two, the shares dividing what the gap leaves. The gap between them is the layout's
	   own, so the owner spaces the stacked columns only. */
	@container product (min-width: 44rem) {
		:where(.product-details--layout-split) .product-details__columns {
			display: flex;
			gap: var(--so-grid-gutter);
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column {
			flex: calc(12 - var(--product-split)) 1 0;
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column:where(:first-child) {
			flex: var(--product-split) 1 0;
		}
	}
	.product-details--shape-square {
		--so-shop-gallery-ratio: 1;
	}
	.product-details--shape-landscape {
		--so-shop-gallery-ratio: 4 / 3;
	}
	/* design-lint-allow selector-weight: the runtime sets cover on the main picture and each thumbnail */
	.product-details--fit-contain:where(.product-details--content-built-in) :global(.shop-gallery__image),
	.product-details--fit-contain:where(.product-details--content-built-in) :global(.shop-gallery__thumbnail img) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* design-lint-allow selector-weight: the runtime uses the page focus colour even on a dark section */
	.product-details--content-built-in :global(.shop-gallery__thumbnail:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	/* One scrollable strip in a narrow column. Leave the ring and the
	   end of the next thumbnail visible, with room to move by keyboard. */
	@container product-pictures (width < 32rem) {
		/* design-lint-allow selector-weight: bring the runtime's side rail below a narrow picture */
		.product-details--content-built-in :global(.shop-gallery--beside) {
			flex-direction: column;
			align-items: stretch;
		}
		/* design-lint-allow selector-weight: keep thumbnails in one row against the runtime's wrap and side rail */
		.product-details--content-built-in :global(.shop-gallery__thumbnails) {
			flex-direction: row;
			flex-wrap: nowrap;
			overflow-x: auto;
			max-width: 100%;
			padding: var(--so-space-xs);
			scroll-padding-inline: var(--so-space-xs);
			scroll-snap-type: x proximity;
		}
		:where(.product-details--content-built-in) :global(.shop-gallery__thumbnails li) {
			flex: none;
			scroll-snap-align: start;
		}
	}
	:where(.product-details) :global(.shop-options__value),
	:where(.product-details) :global(.shop-options__legend),
	:where(.product-details) :global(.shop-options__select) {
		max-width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* design-lint-allow selector-weight: the radio inside the runtime label needs a 44px target inside its border */
	.product-details :global(.shop-options__value) {
		min-width: 46px;
		min-height: 46px;
		flex-wrap: wrap;
	}
	:where(.product-details) :global(.shop-options__select) {
		width: 100%;
	}
	/* design-lint-allow selector-weight: override the runtime's fixed colour on a dark ground */
	.product-details:where(:not(.product-details--content-blocks)) :global(.shop-options__value:where(:focus-within)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.product-details) :global(.shop-buy__button) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.product-details) :global(.shop-buy__quantity) {
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 56%, transparent);
	}
	.product-details :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.78;
	}
	:where(.product-details) :global(.shop-buy__quantity input) {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	:where(.product-details) :global(.product-details__notice) {
		max-width: var(--so-container-reading);
	}
	:where(.product-details) :global(.shop-buy__button:where(:disabled)) {
		cursor: default;
	}
	/* Native menu buttons can ignore their minimum height on WebKit. */
	/* design-lint-allow selector-weight: the runtime sets the field's background and padding on a scoped class */
	.product-details :global(.shop-options__select) {
		appearance: none;
		min-height: 44px;
		padding-inline-end: calc(var(--so-space-md) + 1.5rem);
		background-image: conic-gradient(from -45deg at 50% 100%, currentColor 90deg, transparent 0);
		background-position: calc(100% - var(--so-space-md)) 50%;
		background-size: 12px 6px;
		background-repeat: no-repeat;
	}
	/* design-lint-allow selector-weight: place that same arrow at the other end in right-to-left text */
	.product-details :global(.shop-options__select:where(:dir(rtl))) {
		background-position: var(--so-space-md) 50%;
	}
	@media (forced-colors: active) {
		/* design-lint-allow selector-weight: restore the browser's arrow in forced colours */
		.product-details :global(.shop-options__select) {
			appearance: auto;
			background-image: none;
		}
	}
</style>
