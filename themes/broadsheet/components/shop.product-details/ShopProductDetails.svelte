<script>
	/**
	 * Broadsheet's product details, the bookshop's: one product (the one chosen, else the one the page's address names)
	 * and the variant a visitor's options make, shared with every block inside it. It opens like an article: the
	 * product's type as a small-caps kicker, its title at the first heading's size across the full measure, and its
	 * vendor (the author or the press) as a small-caps byline under it. Then the cover spread: the gallery as a plate at
	 * 4:5 in a narrow start column, and beside it a compact order row (price, options, Add to cart), the Details slot on
	 * a row of its own, and the description, both on a short reading measure. Stacked, the head and the spread share one
	 * centred column on the reading measure; on phones the same pieces run down one column.
	 *
	 * The Arrangement decides what is built in: Built in draws the gallery and the controls; Your own gallery shows the
	 * Gallery slot in place of the gallery; Your own blocks shows the Gallery slot and leaves the price, options and Add
	 * to cart to the blocks in the Details slot, which then make the order row. While the store is read, or when it has
	 * no such product or cannot be reached, it says so, with a button to try again.
	 *
	 * The runtime draws the gallery and the controls, and its own rules weigh more than a section's, so these styles add
	 * only what it leaves to the theme and steer the tokens it reads. The plate's 4:5 is a minimum height on the frame's
	 * own width, and the resting edges of the thumbnails and option values are outlines at 3:1 over the runtime's fainter
	 * borders: each only while the placement leaves that part unstyled, so a part's own Aspect ratio or Border holds.
	 * The product's type is shown as the kicker only when the store gives one.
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
		showVendor = true,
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
	/** Whether the placement styles a part itself; the editor's own part markers do not count. */
	const own = (part) => /(^|\s)so-o-/.test(so_o?.[part] ?? '');
</script>

