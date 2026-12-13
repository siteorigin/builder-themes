<script>
	/**
	 * One product shares the choice of variant with all its blocks. A studio can sell online or give
	 * collection details and a way to ask. The gallery and buying controls can each be composed in slots.
	 * An unillustrated product keeps a single reading column.
	 */
	import SoLink from '../runtime/Link.svelte';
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
		frame = 'square',
		thumbnailsBeside = false,
		showCompareAt = true,
		showPurchase = true,
		showQuantity = true,
		quantityLabel = '',
		note = '',
		enquiryLabel = '',
		enquiryLink = null,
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
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shop = productDetails(() => ({ product }));
	const hasImage = $derived(shop.variant?.image || shop.product?.featuredImage || shop.product?.images?.nodes?.length);
	const builtIn = $derived(variant_content === 'built-in');
	const hasGallery = $derived(builtIn ? hasImage : slot_gallery || so_editing);
	const enquiry = $derived(has(enquiryLabel) && has(enquiryLink));
</script>

{#if shopOn && shop.status !== 'idle'}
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
		<div class={['product-details__inner', 'so-container', so_o?.container]}>
			<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
			{#if shop.product}
				<div class={['product-details__columns', so_o?.columns]} data-alone={!hasGallery || undefined}>
					{#if hasGallery}
						<div class={['product-details__gallery-column', so_o?.galleryColumn]} data-frame={builtIn ? frame : undefined}>
							{#if builtIn}
								<ShopGallery {showThumbnails} beside={thumbnailsBeside} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} thumbnailsClass={so_o?.thumbnails} />
							{:else}
								{@render slot_gallery?.()}
							{/if}
						</div>
					{/if}
					<div class={['product-details__details', so_o?.details]}>
						{#if showVendor && has(shop.product.vendor)}
							<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>
						{/if}
						<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
						{#if variant_content !== 'blocks'}
							<div class="product-details__built">
								<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} class={so_o?.price} />
								<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
								{#if showPurchase}
									<ShopPurchase
										{showQuantity}
										quantityLabel={quantityLabel.trim()}
										buttonLabel={buttonLabel.trim()}
										rootClass={so_o?.purchase}
										quantityClass={so_o?.quantity}
										stockClass={so_o?.stock}
										buttonClass={so_o?.button}
									/>
								{/if}
							</div>
						{/if}
						{#if slot_details || so_editing}
							<div class={['product-details__extra', so_o?.extra]}>{@render slot_details?.()}</div>
						{/if}
						{#if has(note) || enquiry}
							<div class="product-details__contact">
								{#if has(note)}
									<p class={['product-details__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>
								{/if}
								{#if enquiry}
									<SoLink link={enquiryLink} appearance="text" class={['product-details__enquiry', so_o?.enquiry]} data-so-text={so_text?.('enquiryLabel')}>{enquiryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if showDescription}<ShopDescription class={so_o?.description} />{/if}
					</div>
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-details {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	.product-details:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-details:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-details:where(.product-details--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-details__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.product-details__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
		--product-split: 6;
		width: 100%;
		min-width: 0;
	}
	.product-details__columns:where([data-alone]),
	:where(.product-details--layout-stacked) .product-details__columns {
		max-width: var(--so-container-reading);
		justify-self: center;
	}
	.product-details__gallery-column {
		min-width: 0;
	}
	.product-details__details,
	.product-details__extra {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
	}
	.product-details__extra :global(p) {
		max-width: 29em;
	}
	.product-details__built {
		display: contents;
	}
	.product-details__vendor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--sx-quiet);
	}
	.product-details__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.product-details__built :global(span:where(.shop-price)) {
		font-size: var(--so-text-h3-size);
	}
	.product-details__details :global(div:where(.shop-description)) {
		border-block-start: 1px solid var(--sx-rule);
		padding-block-start: var(--so-space-md);
		max-width: 29em;
	}
	.product-details__contact {
		display: grid;
		gap: var(--so-space-xs);
		justify-items: start;
		border-inline-start: 2px solid var(--so-surface-ink, var(--so-color-brand));
		padding-inline-start: var(--so-space-md);
	}
	.product-details__note {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		max-width: 28em;
	}
	.product-details__contact :global(a:where(.product-details__enquiry)) {
		min-height: max(44px, 2.75rem);
	}
	@media (min-width: 768px) {
		:where(.product-details:not(.product-details--layout-stacked)) .product-details__columns:where(:not([data-alone])) {
			display: flex;
			align-items: start;
		}
		:where(.product-details--layout-reversed) .product-details__columns {
			flex-direction: row-reverse;
		}
		.product-details__gallery-column {
			flex: var(--product-split) 1 0;
		}
		.product-details__details {
			flex: calc(12 - var(--product-split)) 1 0;
		}
	}
	.product-details__gallery-column :global(div:where(.shop-gallery:not(:has(img)))) {
		display: none;
	}
	.product-details__gallery-column:where([data-frame='portrait']) :global(img:where(.shop-gallery__image)) {
		aspect-ratio: 4 / 5;
	}
	.product-details__gallery-column:where([data-frame='fit']) :global(img:where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 46%, transparent);
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		outline: 2px solid currentColor;
		outline-offset: 1px;
	}
	.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.product-details__gallery-column :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}
	.product-details__built :global(span:where(.shop-price)) {
		max-width: 100%;
		font-variant-numeric: tabular-nums;
		line-height: var(--so-text-h3-line-height);
	}
	.product-details__built :global(span:where(.shop-price__now)),
	.product-details__built :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		overflow-wrap: anywhere;
	}
	.product-details__built :global(s:where(.shop-price__was)) {
		font-size: var(--so-text-small-size);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	.product-details__built :global(label:where(.shop-options__value)),
	.product-details__built :global(select:where(.shop-options__select)) {
		/* The radio fills the inside of the label’s one-pixel border. */
		min-width: min(100%, 46px);
		min-height: max(46px, 2.75rem);
		max-width: 100%;
		border-color: color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
	}
	.product-details__built :global(label:where(.shop-options__value)) {
		flex-wrap: wrap;
		justify-content: center;
		padding-inline: var(--so-space-md);
	}
	.product-details__built :global(label:where(.shop-options__value:has(input:checked))) {
		background: color-mix(in srgb, currentColor 8%, transparent);
		box-shadow: inset 0 0 0 1px currentColor;
		border-color: currentColor;
	}
	.product-details__built :global(label:where(.shop-options__value:has(input:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.product-details__built :global(select:where(.shop-options__select)) {
		width: 100%;
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-details__built :global(span:where(.shop-options__name, .shop-options__note)),
	.product-details__built :global(legend) {
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.product-details__built :global(span:where(.shop-options__note)) {
		font-size: var(--so-text-small-size);
	}
	@media (hover: hover) {
		.product-details__built :global(label:where(.shop-options__value:hover)) {
			border-color: currentColor;
		}
	}
	.product-details__built :global(div:where(.shop-buy__quantity)) {
		border-color: color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
	}
	.product-details__built :global(div:where(.shop-buy__quantity) button) {
		color: inherit;
		font-size: var(--so-text-lead-size);
	}
	.product-details__built :global(div:where(.shop-buy__quantity) input) {
		font-variant-numeric: tabular-nums;
	}
	.product-details__built :global(div:where(.shop-buy__quantity) button:where(:disabled)) {
		opacity: 0.82;
	}
	.product-details__built :global(div:where(.shop-buy__quantity) :where(input:focus-visible, button:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -3px;
	}
	.product-details__built :global(button:where(.shop-buy__button)) {
		min-height: max(44px, 3rem);
		width: 100%;
	}
	.product-details__built :global(button:where(.shop-buy__button:disabled)) {
		cursor: default;
	}
	@media (hover: hover) {
		.product-details__built :global(div:where(.shop-buy__quantity) button:where(:enabled:hover)) {
			background-color: color-mix(in srgb, currentColor 8%, transparent);
			border-radius: var(--so-radius-sm);
		}
	}
</style>
