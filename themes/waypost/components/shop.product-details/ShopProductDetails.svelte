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
	:where(.product-details--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--product-details-muted: var(--so-color-muted);
		--product-details-accent: var(--so-color-brand);
		--product-details-rule: var(--so-color-border);
	}
	:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--product-details-muted: var(--so-color-muted);
		--product-details-accent: var(--so-color-brand);
		--product-details-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--product-details-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--product-details-accent: var(--so-color-accent);
		--product-details-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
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
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.product-details__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--product-details-accent);
	}
	.product-details__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.product-details__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--product-details-muted);
	}

	.product-details__columns {
		gap: var(--so-space-xl);
		align-items: start;
	}
	@media (max-width: 767.98px) {
		.product-details__columns {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/*
	 * The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details.
	 * Plainly: side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	.product-details__columns {
		--product-split: 6;
	}
	@media (min-width: 768px) {
		.product-details__columns {
			display: flex;
		}
		.product-details__columns:where(.product-details--layout-stacked *) {
			flex-direction: column;
			align-items: stretch;
			row-gap: 0;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__gallery-column) {
			flex: var(--product-split) 1 0;
			min-width: 0;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__details) {
			flex: calc(12 - var(--product-split)) 1 0;
			min-width: 0;
		}
	}
</style>
