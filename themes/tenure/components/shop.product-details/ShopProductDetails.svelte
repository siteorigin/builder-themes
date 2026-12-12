<script>
	/**
	 * Product details: one product (the one chosen, else the one the page's address names) and the variant a visitor's
	 * options make, shared with every block inside it. Side by side, its gallery takes its share of twelve beside the
	 * details, which hang from an ink rule: the vendor in small Inter, the name in serif at regular weight, the price
	 * in Inter tabular figures, the options, Add to cart, the Details slot and the description; stacked on phones and
	 * in the Stacked layout. The Arrangement decides what is built in: Built in draws the gallery and the controls;
	 * Your own gallery shows the Gallery slot in place of the gallery; Your own blocks shows the Gallery slot and
	 * leaves the price, options and Add to cart to the blocks in the Details slot. While the store is read, or when it
	 * has no such product or cannot be reached, it says so, with a button to try again.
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.product-details) {
		--product-details-rule: var(--so-color-border);
		--product-details-edge: var(--so-color-text);
		--product-details-mark: var(--so-color-brand);
		--product-details-soft: var(--so-color-muted);
	}
	.product-details {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.product-details--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-details--tone-inverse) {
		--product-details-rule: color-mix(in srgb, currentColor 20%, transparent);
		--product-details-edge: currentColor;
		--product-details-mark: var(--so-color-accent);
		--product-details-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-details__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.product-details__columns {
		--product-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.product-details__column {
		min-width: 0;
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--product-details-edge);
	}
	.product-details__vendor {
		color: var(--product-details-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-details__title {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* The price: Inter, a step above the reading text, in tabular figures. */
	:where(.product-details__details) :global(.shop-price) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.product-details__details) :global(:where(.shop-buy, .shop-options)) {
		align-self: stretch;
	}

	/* Side by side from tablet up: the gallery takes its share of twelve, the details the rest. */
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.product-details--layout-split) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details--layout-split) .product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
	}
</style>
