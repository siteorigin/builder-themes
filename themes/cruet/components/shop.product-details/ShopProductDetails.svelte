<script>
	/**
	 * The order page. A matted picture and short thumbnail rail sit beside the name, price and order controls.
	 * The gallery, price and choices all read the same product and selected variant, whether placed as a set
	 * or as individual blocks. A gallery without pictures gives its space back to the order.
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
		pictureShape = 'landscape',
		thumbnailPosition = 'below',
		showCompareAt = true,
		showQuantity = true,
		quantityLabel = '',
		note = '',
		descriptionFirst = false,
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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && shop.status !== 'idle');
	const images = $derived([shop.variant?.image, ...(shop.product?.images.nodes ?? []), shop.product?.featuredImage]);
	const builtIn = $derived(variant_content === 'built-in');
	const showGallery = $derived(builtIn ? images.some((image) => picture(image)) : so_editing || slot_gallery);
	const description = $derived(showDescription && (has(shop.product?.description) || has(shop.product?.descriptionHtml)));
</script>

<!-- The tab order follows the layout, including on a phone. -->
{#snippet gallery()}
	{#if showGallery}
		<div class={['product-details__column', 'product-details__gallery-column', so_o?.galleryColumn]}>
			{#if builtIn}
				<div class={['product-details__plate', `product-details__plate--${pictureShape}`]}>
					<ShopGallery
						{showThumbnails}
						beside={thumbnailPosition === 'beside'}
						rootClass={so_o?.gallery}
						imageClass={so_o?.image}
						thumbnailsClass={so_o?.thumbnails}
						thumbnailClass={so_o?.thumbnail}
					/>
				</div>
			{:else}
				{@render slot_gallery?.()}
			{/if}
		</div>
	{/if}
{/snippet}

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
						{#if variant_layout !== 'reversed'}{@render gallery()}{/if}
						<div class={['product-details__column', 'product-details__details', so_o?.details]}>
							{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
							<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
							{#if description && descriptionFirst}<ShopDescription class={so_o?.description} />{/if}
							{#if variant_content !== 'blocks'}
								<ShopPrice
									money={shop.variant?.price}
									compareAt={shop.variant?.compareAtPrice}
									{showCompareAt}
									class={so_o?.price}
									compareClass={so_o?.compare}
								/>
								<ShopOptions
									presentation={optionStyle}
									rootClass={so_o?.options}
									groupClass={so_o?.group}
									legendClass={so_o?.legend}
									optionClass={so_o?.option}
									swatchClass={so_o?.swatch}
								/>
								<ShopPurchase
									{showQuantity}
									quantityLabel={has(quantityLabel) ? quantityLabel : ''}
									buttonLabel={has(buttonLabel) ? buttonLabel : ''}
									rootClass={so_o?.purchase}
									quantityClass={so_o?.quantity}
									buttonClass={so_o?.button}
									stockClass={so_o?.stock}
								/>
							{/if}
							{@render slot_details?.()}
							{#if has(note)}
								<p data-so-text={so_text?.('note')} class={['product-details__note', so_o?.note]}>{note}</p>
							{/if}
							{#if description && !descriptionFirst}<ShopDescription class={so_o?.description} />{/if}
						</div>
						{#if variant_layout === 'reversed'}{@render gallery()}{/if}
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
	}
	:where(.product-details--tone-inverse) {
		--product-details-ink: var(--so-color-on-inverse);
		--product-details-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-details-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-details-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--product-details-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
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
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	/* The handle divides the space between the two columns. In a narrow frame, read down the page. */
	.product-details__columns {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		--product-split: 6;
	}
	.product-details__gallery-column {
		min-inline-size: 0;
	}
	/* A custom gallery block can have no pictures for this product. */
	.product-details__gallery-column:where(:not(:has(*))) {
		display: none;
	}
	:where(.product-details--layout-stacked) .product-details__columns,
	.product-details__columns:where(:not(:has(.product-details__gallery-column > *))) {
		inline-size: 100%;
		max-inline-size: var(--so-container-menu, var(--so-container-content));
		margin-inline: auto;
	}
	@container (min-width: 44rem) {
		:where(.product-details:not(.product-details--layout-stacked)) .product-details__columns {
			flex-direction: row;
			column-gap: var(--so-space-2xl);
		}
		:where(.product-details:not(.product-details--layout-stacked)) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		:where(.product-details:not(.product-details--layout-stacked)) .product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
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
		font-size: min(var(--so-text-h1-size), max(var(--so-text-h3-size), 8cqi));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.product-details__note {
		margin: 0;
		inline-size: 100%;
		padding-block: var(--so-space-sm);
		border-block: 1px dotted var(--product-details-rule);
		color: var(--product-details-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		white-space: pre-line;
	}
	/* design-lint-allow-component selector-weight: the runtime scopes its commerce controls, so the column leads */
	.product-details__details :global(.shop-description) {
		max-inline-size: min(100%, 60ch);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.product-details__plate {
		min-inline-size: 0;
		max-inline-size: 100%;
		container-type: inline-size;
		--so-shop-gallery-ratio: 4 / 3;
	}
	.product-details__plate--square { --so-shop-gallery-ratio: 1; }
	.product-details__plate--portrait { --so-shop-gallery-ratio: 4 / 5; }
	.product-details__plate--wide { --so-shop-gallery-ratio: 16 / 9; }
	.product-details__plate--whole :global(.shop-gallery__image) {
		object-fit: contain;
	}
	.product-details__plate :global(.shop-gallery__image) {
		box-sizing: border-box;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-details-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--product-details-ground);
	}
	.product-details__plate :global(.shop-gallery__thumbnail) {
		inline-size: 4.5rem;
		block-size: 3.375rem;
		border-radius: var(--so-radius-sm);
	}
	.product-details__plate :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 2px dashed currentColor;
		outline-offset: var(--so-space-2xs);
	}
	/* A long rail could grow far past the picture. Let it wrap below on a narrow mat or from six prints. */
	.product-details__plate :global(.shop-gallery--beside) {
		flex-direction: column;
		align-items: stretch;
	}
	.product-details__plate :global(.shop-gallery--beside .shop-gallery__frame) {
		flex: auto;
	}
	.product-details__plate :global(.shop-gallery--beside .shop-gallery__thumbnails) {
		flex-direction: row;
	}
	@container (min-width: 27rem) {
		.product-details__plate :global(.shop-gallery--beside:not(:has(li:nth-child(6)))) {
			flex-direction: row-reverse;
			align-items: flex-start;
		}
		.product-details__plate :global(.shop-gallery--beside:not(:has(li:nth-child(6))) .shop-gallery__frame) {
			flex: 1;
		}
		.product-details__plate :global(.shop-gallery--beside:not(:has(li:nth-child(6))) .shop-gallery__thumbnails) {
			flex-direction: column;
		}
	}
	@media (scripting: none), print {
		.product-details__plate :global(.shop-gallery__thumbnails) {
			display: none;
		}
	}
	.product-details__details :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		font-variant-numeric: lining-nums tabular-nums;
	}
	.product-details__details :global(.shop-price__was) {
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	.product-details__details :global(.shop-options) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.product-details__details :global(.shop-options__legend) {
		max-inline-size: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__details :global(.shop-options__chosen) {
		text-transform: none;
		letter-spacing: 0;
		font-size: var(--so-text-small-size);
	}
	.product-details__details :global(.shop-options__value),
	.product-details__details :global(.shop-options__select) {
		min-inline-size: 0;
		max-inline-size: 100%;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 65%, transparent);
		padding: var(--so-space-xs) var(--so-space-md);
	}
	.product-details__details :global(.shop-options__select) {
		inline-size: 100%;
	}
	.product-details__details :global(.shop-options__select option) {
		color: var(--so-color-text);
		background-color: var(--so-color-background);
	}
	.product-details__details :global(.shop-options__value) {
		min-block-size: 3rem;
		min-inline-size: min(3rem, 100%);
		flex-wrap: wrap;
	}
	.product-details__details :global(.shop-options__value:has(input:checked)) {
		background-color: color-mix(in srgb, currentColor 7%, transparent);
		border-color: currentColor;
	}
	.product-details__details :global(.shop-options__value:has(input:focus-visible)) {
		outline: 2px dashed currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.product-details__details :global(.shop-options__swatch) {
		flex: none;
		border-radius: var(--so-radius-sm);
	}
	@media (forced-colors: active) {
		.product-details__details :global(.shop-options__value:has(input:checked)) {
			border: 3px double Highlight;
		}
	}
	.product-details__details :global(.shop-buy) {
		inline-size: 100%;
		max-inline-size: 100%;
	}
	.product-details__details :global(.shop-buy__stock),
	.product-details__details :global(.shop-buy__result) {
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-details__details :global(.shop-buy__quantity) {
		max-inline-size: 100%;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 65%, transparent);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.product-details__details :global(.shop-buy__quantity button:disabled) {
		opacity: 1;
		color: color-mix(in srgb, currentColor 76%, transparent);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
	}
	.product-details__details :global(.shop-buy__quantity input) {
		padding-inline: 0;
	}
	.product-details__details :global(.shop-buy__button) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-details__details :global(.shop-buy__button:disabled) {
		opacity: 1;
		background-color: transparent;
		color: inherit;
		border: 1px dashed currentColor;
		box-shadow: none;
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
