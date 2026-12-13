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
	 * edged and square, with a whole book jacket by default.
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
		imageShape = 'book',
		showThumbnails = true,
		showCompareAt = true,
		quantityLabel = '',
		note = '',
		so_text,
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
	const customGallery = $derived(variant_content !== 'built-in' && !!slot_gallery);
	const pictured = $derived(shop.variant?.image || shop.product?.featuredImage || shop.product?.images.nodes.length);
	const customControls = $derived(variant_content === 'blocks' && !!slot_details);
</script>

{#if shopOn || has(emptyMessage)}
	<section
		class={[
			'product-details',
			'so-section',
			`product-details--tone-${variant_tone}`,
			!customGallery && `product-details--shape-${imageShape}`,
			`product-details--content-${variant_content}`,
			`product-details--layout-${variant_layout}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-details__inner', so_o?.container]}>
			<ShopNote status={shopOn ? shop.status : 'none'} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if shop.product}
				<div class={['product-details__columns', !customGallery && !pictured && 'product-details__columns--plain', so_o?.columns]}>
					{#if customGallery || pictured}
						<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
							{#if !customGallery}
								<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} thumbnailsClass={so_o?.thumbnails} />
							{:else}
								{@render slot_gallery?.()}
							{/if}
						</div>
					{/if}
					<div class={['product-details__column', 'product-details__details', so_o?.details]}>
						{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
						{#if !customControls}
							<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} class={so_o?.price} />
							<ShopOptions presentation={optionStyle} rootClass={so_o?.options} groupClass={so_o?.group} legendClass={so_o?.legend} swatchClass={so_o?.swatch} optionClass={so_o?.option} />
							<ShopPurchase {showQuantity} buttonLabel={buttonLabel?.trim()} quantityLabel={quantityLabel?.trim()} quantityClass={so_o?.quantity} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
						{/if}
						{@render slot_details?.()}
						{#if has(note)}
							<p data-so-text={so_text?.('note')} class={['product-details__note', so_o?.note]}>{note}</p>
						{/if}
						{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
					</div>
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.product-details) {
		--product-details-muted: var(--so-color-muted);
	}
	.product-details {
		container-type: inline-size;
		align-content: center;
		overflow-wrap: anywhere;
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
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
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
		align-items: stretch;
		gap: var(--so-space-md);
	}
	/* The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details, each its
	   share of what the gap leaves. Stacked below tablet and in the stacked layout. */
	@container (min-width: 48rem) {
		:where(.product-details--layout-reverse) .product-details__columns {
			--product-row: row-reverse;
		}
		:where(.product-details--layout-split, .product-details--layout-reverse) .product-details__columns {
			flex-direction: var(--product-row, row);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.product-details--layout-split, .product-details--layout-reverse) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details--layout-split, .product-details--layout-reverse) .product-details__details {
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
		max-inline-size: min(100%, 28ch);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* The shop pieces take Octavo's picture ratio, and the price its heading size. */
	.product-details {
		container-type: inline-size;
		--so-shop-gallery-ratio: 2 / 3;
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

	.product-details:where(.product-details--shape-portrait) {
		--so-shop-gallery-ratio: 4 / 5;
	}
	.product-details:where(.product-details--shape-square) {
		--so-shop-gallery-ratio: 1;
	}
	.product-details:where(.product-details--shape-landscape) {
		--so-shop-gallery-ratio: 3 / 2;
	}
	.product-details:where(.product-details--shape-original) {
		--so-shop-gallery-ratio: auto;
	}
	.product-details :global(.shop-gallery) {
		max-inline-size: 100%;
	}
	.product-details :global(.shop-gallery__image) {
		max-block-size: 42rem;
	}
	.product-details:where(.product-details--shape-book, .product-details--shape-original) :global(.shop-gallery__image),
	.product-details:where(.product-details--shape-book, .product-details--shape-original) :global(.shop-gallery__thumbnail img) {
		object-fit: contain;
	}
	.product-details :global(.shop-gallery__thumbnail:focus-visible) {
		outline-color: currentColor;
	}
	.product-details :global(.shop-gallery__thumbnail) {
		background-color: var(--so-color-surface-alt);
	}

	/* A stack is a reading column. Without a picture the title and ordering controls use it too. */
	:where(.product-details--layout-stacked) .product-details__columns,
	.product-details__columns:where(.product-details__columns--plain) {
		max-inline-size: 42rem;
		inline-size: 100%;
		margin-inline: auto;
	}
	.product-details__gallery-column:where(:has(> :global(.product-gallery:only-child:empty))) {
		display: none;
	}
	:where(.product-details__details) > :global(*) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.product-details__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--product-details-muted);
	}
	.product-details :global(.shop-price) {
		max-inline-size: 100%;
		flex-wrap: wrap;
	}
	.product-details :global(.shop-price__now),
	.product-details :global(.shop-price__was) {
		white-space: normal;
	}

	.product-details :global(.shop-options),
	.product-details :global(.shop-options__group),
	.product-details :global(.shop-options__legend),
	.product-details :global(.shop-options__value),
	.product-details :global(.shop-options__select) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-details :global(.shop-options) {
		inline-size: 100%;
	}
	.product-details :global(.shop-options__value) {
		min-block-size: calc(2.75rem + 2px);
	}
	.product-details :global(.shop-options__value:has(input:focus-visible)) {
		outline-color: currentColor;
	}
	.product-details :global(.shop-options__swatch) {
		flex: none;
	}
	.product-details :global(.shop-options__select) {
		inline-size: 100%;
		min-block-size: 2.75rem;
		font-size: var(--so-text-body-size);
		text-overflow: ellipsis;
	}
	.product-details :global(.shop-options__select option) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}

	.product-details :global(.shop-buy),
	.product-details :global(.shop-buy__row),
	.product-details :global(.shop-buy__button) {
		max-inline-size: 100%;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.product-details :global(.shop-buy) {
		inline-size: 100%;
	}
	.product-details :global(.shop-buy__quantity) {
		max-inline-size: 100%;
		flex-wrap: wrap;
	}
	.product-details :global(.shop-buy__quantity button),
	.product-details :global(.shop-buy__quantity input) {
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		font-size: var(--so-text-body-size);
	}
	.product-details :global(.shop-buy__quantity button:disabled) {
		opacity: 0.65;
	}
	.product-details :global(.shop-buy__button) {
		white-space: normal;
		text-wrap: balance;
	}
</style>
