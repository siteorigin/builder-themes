<script>
	/**
	 * One title from the shop. The runtime supplies the current price, stock and edition choice.
	 * Keep the jacket whole by default, with its badge on a rule below the artwork.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		imageShape = 'book',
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

{#if shopOn || has(emptyMessage)}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--shape-${imageShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			<ShopNote status={shopOn ? card.status : 'none'} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if card.value}
				<ShopCard
					product={card.value}
					heading={headingLevel}
					featured={variant_layout === 'featured'}
					sample={card.sampled}
					{showVendor}
					{showBadge}
					quickAddOn={quickAdd}
					{quickAddLabel}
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.product-feature) {
		--product-feature-muted: var(--so-color-muted);
	}
	.product-feature {
		container-type: inline-size;
		overflow-wrap: anywhere;
		--product-feature-ratio: 2 / 3;
		--product-feature-fit: contain;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.product-feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-inverse) {
		--product-feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature:where(.product-feature--shape-portrait, .product-feature--shape-square, .product-feature--shape-landscape) {
		--product-feature-fit: cover;
	}
	.product-feature:where(.product-feature--shape-portrait) {
		--product-feature-ratio: 4 / 5;
	}
	.product-feature:where(.product-feature--shape-square) {
		--product-feature-ratio: 1;
	}
	.product-feature:where(.product-feature--shape-landscape) {
		--product-feature-ratio: 3 / 2;
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */

	:where(.product-feature--layout-card) :global(.shop-card) {
		max-inline-size: 22rem;
	}
	.product-feature :global(.shop-card--featured) {
		display: flex;
		gap: var(--so-space-lg);
		align-items: stretch;
	}
	.product-feature :global(.shop-card__frame) {
		max-inline-size: 26rem;
	}
	@container (min-width: 42rem) {
		.product-feature :global(.shop-card--featured) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			align-items: center;
			gap: var(--so-space-xl);
		}
	}
	.product-feature :global(.shop-card__body) {
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-sm);
	}
	.product-feature :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-feature :global(.shop-card--featured .shop-card__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.product-feature :global(.shop-card:has(div.shop-card__image)),
	.product-feature:where(.product-feature--shape-text) :global(.shop-card) {
		display: flex;
		gap: var(--so-space-sm);
	}
	.product-feature :global(div.shop-card__image) {
		display: none;
	}
	.product-feature :global(.shop-card__frame:has(div.shop-card__image):not(:has(.shop-card__badge))) {
		display: none;
	}

	.product-feature :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.product-feature :global(.shop-card__frame) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	/* Sale or stock sits on the rule below the jacket, clear of its lettering. */
	.product-feature :global(.shop-card__frame:has(.shop-card__badge))::before {
		content: "";
		grid-area: 2 / 1;
		align-self: center;
		border-block-start: var(--so-border-default);
	}
	.product-feature :global(.shop-card__image) {
		grid-area: 1 / 1;
		aspect-ratio: var(--product-feature-ratio);
		block-size: auto;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		object-fit: var(--product-feature-fit);
		background: var(--so-color-surface-alt);
	}
	.product-feature :global(.shop-card__badge) {
		grid-area: 2 / 1;
		position: static;
		justify-self: start;
		max-inline-size: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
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
	.product-feature:where(.product-feature--shape-text) :global(.shop-card__image),
	.product-feature:where(.product-feature--shape-text) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.product-feature:where(.product-feature--shape-text) :global(.shop-card__frame) {
		gap: 0;
	}
	.product-feature :global(.shop-card__vendor) {
		color: var(--product-feature-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-feature :global(.shop-card__status) {
		color: var(--product-feature-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-feature :global(.shop-card__link) {
		display: block;
		min-block-size: 2.75rem;
		padding-block: var(--so-space-xs);
		margin-block: calc(-1 * var(--so-space-xs));
	}
	.product-feature :global(.shop-card__link)::after {
		content: "";
		position: absolute;
		inset: 0;
	}
	.product-feature :global(.shop-card:has(.shop-card__link:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.product-feature :global(.shop-card__link:focus-visible) {
		outline: none;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.product-feature :global(.shop-card__add) {
		position: relative;
		max-inline-size: 100%;
		white-space: normal;
	}
	.product-feature :global(.shop-price) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-feature :global(.shop-price__was) {
		color: var(--product-feature-muted);
	}
</style>
