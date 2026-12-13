<script>
	/** One product and one selection, shared by the built-in controls and the blocks in both slots. */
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
		pictureShape = 'landscape',
		pictureFit = 'contain',
		thumbnails = 'below',
		pinGallery = true,
		showCompareAt = true,
		showQuantity = true,
		quantityLabel = '',
		descriptionPosition = 'after',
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

	// Leave empty slots open on the canvas. On a published page an empty slot keeps the
	// corresponding store controls until there are blocks to replace them.
	const ownGallery = $derived(variant_content !== 'built-in' && (so_editing || !!slot_gallery));
	const ownDetails = $derived(variant_content === 'blocks' && (so_editing || !!slot_details));
	const pictured = $derived(!!picture(shop.variant?.image) || !!picture(shop.product?.featuredImage) ||
		shop.product?.images?.nodes?.some((image) => picture(image)));
	const described = $derived(has(shop.product?.description) || has(shop.product?.descriptionHtml));

	// A tall picture, long column of blocks or small viewport must still let every thumbnail scroll into view.
	let gallery = $state();
	let fits = $state(false);
	$effect(() => {
		if (!pinGallery || !gallery || so_editing || variant_layout !== 'split') return;
		const column = gallery;
		const measure = () => {
			const top = parseFloat(getComputedStyle(column).insetBlockStart) || 0;
			fits = column.offsetHeight + top + 16 <= window.innerHeight;
		};
		const observer = new ResizeObserver(measure);
		observer.observe(column);
		window.addEventListener('resize', measure);
		measure();
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', measure);
		};
	});
</script>

