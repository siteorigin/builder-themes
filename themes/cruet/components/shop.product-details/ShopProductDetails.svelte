<script>
	/**
	 * Product details, Cruet's product page: one product (the one chosen, else the one the page's address names) and the
	 * variant a visitor's options make, shared with every block inside it. Its gallery sits in 4:3 beside the details:
	 * the vendor as a small caption, the name in the display face over a double rule, the price in tabular numerals,
	 * options, Add to cart, the Details slot and its description. The Arrangement decides what is built in: Built in
	 * draws the gallery and the controls; Your own gallery shows the Gallery slot in place of the gallery; Your own
	 * blocks shows the Gallery slot and leaves the price, options and Add to cart to the blocks in the Details slot.
	 * While the store is read, or when it has no such product or cannot be reached, it says so, with a button to try
	 * again. Its options (tone, arrangement, and side by side or stacked) are modifier classes.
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
		showThumbnails = true,
		showQuantity = true,
		showDescription = true,
		buttonLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		unavailableMessage = '',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		slot_gallery = undefined,
		slot_details = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && shop.status !== 'idle');
</script>

{#if available || has(unavailableMessage)}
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
			{#if available}
				<ShopNote
					status={shop.status}
					sampled={shop.unreached}
					retry={shop.retry}
					loadingMessage={has(loadingMessage) ? loadingMessage : ''}
					emptyMessage={has(emptyMessage) ? emptyMessage : ''}
					errorMessage={has(errorMessage) ? errorMessage : ''}
					retryLabel={has(retryLabel) ? retryLabel : ''}
				/>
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
								<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={so_o?.price} />
								<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
								<ShopPurchase {showQuantity} buttonLabel={has(buttonLabel) ? buttonLabel : ''} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
							{/if}
							{@render slot_details?.()}
							{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
						</div>
					</div>
				{/if}
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['product-details__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.product-details) {
		--product-details-ink: var(--so-color-text);
		--product-details-quiet: var(--so-color-muted);
		--product-details-edge: var(--so-color-border);
		--product-details-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--product-details-ground: var(--so-color-surface);
		--product-details-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.product-details--tone-muted) {
		--product-details-ground: var(--so-color-surface);
	}
	:where(.product-details--tone-inverse) {
		--product-details-ink: var(--so-color-on-inverse);
		--product-details-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-details-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-details-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--product-details-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--product-details-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.product-details {
		overflow-wrap: anywhere;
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
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	/* The gallery's pictures are 4:3, the theme's one ratio (the runtime gallery reads this). */
	.product-details {
		--so-shop-gallery-ratio: 4 / 3;
	}
	/*
	 * The Columns' split, in the split layout: how many of twelve columns the gallery takes beside the details.
	 * Side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	.product-details__columns {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		--product-split: 6;
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			column-gap: var(--so-space-2xl);
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__gallery-column) {
			flex: var(--product-split) 1 0;
			min-inline-size: 0;
		}
		:where(.product-details--layout-split .product-details__columns > .product-details__details) {
			flex: calc(12 - var(--product-split)) 1 0;
			min-inline-size: 0;
		}
	}
	.product-details__gallery-column {
		min-inline-size: 0;
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-inline-size: 0;
	}
	.product-details__vendor {
		margin: 0;
		color: var(--product-details-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The name hangs from the masthead's double rule. */
	.product-details__title {
		margin: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 3px double var(--product-details-ink);
		inline-size: 100%;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	/* design-lint-allow selector-weight: the runtime price's rules weigh two classes, so this repeats the class to match */
	:where(.product-details__details) :global(.shop-price.shop-price) {
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
	}
	/* design-lint-allow selector-weight: matches the runtime gallery's weight */
	:where(.product-details) :global(.shop-gallery__image.shop-gallery__image) {
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-details-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--product-details-ground);
	}
	/* design-lint-allow selector-weight: matches the runtime gallery's weight */
	:where(.product-details) :global(.shop-gallery__thumbnail.shop-gallery__thumbnail) {
		border-radius: var(--so-radius-sm);
	}
	:where(.product-details__details) :global(.shop-description) {
		max-inline-size: 60ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.product-details__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
</style>
