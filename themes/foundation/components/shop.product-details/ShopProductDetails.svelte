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
		imageShape = 'square',
		imageFit = 'cover',
		thumbnailPosition = 'below',
		showCompareAt = true,
		quantityLabel = '',
		descriptionPosition = 'after',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		slot_gallery = undefined,
		slot_details = undefined,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	const pictured = $derived(!!(shop.variant?.image || shop.product?.images?.nodes?.length || shop.product?.featuredImage));
	const gallery = $derived(variant_content === 'built-in' ? pictured : !!slot_gallery || so_editing);
</script>

{#if so_editing || shop.status !== 'idle'}
	<section
		class={[
			'product-details', 'so-section',
			`product-details--tone-${variant_tone}`,
			`product-details--content-${variant_content}`,
			`product-details--layout-${variant_layout}`,
			variant_layout !== 'stacked' && 'product-details--beside',
			variant_content === 'built-in' && `product-details--shape-${imageShape}`,
			variant_content === 'built-in' && `product-details--fit-${imageFit}`,
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['product-details__inner', so_o?.container]}>
			<ShopNote
				status={shop.status}
				sampled={shop.unreached}
				retry={shop.retry}
				loadingMessage={loadingMessage?.trim()}
				emptyMessage={emptyMessage?.trim()}
				errorMessage={errorMessage?.trim()}
				retryLabel={retryLabel?.trim()}
			/>
			{#if shop.product}
				<div class={['product-details__columns', so_o?.columns]}>
					{#if gallery}
						<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
							{#if variant_content === 'built-in'}
								<ShopGallery {showThumbnails} beside={thumbnailPosition === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
							{:else}
								{@render slot_gallery?.()}
							{/if}
						</div>
					{/if}
					<div class={['product-details__column', 'product-details__details', so_o?.details]}>
						{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
						{#if showDescription && descriptionPosition === 'before'}<ShopDescription class={so_o?.description} />{/if}
						{#if variant_content !== 'blocks'}
							<ShopPrice {showCompareAt} money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />
							<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
							<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim()} buttonLabel={buttonLabel?.trim()} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
						{/if}
						{@render slot_details?.()}
						{#if showDescription && descriptionPosition === 'after'}<ShopDescription class={so_o?.description} />{/if}
					</div>
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-details {
		padding-block: var(--so-space-section);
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
		container: product / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split
	   layout. */
	.product-details__columns {
		--product-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-details__gallery-column {
		container: product-photo / inline-size;
	}
	.product-details__details {
		overflow-wrap: anywhere;
	}
	/* No blank half-page when the store has no picture for this item. */
	.product-details__columns:where(:not(:has(.product-details__gallery-column))),
	:where(.product-details--layout-stacked) .product-details__columns {
		max-width: var(--so-container-reading);
		width: 100%;
		margin-inline: auto;
	}
	.product-details__vendor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.product-details--tone-inverse) .product-details__vendor {
		color: var(--so-color-accent);
	}
	.product-details__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.product-details__column) :global(.product-details__price) {
		font-size: var(--so-text-lead-size);
	}
	/* The split layout sets the gallery beside the details, the gallery taking its share of twelve (half by
	   default) and the details the rest: a row of two, the shares dividing what the gap leaves. The gap between them is
	   the layout's own, so the owner spaces the stacked columns only. */
	@container product (min-width: 44rem) {
		:where(.product-details--beside) .product-details__columns {
			display: flex;
			gap: var(--so-space-2xl);
		}
		:where(.product-details--beside .product-details__columns) > .product-details__column {
			flex: calc(12 - var(--product-split)) 1 0;
		}
		:where(.product-details--beside .product-details__columns) > .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details--layout-reversed) .product-details__gallery-column {
			order: 1;
		}
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.product-details) {
		:scope:where(.product-details--shape-square) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 1;
		}
		:scope:where(.product-details--shape-landscape) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 4 / 3;
		}
		:scope:where(.product-details--shape-portrait) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 4 / 5;
		}
		:scope:where(.product-details--shape-wide) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 16 / 9;
		}
		:scope:where(.product-details--shape-original) :global(:where(.shop-gallery__image)) {
			aspect-ratio: auto;
		}
		:scope:where(.product-details--fit-contain) :global(:where(.shop-gallery__image)) {
			object-fit: contain;
		}

		:scope:where(.product-details--content-built-in) :global(:where(.shop-gallery__thumbnail:focus-visible)) {
			outline-color: currentColor;
		}
		:scope:where(.product-details--content-built-in) :global(:where(.shop-gallery__thumbnail)) {
			max-width: 100%;
		}
		:scope:where(.product-details--content-built-in) :global(:where(.shop-gallery__thumbnails)) {
			gap: var(--so-space-sm);
		}
		/* The width the gallery has, even in another component's column. */
		@container product-photo (width < 24rem) {
			:scope:where(.product-details--content-built-in) :global(:where(.shop-gallery--beside)) {
				flex-direction: column;
				align-items: stretch;
			}
			:scope:where(.product-details--content-built-in) :global(:where(.shop-gallery--beside .shop-gallery__thumbnails)) {
				flex-direction: row;
			}
		}

		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-options__value)) {
			min-block-size: 46px;
			min-inline-size: 46px;
			max-inline-size: 100%;
			overflow-wrap: anywhere;
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-options__name, .shop-options__legend, .shop-options__select)) {
			min-width: 0;
			max-width: 100%;
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-options__select)) {
			width: 100%;
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-options__select option)) {
			color: var(--so-color-text);
			background: var(--so-color-surface);
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-options__value:has(input:focus-visible))) {
			outline-color: currentColor;
		}

		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-buy__button, .shop-buy__quantity)) {
			min-width: 0;
			max-width: 100%;
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-buy__button)) {
			white-space: normal;
			overflow-wrap: anywhere;
		}
		:scope:where(:not(.product-details--content-blocks)) :global(:where(.shop-buy__quantity input)) {
			flex: 1 1 auto;
		}
	}
</style>
