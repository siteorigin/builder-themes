<script>
	/**
	 * A product sheet, with the order attached to a single ink rule. The built-in and custom controls share
	 * the store's selection. Work priced to order can show an enquiry link in place of a price and controls.
	 * A product without pictures keeps its title and controls at a readable measure.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { picture, productDetails } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		product = null,
		headingLevel = 'h1',
		optionStyle = 'buttons',
		showVendor = false,
		showThumbnails = true,
		thumbnailsBeside = false,
		fitImage = true,
		showQuantity = true,
		showCompareAt = true,
		priceUnit = '',
		quantityLabel = '',
		descriptionFirst = false,
		note = '',
		actionLabel = '',
		actionLink = null,
		so_editing = false,
		so_text,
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

	const text = visitorText();
	const shop = productDetails(() => ({ product }));
	const enquiry = $derived(variant_content === 'enquiry');
	const builtInGallery = $derived(variant_content === 'built-in' || enquiry);
	const hasPictures = $derived([shop.variant?.image, shop.product?.featuredImage, ...(shop.product?.images?.nodes ?? [])].some(image => picture(image)));
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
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
		<ShopNote status={shop.status === 'idle' ? 'none' : shop.status} sampled={shop.unreached} retry={shop.retry}
			loadingMessage={loadingMessage.trim()}
			emptyMessage={emptyMessage.trim() || (shop.status === 'idle' ? text().shopUnavailable : '')}
			errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
		/>
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				{#if !builtInGallery || hasPictures}
					<div class={[
						'product-details__column', 'product-details__gallery-column',
						builtInGallery && fitImage && 'product-details__gallery-column--fit',
						so_o?.galleryColumn
					]}>
						{#if builtInGallery}
							<ShopGallery
								{showThumbnails} beside={thumbnailsBeside}
								rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail}
							/>
						{:else}
							{@render slot_gallery?.()}
						{/if}
					</div>
				{/if}
				<div class={['product-details__column', 'product-details__details', so_o?.details]}>
					<div class="product-details__intro">
						{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					</div>
					{#if showDescription && descriptionFirst}<ShopDescription class={so_o?.description} />{/if}
					{#if variant_content !== 'blocks' && !enquiry}
						{#if shop.variant?.price}
							<div class="product-details__cost">
								<ShopPrice
									money={shop.variant.price} compareAt={shop.variant.compareAtPrice}
									{showCompareAt} class={['product-details__price', so_o?.price]}
								/>
								{#if has(priceUnit)}<span class={['product-details__unit', so_o?.unit]} data-so-text={so_text?.('priceUnit')}>{priceUnit}</span>{/if}
							</div>
						{/if}
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						<ShopPurchase
							{showQuantity} quantityLabel={quantityLabel.trim()} buttonLabel={buttonLabel.trim()}
							rootClass={so_o?.purchase} buttonClass={so_o?.button}
							quantityClass={so_o?.quantity} stockClass={so_o?.stock}
						/>
					{/if}
					{#if !enquiry}{@render slot_details?.()}{/if}
					{#if showDescription && !descriptionFirst}<ShopDescription class={so_o?.description} />{/if}
					{#if has(note) || hasAction}
						<div class="product-details__after">
							{#if has(note)}<p class={['product-details__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
							{#if hasAction}
								<SoLink
									link={actionLink} appearance={enquiry ? 'primary' : 'link'}
									class={['product-details__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}
								>{actionLabel}</SoLink>
							{/if}
						</div>
					{/if}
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
		overflow-wrap: anywhere;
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
		container: product-images / inline-size;
	}
	/* Keep the editor's drop zone. On the published page a vacant gallery leaves no track or gap. */
	.product-details__gallery-column:where(:empty) {
		display: none;
	}
	.product-details__intro {
		display: grid;
		gap: var(--so-space-xs);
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
		color: inherit;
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
	.product-details__cost {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	.product-details__details :global(s:where(.shop-price__was)) {
		color: inherit;
	}
	.product-details__details :global(div:where(.shop-description)) {
		max-width: 64ch;
	}
	.product-details__unit,
	.product-details__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	.product-details__after {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.product-details__after) :global(.product-details__action) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/* Keep drawings and labels intact, including in the thumbnail strip. */
	.product-details__gallery-column :global(div:where(.shop-gallery__frame)) {
		overflow: clip;
	}
	.product-details__gallery-column:where(.product-details__gallery-column--fit) :global(img:where(.shop-gallery__image)),
	.product-details__gallery-column:where(.product-details__gallery-column--fit) :global(button:where(.shop-gallery__thumbnail) img) {
		object-fit: contain;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail[aria-pressed="true"])) {
		border-color: currentColor;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 4px;
	}
	@container product-images (width < 20rem) {
		.product-details__gallery-column :global(div:where(.shop-gallery--beside)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-details__gallery-column :global(ul:where(.shop-gallery__thumbnails)) {
			flex-direction: row;
			width: 100%;
		}
	}

	/* A selected value has an ink edge. The separate outer line follows keyboard focus. */
	.product-details__details :global(label:where(.shop-options__value)),
	.product-details__details :global(select:where(.shop-options__select)) {
		min-width: 0;
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.product-details__details :global(select:where(.shop-options__select)) {
		width: 100%;
	}
	.product-details__details :global(select:where(.shop-options__select) option) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-details__details :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		overflow-wrap: anywhere;
	}
	.product-details__details :global(span:where(.shop-options__swatch)) {
		flex: none;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.product-details__details :global(label:where(.shop-options__value:has(input:checked))) {
		border-color: currentColor;
		background: color-mix(in srgb, currentColor 7%, transparent);
	}
	.product-details__details :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.product-details__details :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}

	.product-details__details :global(div:where(.shop-buy__quantity)) {
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.product-details__details :global(:where(.shop-buy__quantity) input) {
		padding: 0;
		font-variant-numeric: tabular-nums;
	}
	.product-details__details :global(:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.9;
		background: color-mix(in srgb, currentColor 7%, transparent);
		cursor: not-allowed;
	}
	.product-details__details :global(:where(.shop-buy__quantity) button:where(:focus-visible)),
	.product-details__details :global(:where(.shop-buy__quantity) input:where(:focus-visible)) {
		outline-offset: -3px;
	}
	@media (hover: hover) {
		.product-details__details :global(:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background: color-mix(in srgb, currentColor 12%, transparent);
		}
	}

	/* Divide the remaining space after the gutter. A single column stays at a reading width. */
	:where(.product-details--layout-stacked) .product-details__columns,
	.product-details__columns:where(:not(:has(> .product-details__gallery-column:not(:empty)))) {
		max-width: 46rem;
		width: 100%;
		margin-inline: auto;
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns:where(:has(> .product-details__gallery-column:not(:empty))) {
			display: flex;
			column-gap: var(--so-space-2xl);
		}
		:where(.product-details--layout-split) .product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
		:where(.product-details--layout-split) .product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
	}
</style>
