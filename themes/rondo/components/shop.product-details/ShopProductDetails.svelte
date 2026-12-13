<script>
	/**
	 * One edition at a time. Its plate stands on a low step and the order starts at an ink rule.
	 * The built-in pieces and an author's own blocks share the selected product and options.
	 * When a custom column is empty, the remaining text takes the reading measure.
	 */
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { picture, productDetails } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h1',
		optionStyle = 'buttons',
		showVendor = false,
		showThumbnails = true,
		thumbnailPosition = 'below',
		fitImage = false,
		showStep = true,
		showCompareAt = true,
		quantityLabel = '',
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
	const builtIn = $derived(variant_content === 'built-in');
	const hasPlate = $derived(builtIn
		? !!shop.product && [shop.variant?.image, shop.product.featuredImage, ...shop.product.images.nodes].some(image => picture(image))
		: !!slot_gallery);
</script>

<section class={['product-details', 'so-section', `product-details--tone-${variant_tone}`, `product-details--content-${variant_content}`, `product-details--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote
			status={shop.status} sampled={shop.unreached} retry={shop.retry}
			loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
		/>
		{#if shop.product}
			<div class={['product-details__columns', !hasPlate && 'product-details__columns--text', so_o?.columns]}>
				{#if hasPlate}
					<div class={['product-details__column', so_o?.galleryColumn]}>
						{#if builtIn}
							<div class={['product-details__plate', fitImage && 'product-details__plate--fit', showStep && 'product-details__plate--step']}>
								<ShopGallery
									{showThumbnails} beside={thumbnailPosition === 'beside'}
									rootClass={so_o?.gallery} imageClass={so_o?.image}
									thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail}
								/>
							</div>
						{:else}
							{@render slot_gallery?.()}
						{/if}
					</div>
				{/if}
				<div class={['product-details__column', 'product-details__copy', so_o?.details]}>
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					{#if has(shop.product.title)}<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>{/if}
					{#if variant_content !== 'blocks'}
						<div class="product-details__order">
							<ShopPrice
								money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt}
								class={['product-details__price', so_o?.price]}
							/>
							<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
							<ShopPurchase
								{showQuantity} quantityLabel={quantityLabel.trim()} buttonLabel={buttonLabel.trim()}
								rootClass={so_o?.purchase} buttonClass={so_o?.button}
							/>
						</div>
					{/if}
					{@render slot_details?.()}
					{#if showDescription && (has(shop.product.descriptionHtml) || has(shop.product.description))}
						<ShopDescription class={so_o?.description} />
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.product-details {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
		overflow-wrap: anywhere;
		overflow-x: clip;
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
		gap: var(--so-space-xl);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-details__copy {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	.product-details__order {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-inline-size: 0;
	}
	.product-details__vendor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		margin: 0;
	}
	.product-details__title {
		margin: 0;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.product-details__column) :global(.product-details__price) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.product-details--layout-stacked) .product-details__columns,
	.product-details__columns--text {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	/* The split handle divides the space left after the gap. A section in a narrow column stacks. */
	@container product (min-width: 46rem) {
		:where(.product-details--layout-split) .product-details__columns:where(:not(.product-details__columns--text)) {
			display: flex;
			gap: var(--so-space-xl);
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column {
			flex: calc(12 - var(--product-split)) 1 0;
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column:where(:first-child) {
			flex: var(--product-split) 1 0;
		}
	}
	/* The low field runs from the plate to the edge of the page. It never sits behind a control. */
	:where(.product-details__plate--step) :global(.shop-gallery__frame) {
		position: relative;
		isolation: isolate;
		padding-block-end: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
	}
	:where(.product-details__plate--step) :global(.shop-gallery__frame)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 58% 0;
		inset-inline: -100vi 28%;
		background: var(--so-color-field, var(--so-color-brand));
	}
	/* With a side rail, reserve the step under whichever is taller, the plate or the thumbnails. */
	@container edition (min-width: 24rem) {
		:where(.product-details__plate--step) :global(.shop-gallery--beside:where(:has(.shop-gallery__thumbnails))) {
			position: relative;
			isolation: isolate;
			padding-block-end: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
		}
		:where(.product-details__plate--step) :global(.shop-gallery--beside:where(:has(.shop-gallery__thumbnails)))::before {
			content: '';
			position: absolute;
			z-index: -1;
			inset-block-end: 0;
			inset-inline: -100vi 28%;
			block-size: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
			background: var(--so-color-field, var(--so-color-brand));
		}
		:where(.product-details__plate--step) :global(:where(.shop-gallery--beside:has(.shop-gallery__thumbnails)) .shop-gallery__frame) {
			padding-block-end: 0;
		}
		:where(.product-details__plate--step) :global(:where(.shop-gallery--beside:has(.shop-gallery__thumbnails)) .shop-gallery__frame)::before {
			content: none;
		}
	}
	.product-details__plate {
		container: edition / inline-size;
		min-width: 0;
	}
	.product-details__plate :global(img:where(.shop-gallery__image)),
	.product-details__plate :global(div:where(.shop-gallery__image)),
	.product-details__plate :global(button:where(.shop-gallery__thumbnail)) {
		border-radius: 0;
	}
	.product-details__plate:where(.product-details__plate--fit) :global(img:where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-details__plate :global(button:where(.shop-gallery__thumbnail)) {
		border: var(--so-space-rule, 2px) solid transparent;
	}
	.product-details__plate :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		outline: none;
		border-color: currentColor;
	}
	.product-details__plate :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.product-details__plate :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}
	/* A gallery inside a narrow column cannot fit a side rail, even at a desktop viewport. */
	@container edition (max-width: 23.99rem) {
		.product-details__plate :global(div:where(.shop-gallery--beside)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-details__plate :global(div:where(.shop-gallery--beside) div:where(.shop-gallery__frame)) {
			flex: none;
		}
		.product-details__plate :global(ul:where(.shop-gallery__thumbnails)) {
			flex-flow: row wrap;
		}
		.product-details__plate :global(button:where(.shop-gallery__thumbnail)) {
			width: clamp(48px, 19cqi, 72px);
			height: clamp(48px, 19cqi, 72px);
		}
	}
	:where(.product-details__order) :global(.shop-price) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-details__order :global(s:where(.shop-price__was)) {
		color: inherit;
		text-decoration-thickness: 0.1em;
		text-decoration-color: currentColor;
	}
	.product-details__order :global(span:where(.shop-price__now--sale)) {
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		padding-inline: var(--so-space-xs);
	}
	.product-details__order :global(legend:where(.shop-options__legend)),
	.product-details__order :global(label:where(.shop-options__legend)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-details__order :global(label:where(.shop-options__value)),
	.product-details__order :global(select:where(.shop-options__select)) {
		min-height: 48px;
		min-width: min(48px, 100%);
		max-width: 100%;
		padding: var(--so-space-xs) var(--so-space-md);
		border-radius: var(--so-radius-sm);
		overflow-wrap: anywhere;
	}
	.product-details__order :global(select:where(.shop-options__select)) {
		border: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.product-details__order) :global(.shop-options__select option) {
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.product-details__order :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		justify-content: center;
	}
	.product-details__order :global(span:where(.shop-options__swatch)) {
		border-radius: 0;
		flex: none;
	}
	.product-details__order :global(label:where(.shop-options__value:has(input:checked))) {
		background: var(--so-surface-ink, var(--so-color-text));
		color: var(--so-surface-ink-text, var(--so-color-background));
		border-color: transparent;
		box-shadow: none;
	}
	.product-details__order :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.product-details__order :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
	@media (forced-colors: active) {
		.product-details__order :global(label:where(.shop-options__value:has(input:checked))) {
			outline: 2px solid Highlight;
			outline-offset: -4px;
			text-decoration: underline;
		}
		.product-details__order :global(label:where(.shop-options__value:has(input:focus-visible))) {
			outline: 3px solid Highlight;
			outline-offset: 3px;
		}
	}
	.product-details__order :global(div:where(.shop-buy)) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-sm);
	}
	.product-details__order :global(p:where(.shop-buy__stock)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		overflow-wrap: anywhere;
	}
	.product-details__order :global(button:where(.shop-buy__button)) {
		min-height: 48px;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.product-details__order :global(button:where(.shop-buy__button:disabled)) {
		background: transparent;
		color: inherit;
		border: var(--so-space-rule, 2px) dashed currentColor;
		cursor: default;
	}
	.product-details__order :global(div:where(.shop-buy__quantity)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: var(--so-radius-sm);
		font-variant-numeric: tabular-nums;
	}
	.product-details__order :global(div:where(.shop-buy__quantity) input) {
		border-inline: 1px solid currentColor;
		border-radius: 0;
	}
	.product-details__order :global(div:where(.shop-buy__quantity) button:where(:focus-visible)),
	.product-details__order :global(div:where(.shop-buy__quantity) input:where(:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.product-details__order :global(div:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
</style>
