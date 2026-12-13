<script>
	/**
	 * Product details: one product (the one chosen, else the one the page's address names) and the variant a visitor's
	 * options make, shared with every block inside it. Its gallery, then its vendor, title, price, options, Add to cart, the
	 * Details slot and its description. The Arrangement decides what is built in: Built in draws the gallery and the
	 * controls; Your own gallery shows the Gallery slot in place of the gallery; Your own blocks shows the Gallery slot and
	 * leaves the price, options and Add to cart to the blocks in the Details slot. While the store is read, or when it has
	 * no such product or cannot be reached, it says so, with a button to try again. Its options (tone, arrangement, and side
	 * by side or stacked) are modifier classes. Mullion sets the gallery beside the options at seven columns to five, the
	 * details on hairlines, the description under a rule, all with square corners.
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
						<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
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
					{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}


	/* The gallery's picture on a fixed portrait ratio with square corners, its thumbnails a row of small squares. */
	.product-details {
		--so-shop-gallery-ratio: 4 / 5;
	}
	/* design-lint-allow selector-weight: the runtime gallery's rules weigh a class and its scoping class, so these name the block too */
	.product-details :global(.shop-gallery__image) {
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}

	/* Each option's name in small medium type over its values, the chosen one set off by a heavier edge. */
	/* design-lint-allow selector-weight: the runtime option rules weigh a class and its scoping class, so these name the block too */
	.product-details :global(.shop-options__legend) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--product-details-muted);
	}
	/* design-lint-allow selector-weight: as above */
	.product-details :global(.shop-options__value),
	.product-details :global(.shop-options__select) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: swatches are squares too */
	.product-details :global(.shop-options__swatch) {
		border-radius: var(--so-radius-sm);
	}
	/* design-lint-allow selector-weight: as above: the dropdown on the page's own field ground */
	.product-details :global(.shop-options__select) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}

	/* The stock line small and muted, the quantity a square box, the button the theme's primary across the rest of the row. */
	/* design-lint-allow selector-weight: the runtime purchase rules weigh a class and its scoping class, so these name the block too */
	.product-details :global(.shop-buy__stock),
	.product-details :global(.shop-buy__result) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-details-muted);
	}
	/* design-lint-allow selector-weight: as above */
	.product-details :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
	}

	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split layout. */
	.product-details__columns {
		--product-split: 7;
		display: grid;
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* The price in lead type, regular figures muted when struck through. */
	:where(.product-details__details) :global(.shop-price) {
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
	/* From tablet the split layout sets the gallery beside the details, the gallery taking its share of twelve and the
	   details the rest: a row of two, the shares dividing what the gap leaves. The gap between them is the layout's
	   own, so the owner spaces the stacked columns only. */
	@media (min-width: 768px) {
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
</style>
