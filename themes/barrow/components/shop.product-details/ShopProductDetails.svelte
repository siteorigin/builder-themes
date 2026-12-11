<script>
	/**
	 * Product details: one product and the variant a visitor’s options make, shared with every control inside it. The title and
	 * description are always the product’s; its Arrangement says whether the gallery and the controls are built in or the author’s
	 * own blocks, which follow the same options.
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

<section class={['product-details', 'so-section', `product-details--tone-${variant_tone}`, `product-details--content-${variant_content}`, `product-details--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				<!-- The product is named, and priced, before its pictures: first in reading order at every width. From tablet
				     the name sits at the top of the details column, beside the gallery. -->
				<div class="product-details__head">
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					{#if variant_content !== 'blocks'}<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />{/if}
				</div>
				<div class={['product-details__column', 'product-details__column--gallery', so_o?.galleryColumn]}>
					{#if variant_content === 'built-in'}<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />{:else}{@render slot_gallery?.()}{/if}
				</div>
				<div class={['product-details__column', 'product-details__column--details', so_o?.details]}>
					{#if variant_content !== 'blocks'}
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						<ShopPurchase {showQuantity} {buttonLabel} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
					{/if}
					{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
					{@render slot_details?.()}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.product-details {
		padding-block: var(--so-space-xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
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
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split
	   layout: half in Barrow, so the whole picture and its thumbnails fit the first screen. */
	.product-details__columns {
		--product-split: 6;
		display: grid;
		gap: var(--so-space-lg);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* The details read as a decision, in order: title, price, options, the purchase, then the description, set off from
	   the buying controls by a hairline so the facts never crowd the button. */
	:where(.product-details__column) > :global(.shop-description) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	.product-details__vendor {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		opacity: 0.78;
	}
	.product-details__title {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 0.8);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.product-details__head) :global(.product-details__price) {
		font-family: var(--so-text-price-family, inherit);
		font-size: var(--so-text-price-size, var(--so-text-lead-size));
		font-weight: var(--so-text-price-weight, 600);
		letter-spacing: var(--so-text-price-tracking, inherit);
	}
	.product-details__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* From tablet the split layout sets the gallery beside the name and the details, the gallery taking its share of
	   twelve and the details the rest, the shares dividing what the gap leaves. The gap between them is the layout's
	   own, so the owner spaces the stacked columns only. */
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: 0;
			row-gap: var(--so-space-md);
		}
		/* The name and the controls take the columns after the gallery's, set off from it by the layout's gap. */
		:where(.product-details--layout-split .product-details__columns) > .product-details__head,
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--details {
			grid-column: calc(var(--product-split) + 1) / -1;
			padding-inline-start: var(--so-space-2xl);
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__head {
			grid-row: 1;
		}
		/* The gallery stays in view while the long details scroll, so the picture and the buy button are never far apart. */
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--gallery {
			grid-row: 1 / span 2;
			grid-column: 1 / span var(--product-split);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--details {
			grid-row: 2;
		}
	}

	/* Barrow's buy column reads as one decision, in source order: title, price, options, the purchase, a short
	   description of the product, then its facts as a spec sheet. The facts block carries its own hairlines, so the
	   description needs no rule of its own. */
	:where(.product-details__column) > :global(.shop-description) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.product-details__column--details) > :global(:not(.shop-options, .shop-buy, .shop-description)) {
		margin-block-start: var(--so-space-md);
	}
	/* On a phone the product's name still leads every heading below it on the page. */
	.product-details__title {
		font-size: max(calc(var(--so-text-h2-size) * 1.15), calc(var(--so-text-h1-size) * 0.8));
	}
	:where(.product-details__head) :global(.product-details__price) {
		font-variant-numeric: tabular-nums;
	}
</style>
