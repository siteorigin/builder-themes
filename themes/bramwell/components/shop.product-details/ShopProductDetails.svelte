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
						<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />
					{:else}
						{@render slot_gallery?.()}
					{/if}
				</div>
				<div class={['product-details__column', 'product-details__details', so_o?.details]}>
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					{#if variant_content !== 'blocks'}
						<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />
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
	/* The section: its tone paints the ground, and prices anywhere in it set in tabular figures. */
	.product-details {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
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
	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split layout. */
	.product-details__columns {
		--product-split: 6;
		display: grid;
		gap: var(--so-space-xl);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	/* The details hang from one ink rule, the title, price, options and button under it. */
	.product-details__details {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.product-details__vendor {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.product-details--tone-inverse) .product-details__vendor {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	.product-details__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.product-details__column) :global(.product-details__price) {
		font-size: var(--so-text-lead-size);
	}
	/* From tablet the split layout sets the gallery beside the details, the gallery taking its share of twelve (half by
	   default) and the details the rest: a row of two, the shares dividing what the gap leaves. The gap between them is
	   the layout's own, so the owner spaces the stacked columns only. */
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			display: flex;
			gap: var(--so-space-2xl);
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column {
			flex: calc(12 - var(--product-split)) 1 0;
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column:where(:first-child) {
			flex: var(--product-split) 1 0;
		}
	}
</style>
