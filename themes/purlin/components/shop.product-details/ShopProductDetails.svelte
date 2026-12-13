<script>
	/** The shop connects the main image, price and stock to the chosen variant. Use one built-in column or replace either side with blocks. */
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
		shape = 'standard',
		wholePicture = true,
		showQuantity = true,
		quantityLabel = '',
		showCompareAt = true,
		beside = false,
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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	const builtInGallery = $derived(variant_content === 'built-in' || !slot_gallery);
</script>

{#if (shopOn && shop.status !== 'idle') || so_editing}
<section
	class={[
		'product-details',
		'so-section',
		`product-details--tone-${variant_tone}`,
		`product-details--content-${variant_content}`,
		`product-details--layout-${variant_layout}`,
		`product-details--shape-${shape}`, wholePicture && 'product-details--whole', so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} loadingMessage={loadingMessage?.trim() || ''} emptyMessage={emptyMessage?.trim() || ''} errorMessage={errorMessage?.trim() || ''} retryLabel={retryLabel?.trim() || ''} />
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				<div class={['product-details__column', 'product-details__gallery-column', builtInGallery && 'product-details__gallery-column--built-in', so_o?.galleryColumn]}>
					{#if builtInGallery}
						<ShopGallery {showThumbnails} {beside} rootClass={so_o?.gallery} thumbnailsClass={so_o?.thumbnails} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />
					{:else}
						{@render slot_gallery?.()}
					{/if}
				</div>
				<div class={['product-details__column', 'product-details__details', so_o?.details]}>
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					{#if variant_content !== 'blocks' || !slot_details}
						<ShopPrice {showCompareAt} money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={so_o?.price} />
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim() || ''} buttonLabel={buttonLabel?.trim() || ''} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
					{/if}
					{@render slot_details?.()}
					{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's product page: the gallery (a squared 4:3 frame) beside the details from tablet, stacked below it, the
	 * gallery's share of twelve set by the Columns part (--product-split, six by default). The vendor is a small
	 * uppercase line, the title a heading, then the price in Archivo, the options, the purchase row and the
	 * description under a hairline.s.
	 */
	:where(.product-details--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.product-details--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.product-details {
		container-type: inline-size;
		align-content: center;
		--so-shop-gallery-ratio: 4 / 3;
		padding-block: var(--so-space-section);
	}
	.product-details__inner {
		display: grid;
		gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.product-details__columns { --product-split: 6; display: flex; flex-direction: column; gap: var(--so-space-xl); min-width: 0; }
	.product-details__column { min-width: 0; }
	/* The gallery column stacks what it holds (the built-in gallery, or the slot's sections) with a gap the canvas can drag. */
	.product-details__gallery-column { display: flex; flex-direction: column; gap: var(--so-space-lg); }
	.product-details__gallery-column:where(:empty, .product-details__gallery-column--built-in:not(:has(img))) { display: none; }
	@container (max-width: 60rem) {
		.product-details__title { font-size: min(var(--so-text-h1-size), var(--so-text-h2-size)); }
	}
	.product-details__details { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--so-space-md); }
	.product-details__vendor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__vendor { color: color-mix(in srgb, currentColor 78%, transparent); }
	.product-details__title {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	:where(.product-details__details) :global(.shop-price) { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); letter-spacing: var(--so-text-h3-tracking); }
	.product-details__details :global(s:where(.shop-price__was)) { font-size: var(--so-text-body-size); }
	:where(.product-details__details) :global(.shop-options__legend) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); letter-spacing: var(--so-text-eyebrow-tracking); }
	.product-details__details :global(label:where(.shop-options__value)),
	.product-details__details :global(select:where(.shop-options__select)) { font-family: var(--so-text-h3-family); }
	:where(.product-details__details) :global(.shop-buy__stock) { font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); color: var(--so-color-muted); }
	:where(.product-details--tone-inverse .product-details__details) :global(.shop-buy__stock) { color: color-mix(in srgb, currentColor 78%, transparent); }
	:where(.product-details__gallery-column) :global(.shop-gallery__image) { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	:where(.product-details__details) :global(.shop-description) { padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--so-color-border); }
	:where(.product-details--tone-inverse .product-details__details) :global(.shop-description) { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	/* Side by side from tablet: each side takes its share of what the gap leaves; stacked below. */
	@container (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns { flex-direction: row; }
		:where(.product-details--layout-split) .product-details__gallery-column { flex: var(--product-split) 1 0; min-width: 0; }
		:where(.product-details--layout-split) .product-details__details { flex: calc(12 - var(--product-split)) 1 0; min-width: 0; }
	}
	@container (min-width: 1024px) {
		:where(.product-details--layout-split) .product-details__columns { column-gap: var(--so-space-2xl); }
	}
	.product-details:where(.product-details--shape-square) { --so-shop-gallery-ratio: 1; }
	.product-details:where(.product-details--shape-portrait) { --so-shop-gallery-ratio: 4 / 5; }
	.product-details:where(.product-details--shape-wide) { --so-shop-gallery-ratio: 16 / 9; }
	.product-details:where(.product-details--whole) :where(.product-details__gallery-column--built-in) :global(img:where(.shop-gallery__image)) { object-fit: contain; }
	.product-details :global(button:where(.shop-gallery__thumbnail:focus-visible)) { outline-color: var(--so-surface-ink, currentColor); }
	:where(.product-details) :global(.shop-buy__quantity) { border-color: color-mix(in srgb, currentColor 60%, transparent); }
	:where(.product-details) :global(.shop-buy__quantity input) { font-variant-numeric: tabular-nums; }
	.product-details :global(button:where(.shop-buy__button)) { min-width: 0; white-space: normal; }
	.product-details :global(select:where(.shop-options__select)) { width: 100%; min-width: 0; max-width: 100%; }
	:where(.product-details) :global(.shop-options__select option) { background: var(--so-color-surface); color: var(--so-color-text); }
	.product-details :global(label:where(.shop-options__value)) { min-width: 44px; max-width: 100%; justify-content: center; }
	.product-details :global(label:where(.shop-options__value:has(input:focus-visible))) { outline-color: var(--so-surface-ink, currentColor); }
	.product-details :global(:where(.shop-buy__quantity) button:where(:disabled)) { opacity: 0.76; }
	@media (hover: hover) {
		.product-details :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) { background: color-mix(in srgb, currentColor 12%, transparent); }
	}
</style>
