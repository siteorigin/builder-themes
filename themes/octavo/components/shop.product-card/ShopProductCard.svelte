<script>
	/**
	 * Product card: one product from the store (the one chosen, else the one the page's address names) as the
	 * runtime's card: its picture, a sold-out or sale badge, its vendor, its title linked to its page, its price and an
	 * optional Quick add. While the store is read, or when it has no such product or cannot be reached, it says so, with
	 * a button to try again. Its options (tone, and a card or one featured large) are modifier classes for the theme to
	 * design.
	 * The move: one card on Octavo's 4:5 picture ratio, kept to a card's width, or the featured picture beside its
	 * words; sans labels, tabular price, square corners.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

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
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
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

<style>
	:where(.product-feature) {
		--product-feature-muted: var(--so-color-muted);
	}
	.product-feature {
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
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* A single card keeps a card's width; the featured one is the runtime's picture beside its words. */
	:where(.product-feature--layout-card) :global(.shop-card) {
		max-width: 22rem;
	}
	.product-feature--layout-featured :global(.shop-card--featured) {
		align-items: start;
		gap: var(--so-space-xl);
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-feature :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
	}
	.product-feature :global(.shop-card__badge) {
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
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
	.product-feature :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-feature :global(.shop-card:not(.shop-card--featured) .shop-card__title) {
		font-size: var(--so-text-body-size);
	}
	.product-feature :global(.shop-card__link) {
		display: block;
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
	}
	.product-feature :global(.shop-price) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-feature :global(.shop-price__was) {
		color: var(--product-feature-muted);
	}
</style>
