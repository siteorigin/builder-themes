<script>
	/**
	 * The store's product and selected options live here, shared by the built-in controls and the blocks
	 * placed in either column. An empty built-in gallery leaves the full reading width to the details.
	 */
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { picture, productDetails, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h1',
		optionStyle = 'buttons',
		showVendor = false,
		showThumbnails = true,
		shape = 'square',
		fitPictures = true,
		thumbs = 'below',
		showCompareAt = true,
		showQuantity = true,
		quantityLabel = '',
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
	const ratios = { square: '1', landscape: '3 / 2', portrait: '4 / 5' };
	const pictured = $derived([shop?.variant?.image, shop?.product?.featuredImage, ...(shop?.product?.images?.nodes ?? [])].some((image) => picture(image)));
	const hasGallery = $derived(variant_content === 'built-in' ? pictured : !!slot_gallery);
</script>

{#if shopOn || so_editing}
	<section
		class={[
			'product-details',
			'so-section',
			`product-details--tone-${variant_tone}`,
			`product-details--content-${variant_content}`,
			`product-details--layout-${variant_layout}`,
			fitPictures && 'product-details--fit',
			!hasGallery && 'product-details--text',
			so_o?.root,
			className
		]}
		style:--product-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-details__inner', so_o?.container]}>
			<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if shop.product}
				<div class={['product-details__columns', so_o?.columns]}>
					{#if hasGallery}
						<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
							{#if variant_content === 'built-in'}
								<ShopGallery
									{showThumbnails}
									beside={thumbs === 'beside'}
									rootClass={['product-details__gallery', so_o?.gallery]}
									imageClass={['product-details__image', so_o?.image]}
									thumbnailsClass={['product-details__thumbs', so_o?.thumbnails]}
									thumbnailClass={['product-details__thumb', so_o?.thumbnail]}
								/>
							{:else}
								{@render slot_gallery?.()}
							{/if}
						</div>
					{/if}
					<div class={['product-details__column', 'product-details__details', so_o?.details]}>
						{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
						{#if variant_content !== 'blocks'}
							<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} class={so_o?.price} compareClass={so_o?.compare} />
							<ShopOptions
								presentation={optionStyle}
								rootClass={so_o?.options}
								groupClass={so_o?.group}
								legendClass={so_o?.legend}
								optionClass={['product-details__option', so_o?.option]}
								swatchClass={so_o?.swatch}
							/>
							<ShopPurchase
								{showQuantity}
								quantityLabel={quantityLabel?.trim()}
								buttonLabel={buttonLabel?.trim()}
								rootClass={so_o?.purchase}
								quantityClass={['product-details__quantity', so_o?.quantity]}
								buttonClass={['product-details__buy', so_o?.button]}
								stockClass={so_o?.stock}
							/>
						{/if}
						{@render slot_details?.()}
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
	:where(.product-details--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--product-details-accent: var(--so-color-brand);
	}
	:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--product-details-accent: var(--so-color-brand);
	}
	:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--product-details-accent: var(--so-color-accent);
	}

	.product-details {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	:where(.product-details--layout-stacked, .product-details--text) .product-details__inner {
		max-width: var(--so-container-reading);
	}
	.product-details__columns {
		--product-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.product-details__column {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.product-details__gallery-column {
		container-type: inline-size;
	}
	/* A custom gallery slot whose product has no pictures can be empty once the blocks resolve. */
	.product-details__gallery-column:where(:not(:has(> *))) {
		display: none;
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.product-details__vendor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--product-details-accent);
	}
	.product-details__title {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	@container (min-width: 48rem) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: start;
		}
		:where(.product-details--layout-split) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details--layout-split) .product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
	}

	.product-details__gallery-column :global(img:where(.product-details__image)) {
		aspect-ratio: var(--product-shape, 1);
	}
	:where(.product-details--fit) .product-details__gallery-column :global(img:where(.product-details__image)) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	.product-details__gallery-column :global(button:where(.product-details__thumb)) {
		min-width: 44px;
		min-height: 44px;
	}
	.product-details__gallery-column :global(button:where(.product-details__thumb:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@container (width < 23rem) {
		.product-details__gallery-column :global(div:where(.product-details__gallery)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-details__gallery-column :global(ul:where(.product-details__thumbs)) {
			flex-direction: row;
		}
	}

	.product-details__details :global(label:where(.product-details__option)) {
		max-inline-size: 100%;
		min-inline-size: 44px;
		min-block-size: 44px;
		flex-wrap: wrap;
		overflow-wrap: anywhere;
	}
	.product-details__details :global(label:where(.product-details__option:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-details__details :global(select:where(.product-details__option)) {
		min-width: 0;
		max-width: 100%;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		/* design-lint-allow literal-font-size: keep the page at its chosen zoom on phones */
		font-size: max(var(--so-text-body-size), 16px);
	}

	.product-details__details :global(button:where(.product-details__buy)) {
		min-block-size: 44px;
		overflow-wrap: anywhere;
		white-space: normal;
	}
	.product-details__details :global(button:where(.product-details__buy:disabled)) {
		cursor: default;
	}
	.product-details__details :global(div:where(.product-details__quantity)) {
		max-inline-size: 100%;
	}
	.product-details__details :global(div:where(.product-details__quantity)) :global(input) {
		min-inline-size: 3ch;
		font-variant-numeric: tabular-nums;
		/* design-lint-allow literal-font-size: keep the page at its chosen zoom on phones */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.product-details__details :global(div:where(.product-details__quantity)) :global(:where(button, input):where(:focus-visible)) {
		outline-offset: -4px;
	}
</style>
