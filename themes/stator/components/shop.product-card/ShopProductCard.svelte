<script>
	/**
	 * The product bound here, or the one named by the page. A featured card sets the picture
	 * beside its title and price when there is room. Quick add has its own hit area.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showVendor = false,
		pictureShape = 'landscape',
		pictureFit = 'cover',
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'card',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

<section
	class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
	data-shape={pictureShape}
	data-fit={pictureFit}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote
			status={card.status} sampled={card.unreached} retry={card.retry}
			loadingMessage={loadingMessage?.trim()} emptyMessage={emptyMessage?.trim()}
			errorMessage={errorMessage?.trim()} retryLabel={retryLabel?.trim()}
		/>
		{#if card.value}
			<ShopCard
				product={card.value}
				heading={headingLevel}
				featured={variant_layout === 'featured'}
				sample={card.sampled}
				{showVendor}
				{showBadge}
				quickAddOn={quickAdd}
				quickAddLabel={has(quickAddLabel) ? quickAddLabel : ''}
				cardClass={so_o?.card}
				imageClass={so_o?.cardImage}
				titleClass={so_o?.cardTitle}
				vendorClass={so_o?.cardVendor}
				priceClass={so_o?.cardPrice}
				badgeClass={so_o?.cardBadge}
				actionClass={so_o?.cardAction}
			/>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	:where(.product-feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature {
		--shop-ratio: 4 / 3;
		--shop-fit: cover;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.product-feature)[data-shape='square'] { --shop-ratio: 1; }
	:where(.product-feature)[data-shape='portrait'] { --shop-ratio: 4 / 5; }
	:where(.product-feature)[data-fit='contain'] { --shop-fit: contain; }
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The card's measure is on the card itself, so a width the owner gives the card takes its place. */
	:where(.product-feature--layout-card) .product-feature__inner :global(.shop-card) {
		max-width: 22rem;
	}
	/* Featured: the picture and the details side by side, the details centred on the picture's height. */
	:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured) {
		gap: 0;
	}
	:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__frame) {
		min-width: 0;
	}
	:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__image) {
		height: 100%;
		aspect-ratio: var(--shop-ratio);
	}
	:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__body) {
		padding: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured) {
			align-items: stretch;
		}
		:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__frame) {
			border-block-end: 0;
			border-inline-end: var(--so-border-default);
		}
		:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__body) {
			justify-content: center;
			padding: var(--so-space-xl);
		}
		:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-card__title) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.product-feature--layout-featured) .product-feature__inner :global(.shop-card--featured .shop-price) {
			margin-block-start: var(--so-space-xs);
			font-size: var(--so-text-lead-size);
		}
	}
	/* Let the copy fill the feature if the store has no picture for this product. */
	.product-feature__inner :global(.shop-card:where(:not(:has(img)))) {
		grid-template-columns: minmax(0, 1fr);
	}
	.product-feature__inner :global(.shop-card:where(:not(:has(img))) .shop-card__frame) {
		display: contents;
	}
	.product-feature__inner :global(.shop-card__image:where(div)) {
		display: none;
	}
	.product-feature__inner :global(.shop-card:where(:not(:has(img))) .shop-card__badge) {
		position: static;
		place-self: start;
		margin-block-start: var(--so-space-md);
		margin-inline: var(--so-space-md);
		max-width: calc(100% - 2 * var(--so-space-md));
	}
	/* The runtime's card, drawn as one ruled panel: a picture on one ratio, then a mono vendor line, title and price. */
	.product-feature__inner :global(.shop-card) {
		position: relative;
		isolation: isolate;
		gap: 0;
		overflow: clip;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-feature__inner :global(.shop-card__frame) {
		border-block-end: var(--so-border-default);
	}
	.product-feature__inner :global(.shop-card__image) {
		aspect-ratio: var(--shop-ratio);
		border-radius: 0;
		background: var(--so-color-surface-alt);
		object-fit: var(--shop-fit);
		object-position: center;
	}
	.product-feature__inner :global(.shop-card__badge) {
		inset-block-start: var(--so-space-xs);
		inset-inline-start: var(--so-space-xs);
		max-width: calc(100% - 2 * var(--so-space-xs));
		padding: 2px var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-feature__inner :global(.shop-card__body) {
		flex: 1;
		align-items: stretch;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.product-feature__inner :global(.shop-card__vendor) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-feature__inner :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The title names the whole target. Keep the separate cart action above the link. */
	.product-feature__inner :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-feature__inner :global(.shop-card__link:focus-visible) {
		outline: none;
	}
	.product-feature__inner :global(.shop-card:has(.shop-card__link:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.product-feature__inner :global(.shop-card__link:hover) {
			text-decoration-thickness: 1px;
		}
	}
	.product-feature__inner :global(.shop-price) {
		margin-block-start: auto;
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-feature__inner :global(.shop-price__now) {
		font-weight: inherit;
	}
	.product-feature__inner :global(.shop-price__was),
	.product-feature__inner :global(.shop-card__status) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.product-feature__inner :global(.shop-card__add:disabled) {
		cursor: default;
		border-style: dashed;
	}
	.product-feature__inner :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		justify-content: center;
		min-height: 2.75rem;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	@media (hover: hover) {
		.product-feature__inner :global(.shop-card) {
			transition: border-color 0.15s ease;
		}
		.product-feature__inner :global(.shop-card:hover) {
			border-color: color-mix(in srgb, currentColor 45%, transparent);
		}
	}
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-card) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-card__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-card__image) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-card__vendor),
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-price__was),
	:where(.product-feature--tone-inverse) .product-feature__inner :global(.shop-card__status) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
</style>