<section
	class={[
		'product-details',
		'so-section',
		`product-details--tone-${variant_tone}`,
		`product-details--content-${variant_content}`,
		`product-details--layout-${variant_layout}`,
		!own('image') && 'product-details--plate',
		!own('thumbnail') && 'product-details--edged-thumbnails',
		!own('option') && 'product-details--edged-options',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} retryLabel={has(retryLabel) ? retryLabel : ''} />
	{#if shop.product}
		<div class="product-details__head">
			{#if has(shop.product.productType)}<p class="product-details__kicker">{shop.product.productType}</p>{/if}
			<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{shop.product.title}</svelte:element>
			{#if showVendor && has(shop.product.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
		</div>
		<div class="product-details__spread">
			<div class="product-details__cover">
				{#if variant_content === 'built-in'}
					<div class="product-details__gallery">
						<ShopGallery {showThumbnails} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />
					</div>
				{:else}
					{@render slot_gallery?.()}
				{/if}
			</div>
			<div class="product-details__text">
				<div class={['product-details__order', variant_content !== 'blocks' && 'product-details__order--built']}>
					{#if variant_content !== 'blocks'}
						<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />
						<div class="product-details__options">
							<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						</div>
						<div class="product-details__buy">
							<ShopPurchase {showQuantity} buttonLabel={has(buttonLabel) ? buttonLabel : ''} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
						</div>
					{:else}
						{@render slot_details?.()}
					{/if}
				</div>
				{#if variant_content !== 'blocks'}<div class="product-details__more">{@render slot_details?.()}</div>{/if}
				{#if showDescription}<ShopDescription class={['product-details__description', so_o?.description]} />{/if}
			</div>
		</div>
	{/if}
</section>

<style>
	.product-details {
		container: product-details / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.product-details:where(.product-details--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-details:where(.product-details--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The head, like an article's: the kicker, the title across the full measure, the byline close under it. */
	.product-details__head {
		margin-block-end: var(--so-space-2xl);
	}
	.product-details__kicker {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.product-details--tone-inverse) .product-details__kicker {
		color: var(--so-color-accent);
	}
	.product-details__title {
		max-width: 20em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.product-details__vendor {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__vendor {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/*
	 * The spread. One column on a phone and when Stacked: the cover (at a cover's size), the order row, the description.
	 * Side by side once the section's content is 42rem wide (its own width, not the screen's): the cover in a start
	 * column never under 17rem, the order row and description in the wide one, both from the same top line. A cover
	 * column with nothing in it (an empty Gallery slot) closes.
	 */
	.product-details__spread {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-2xl);
		align-items: start;
	}
	.product-details__cover {
		inline-size: 100%;
		max-inline-size: 24rem;
		min-width: 0;
	}
	.product-details__cover:where(:not(:has(*))) {
		display: none;
	}
	.product-details__text {
		container: product-details-order / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	@container product-details (min-width: 42rem) {
		.product-details__spread:where(.product-details--layout-split *) {
			grid-template-columns: minmax(17rem, 1fr) minmax(0, 2fr);
		}
		.product-details__spread:where(.product-details--layout-split *):where(:not(:has(.product-details__cover > *))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.product-details__cover:where(.product-details--layout-split *) {
			max-inline-size: none;
		}
	}
	@media (min-width: 768px) {
		/* Stacked: the head and the spread share one centred column on the reading measure, set from its start. */
		.product-details__head:where(.product-details--layout-stacked *),
		.product-details__spread:where(.product-details--layout-stacked *) {
			max-inline-size: min(var(--so-container-reading), 32rem);
			margin-inline: auto;
		}
	}

	/*
	 * The order row. Built in: the price, then the options and Add to cart on one start edge, the dropdowns filling the
	 * column; once the column is 45rem wide, the options and a 24rem Add to cart group side by side in tracks of their
	 * own under the price, the row no wider than 43rem and Add to cart level with the first choice (with no options, it
	 * stands under the price on the same start edge). With your own blocks, they run on in a wrapping row.
	 */
	.product-details__order {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--so-space-lg);
	}
	.product-details__order:where(:not(:has(*))) {
		display: none;
	}
	:where(.product-details__order) > :global(*) {
		min-width: 0;
	}
	/* The price takes the first line on its own, as a rate does; the controls follow on the next, their feet level. */
	:where(.product-details__order) > :global(.product-details__price),
	:where(.product-details__order) > :global(.product-price) {
		flex-basis: 100%;
	}
	.product-details__order:where(.product-details__order--built) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		justify-items: start;
	}
	.product-details__options {
		justify-self: stretch;
		min-width: 0;
	}
	/* Add to cart keeps a compact width of its own, the quantity and the button filling it. */
	.product-details__buy {
		inline-size: min(100%, 26rem);
	}
	@container product-details-order (min-width: 45rem) {
		.product-details__order:where(.product-details__order--built) {
			grid-template-columns: minmax(0, 1fr) 24rem;
			max-inline-size: 43rem;
		}
		:where(.product-details__order) > :global(.product-details__price) {
			grid-column: 1 / -1;
		}
		/*
		 * Add to cart stands from the first choice's top line, so what came of adding grows under the controls, by the
		 * Purchase area's own gap, and never lifts the button.
		 */
		.product-details__buy {
			align-self: start;
			inline-size: 100%;
		}
		/* With no options to choose, Add to cart takes the row under the price, on its start edge, at its own width. */
		.product-details__buy:where(.product-details__options:not(:has(*)) + *) {
			grid-column: 1 / -1;
			inline-size: min(100%, 24rem);
		}
	}
	/* The Details slot: a row of its own after the controls, its prose on a short measure. */
	/*
	 * The Details slot: a row of its own close under the controls, its plain prose small in the secondary ink, on a short
	 * measure; then a full space before the synopsis.
	 */
	.product-details__more {
		max-inline-size: min(var(--so-container-reading), 50ch);
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-xl));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__more {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.product-details__options:where(:not(:has(*))) {
		display: none;
	}
	.product-details__more:where(:not(:has(*))) {
		display: none;
	}
	:where(.product-details__order) :global(.product-details__price) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.product-details__order) :global(:where(.product-details__price) .shop-price__was) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The options: each name a small-caps kicker, the values square buttons in the label face, edges at 3:1. */
	:where(.product-details__options) :global(.shop-options__legend) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.product-details__options) :global(.shop-options__chosen),
	:where(.product-details__options) :global(.shop-options__note) {
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	:where(.product-details__options) :global(.shop-options__value),
	:where(.product-details__options) :global(.shop-options__select) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The dropdowns fill a narrow column; beside Add to cart they keep a short measure. */
	:where(.product-details__options) :global(.shop-options__select) {
		inline-size: 100%;
	}
	@container product-details-order (min-width: 45rem) {
		:where(.product-details__options) :global(.shop-options__select) {
			max-inline-size: min(100%, 32ch);
		}
	}
	/*
	 * The unseen radio covers the whole value, centred on it and reaching past its edge (one of its own as heavy as the
	 * smallest space, too), so the target is at least 44 px each way.
	 */
	:where(.product-details__options) :global(label.shop-options__value input) {
		inset: calc(-1 * var(--so-space-2xs));
		inline-size: auto;
		block-size: auto;
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	:where(.product-details__options) :global(.shop-options__value:where(:has(input:checked))) {
		background-color: color-mix(in srgb, currentColor 8%, transparent);
	}
	/*
	 * Unstyled values: a resting edge at 3:1 over the runtime's fainter border, which its two-class rule keeps out of a
	 * section's reach. A placement that styles the Option value draws its own (or none), and this steps aside.
	 */
	:where(.product-details--edged-options .product-details__options) :global(.shop-options__value),
	:where(.product-details--edged-options .product-details__options) :global(.shop-options__select) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}
	:where(.product-details--edged-options .product-details__options) :global(.shop-options__value:where(:has(input:checked))) {
		outline-color: currentColor;
	}
	:where(.product-details__options) :global(.shop-options__select:where(:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}

	/* Add to cart: the stock as a small-caps line, the quantity square with its edge at 3:1, the button beside it. */
	:where(.product-details__buy) :global(.shop-buy__stock) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	:where(.product-details__buy) :global(.shop-buy__quantity) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}
	:where(.product-details__buy) :global(div.shop-buy__quantity input),
	:where(.product-details__buy) :global(div.shop-buy__quantity button) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.product-details__buy) :global(.shop-buy__result) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/*
	 * The cover: a plate at 4:5 by default (the runtime draws it square; its frame measures its own width). A placement
	 * that styles the Main image keeps its own ratio, square or wide.
	 */
	:where(.product-details--plate .product-details__gallery) :global(.shop-gallery__frame) {
		container-type: inline-size;
	}
	:where(.product-details--plate .product-details__gallery) :global(.shop-gallery__image) {
		min-block-size: 125cqi;
	}
	/* The tray leaves room round each thumbnail, so the chosen and focus rings drawn outside it never touch the next. */
	:where(.product-details__gallery) :global(.shop-gallery__thumbnails > li) {
		padding: var(--so-space-2xs);
	}
	/* The thumbnails at the cover's shape; unstyled, a resting edge at 3:1 over the runtime's faint one. */
	:where(.product-details__gallery) :global(.shop-gallery__thumbnail) {
		min-block-size: 90px;
	}
	:where(.product-details--edged-thumbnails .product-details__gallery) :global(.shop-gallery__thumbnail) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}

	/* The description, the merchant's own words, on a short reading measure. */
	:where(.product-details__text) :global(.product-details__description) {
		max-inline-size: min(var(--so-container-reading), 47ch);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
</style>
