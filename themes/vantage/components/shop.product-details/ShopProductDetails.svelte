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
			'product-details',
			'so-section',
			`product-details--tone-${variant_tone}`,
			`product-details--content-${variant_content}`,
			`product-details--layout-${variant_layout}`,
			variant_layout !== 'stacked' && 'product-details--beside',
			variant_content === 'built-in' && `product-details--shape-${imageShape}`,
			variant_content === 'built-in' && `product-details--fit-${imageFit}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
							<ShopPrice {showCompareAt} money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={so_o?.price} />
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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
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
	/*
	 * The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details.
	 * Plainly: side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.product-details__columns) {
		--product-split: 6;
	}
	@media (min-width: 768px) {
		:where(.product-details--beside .product-details__columns) {
			display: flex;
		}
		:where(.product-details--beside .product-details__columns > .product-details__gallery-column) {
			flex: var(--product-split) 1 0;
			min-width: 0;
		}
		:where(.product-details--beside .product-details__columns > .product-details__details) {
			flex: calc(12 - var(--product-split)) 1 0;
			min-width: 0;
		}
		:where(.product-details--layout-reversed .product-details__gallery-column) {
			order: 1;
		}
	}
</style>