<section
	class={[
		'product-details',
		'so-section',
		!so_editing && 'product-details--published',
		`product-details--tone-${variant_tone}`,
		`product-details--content-${variant_content}`,
		`product-details--layout-${variant_layout}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-details__inner', so_o?.container]}>
		<ShopNote
			status={shop.status} sampled={shop.unreached} retry={shop.retry}
			loadingMessage={loadingMessage?.trim()} emptyMessage={emptyMessage?.trim()}
			errorMessage={errorMessage?.trim()} retryLabel={retryLabel?.trim()}
		/>
		{#if shop.product}
			<div class={['product-details__columns', so_o?.columns]}>
				{#if ownGallery || pictured || so_editing}
					<div bind:this={gallery} data-shape={pictureShape} data-fit={pictureFit} class={[
						'product-details__column',
						'product-details__gallery-column',
						pinGallery && fits && 'product-details__gallery-column--pinned',
						so_o?.galleryColumn
					]}>
						{#if ownGallery}
							{@render slot_gallery?.()}
						{:else}
							<ShopGallery
								showThumbnails={thumbnails !== 'none'}
								beside={thumbnails === 'beside'}
								rootClass={so_o?.gallery}
								imageClass={so_o?.image}
								thumbnailsClass={so_o?.thumbnails}
								thumbnailClass={so_o?.thumbnail}
							/>
						{/if}
					</div>
				{/if}
				<div class={['product-details__column', 'product-details__details', so_o?.details]}>
					{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
					{#if described && descriptionPosition === 'before'}
						<ShopDescription class={['product-details__description', so_o?.description]} />
					{/if}
					{#if !ownDetails}
						<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} class={so_o?.price} />
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						<ShopPurchase
							{showQuantity}
							quantityLabel={quantityLabel?.trim()}
							buttonLabel={buttonLabel?.trim()}
							rootClass={so_o?.purchase}
							quantityClass={so_o?.quantity}
							buttonClass={so_o?.button}
							stockClass={so_o?.stock}
						/>
					{/if}
					{@render slot_details?.()}
					{#if described && descriptionPosition === 'after'}
						<ShopDescription class={['product-details__description', so_o?.description]} />
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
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
	.product-details {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/*
	 * The Columns' split: how many of twelve columns the gallery takes beside the details. Side by side from tablet up,
	 * stacked below, and when the layout is stacked.
	 */
	.product-details__columns {
		--product-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-xl);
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
	.product-details__column {
		min-width: 0;
	}
	.product-details__gallery-column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
	}
	:where(.product-details--published) .product-details__gallery-column:where(:empty) { display: none; }
	:where(.product-details--published .product-details__columns:has(> :empty)) .product-details__details,
	.product-details__details:where(:only-child),
	:where(.product-details--layout-stacked) .product-details__columns {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	@media screen and (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__gallery-column {
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-md));
		}
		:where(.product-details--layout-split.product-details--published) .product-details__gallery-column--pinned {
			position: sticky;
		}
	}
	.product-details__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.product-details__vendor {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__title {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	/* Ruled steps: price, options, purchase and description hang from hairlines. */
	.product-details__inner :global(.shop-options),
	.product-details__inner :global(.shop-buy),
	:where(.product-details__inner) :global(.product-details__description) {
		padding-block-start: var(--so-space-lg);
		border-block-start: var(--so-border-default);
	}
	:where(.product-details__inner) :global(.product-details__description) {
		max-width: var(--so-container-reading);
	}
	.product-details__inner :global(.shop-description) {
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__vendor,
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-description) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(:is(.shop-options, .shop-buy, .shop-description)) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	/* A fixed frame keeps the controls still while visitors compare pictures of different shapes. */
	.product-details__gallery-column {
		container-type: inline-size;
		--gallery-ratio: 4 / 3;
		--gallery-fit: contain;
	}
	:where(.product-details__gallery-column)[data-shape='square'] { --gallery-ratio: 1; }
	:where(.product-details__gallery-column)[data-shape='portrait'] { --gallery-ratio: 4 / 5; }
	:where(.product-details__gallery-column)[data-fit='cover'] { --gallery-fit: cover; }
	.product-details__gallery-column :global(.shop-gallery) {
		gap: var(--so-space-md);
		flex-direction: column;
		align-items: stretch;
	}
	.product-details__gallery-column :global(.shop-gallery__frame) {
		flex: none;
		overflow: clip;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
	}
	.product-details__gallery-column :global(.shop-gallery__image) {
		aspect-ratio: var(--gallery-ratio);
		border-radius: 0;
		background: var(--so-color-surface);
		object-fit: var(--gallery-fit);
		object-position: center;
	}
	.product-details__gallery-column :global(.shop-gallery__thumbnails) {
		flex-direction: row;
		gap: var(--so-space-xs);
	}
	.product-details__gallery-column :global(.shop-gallery__thumbnail) {
		width: 4rem;
		height: 3.25rem;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
	}
	.product-details__gallery-column :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border: 2px solid var(--so-color-brand);
		padding: 2px;
		outline: 1px solid var(--so-surface-ink, var(--so-color-brand));
		outline-offset: 1px;
	}
	.product-details__gallery-column :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-details__gallery-column :global(.shop-gallery__thumbnail img) {
		object-fit: var(--gallery-fit);
		object-position: center;
	}
	/* Only a picture sets the height of the side rail. Extra thumbnails scroll inside it. */
	@container (min-width: 26rem) {
		.product-details__gallery-column :global(.shop-gallery--beside:has(.shop-gallery__thumbnails)) {
			display: grid;
			grid-template-columns: 5.25rem minmax(0, 1fr);
			gap: var(--so-space-xs);
		}
		.product-details__gallery-column :global(.shop-gallery--beside .shop-gallery__frame) {
			grid-column: 2;
			grid-row: 1;
		}
		.product-details__gallery-column :global(.shop-gallery--beside .shop-gallery__thumbnails) {
			grid-column: 1;
			grid-row: 1;
			height: 0;
			min-height: 100%;
			padding: 4px;
			overflow-y: auto;
			scrollbar-width: thin;
			scroll-padding-block: 4px;
			flex-direction: column;
			flex-wrap: nowrap;
		}
	}
	@media print {
		.product-details__gallery-column :global(.shop-gallery__thumbnails) { display: none; }
		.product-details__gallery-column :global(.shop-gallery--beside:has(.shop-gallery__thumbnails)) { display: block; }
	}
	/* Prices are tabular figures, the current one first and the struck regular price quiet beside it. */
	.product-details__details > :global(.shop-price) {
		gap: 2px var(--so-space-xs);
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-details__details > :global(:where(.shop-price) .shop-price__now) { font-weight: inherit; }
	.product-details__details > :global(:where(.shop-price) .shop-price__was) {
		font-family: var(--so-text-body-family);
		letter-spacing: normal;
		color: var(--so-color-muted);
		font-size: var(--so-text-body-size);
	}
	/* Options: mono legends and a full hit area around each value. */
	.product-details__inner :global(.shop-options) {
		gap: var(--so-space-lg);
	}
	.product-details__inner :global(.shop-options__legend) {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-options__chosen) {
		color: var(--so-color-text);
		font-weight: var(--so-text-h3-weight);
	}
	.product-details__inner :global(.shop-options__value) {
		gap: var(--so-space-xs);
		min-width: 2.75rem;
		max-width: 100%;
		flex-wrap: wrap;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	/* The hidden radio spans the whole button, border included, so the target is the button's own size. */
	.product-details__inner :global(.shop-options__value input) {
		inset: -1px;
		width: calc(100% + 2px);
		height: calc(100% + 2px);
	}
	.product-details__inner :global(.shop-options__value:has(input:checked)) {
		border-color: var(--so-color-brand);
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px var(--so-color-brand);
		color: var(--so-color-brand-strong);
	}
	.product-details__inner :global(.shop-options__value:has(input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-details__inner :global(.shop-options__value--off) {
		color: var(--so-color-muted);
		border-style: dashed;
	}
	.product-details__inner :global(.shop-options__name) { min-width: 0; }
	.product-details__inner :global(.shop-options__note) {
		font-size: var(--so-text-eyebrow-size);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-options__swatch) {
		flex: none;
		border-color: color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
	}
	.product-details__inner :global(.shop-options__select) {
		max-width: 100%;
		min-width: 0;
		width: 100%;
		font-size: var(--so-text-body-size);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-details__inner :global(.shop-options__select:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (forced-colors: active) {
		.product-details__inner :global(.shop-options__value:has(input:checked)) {
			outline: 2px solid Highlight;
			outline-offset: -4px;
		}
		.product-details__inner :global(.shop-options__value input) {
			position: static;
			width: 1rem;
			height: 1rem;
			opacity: 1;
		}
	}
	/* Purchase: a mono stock line, a joined quantity stepper, one primary action. */
	.product-details__inner :global(.shop-buy) {
		gap: var(--so-space-md);
	}
	.product-details__inner :global(.shop-buy__stock) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-details__inner :global(.shop-buy__result) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.product-details__inner :global(.shop-buy__row) {
		align-items: stretch;
	}
	.product-details__inner :global(.shop-buy__quantity) {
		overflow: clip;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
	}
	@media (hover: hover) {
		.product-details__inner :global(.shop-buy__quantity button:hover:not(:disabled)) {
			background: var(--so-color-surface-alt);
		}
	}
	.product-details__inner :global(.shop-buy__quantity button:focus-visible),
	.product-details__inner :global(.shop-buy__quantity input:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: -3px;
	}
	.product-details__inner :global(.shop-buy__button:disabled) {
		cursor: default;
		box-shadow: none;
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-options__legend),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-buy__stock),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-buy__result),
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-price__was) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.product-details--tone-inverse) .product-details__inner :global(.shop-options__chosen) {
		color: var(--so-color-on-inverse);
	}
</style>
