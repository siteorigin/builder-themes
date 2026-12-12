<script>
	/**
	 * Product details: one product (the one chosen, else the one the page's address names) and the variant a
	 * visitor's options make, shared with every block inside it. Its gallery, then its vendor, title, price, options,
	 * Add to cart, the Details slot and its description. The Arrangement decides what is built in: Built in draws the
	 * gallery and the controls; Your own gallery shows the Gallery slot in place of the gallery; Your own blocks shows
	 * the Gallery slot and leaves the price, options and Add to cart to the blocks in the Details slot. While the store
	 * is read, or when it has no such product or cannot be reached, it says so, with a button to try again. Its options
	 * (tone, arrangement, and side by side or stacked) are modifier classes for the theme to design.
	 * The move: the gallery beside a compact column of kicker, title, price, options and add to cart, hairline-
	 * edged and square, on one 4:5 picture ratio.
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
						<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} thumbnailsClass={so_o?.thumbnails} />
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
	:where(.product-details) {
		--product-details-muted: var(--so-color-muted);
	}
	.product-details {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.product-details--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-inverse) {
		--product-details-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.product-details__columns {
		--product-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.product-details__column {
		min-width: 0;
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
	}
	/* The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details, each its
	   share of what the gap leaves. Stacked below tablet and in the stacked layout. */
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.product-details--layout-split) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details--layout-split) .product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
	}
	.product-details__vendor {
		color: var(--product-details-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__title {
		max-width: 28ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* The shop pieces take Octavo's picture ratio, and the price its heading size. */
	.product-details {
		--so-shop-gallery-ratio: 4 / 5;
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-details :global(.shop-price) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-details :global(.shop-price__was) {
		color: var(--product-details-muted);
		font-size: var(--so-text-body-size);
	}
	.product-details :global(.shop-options__legend) {
		color: var(--product-details-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details :global(.shop-options__chosen) {
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	.product-details :global(.shop-options__value) {
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-details :global(.shop-options__swatch) {
		border-radius: 0;
	}
	.product-details :global(.shop-options__select) {
		border-radius: var(--so-radius-sm);
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-details :global(.shop-buy__stock) {
		color: var(--product-details-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-details :global(.shop-buy__result) {
		color: var(--product-details-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-details :global(.shop-buy__quantity) {
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.product-details :global(.shop-gallery__image) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	.product-details :global(.shop-gallery__thumbnail) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	.product-details :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border-color: currentColor;
	}
</style>
