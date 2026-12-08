<script>
	/**
	 * Broadsheet's product card, the bookshop's: one product (the one chosen, else the one the page's address names) as
	 * a cover at 4:5, its title in the serif under it and its price in small caps beneath, with its vendor as a quiet
	 * byline and an optional Quick add. As a card it stands alone on the page like a book set face out; Featured, large,
	 * it becomes a listing: the cover in a narrow start column and the title at heading size in the wide one, both from
	 * the same top line. While the store is read, or when it has no such product or cannot be reached, it says so, with
	 * a button to try again.
	 *
	 * The runtime's card draws the structure and its own rules weigh more than a section's, so these styles add only
	 * what it leaves to the theme (faces, tracking, the hover, grid placement) and steer the tokens it reads.
	 */
	import { has } from '../runtime/util.js';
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
	<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} retryLabel={has(retryLabel) ? retryLabel : ''} />
	{#if card.value}
		<div class="product-feature__card">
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
		</div>
	{/if}
</section>

<style>
	.product-feature {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.product-feature:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * As a card, one book set face out: the cover at a bookshop's size, on the section's centre line, so a lone narrow
	 * column never hangs off the start edge of a wide band. Featured, the listing takes the whole measure.
	 */
	.product-feature__card {
		inline-size: 100%;
		max-inline-size: 18rem;
		margin-inline: auto;
	}
	.product-feature__card:where(.product-feature--layout-featured *) {
		max-inline-size: none;
		margin-inline: 0;
	}

	/*
	 * The cover's ground while it has no picture, and the sold-out or sale tab, square: the runtime reads these tokens,
	 * so they are steered here rather than fought. On a soft or dark ground the empty cover stays a visible frame.
	 */
	:where(.product-feature) :global(.shop-card__frame) {
		--so-radius-pill: var(--so-radius-sm);
	}
	:where(.product-feature--tone-muted) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-text) 14%, var(--so-color-background));
	}
	:where(.product-feature--tone-inverse) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
	}
	/* The tab's words in the label face, tracked capitals as every Broadsheet kicker is. */
	:where(.product-feature) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* The vendor, a byline in the label face; the title in the serif; the price in small caps beneath it. */
	:where(.product-feature) :global(.shop-card__vendor) {
		font-family: var(--so-text-small-family);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.product-feature) :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.product-feature) :global(.shop-price) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* As a card, the words stand a medium step in from the cover's edges, on one start edge, close together. */
	:where(.product-feature--layout-card) :global(.shop-card__body) {
		padding-inline: var(--so-space-md);
	}
	/* Hover turns the title to the masthead red, where the click lands: on the title's link. */
	@media (hover: hover) {
		:where(.product-feature) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-brand);
		}
		:where(.product-feature--tone-inverse) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-accent);
		}
	}
	/* The title's link is a 44 px target on a touch screen, without moving a line. */
	@media (any-pointer: coarse) {
		:where(.product-feature) :global(.shop-card__link) {
			display: inline-block;
			padding-block: var(--so-space-md);
			margin-block: calc(var(--so-space-md) * -1);
		}
	}

	/*
	 * Featured, large: a listing. The runtime sets two equal columns; the body spans a third the grid adds, so the cover
	 * takes a narrow start column and the title, at the first heading's size, the wide one, both from the top line.
	 */
	:where(.product-feature--layout-featured) :global(.shop-card__frame) {
		max-inline-size: 22rem;
	}
	:where(.product-feature--layout-featured) :global(.shop-card__body) {
		--so-space-2xs: var(--so-space-sm);
	}
	:where(.product-feature--layout-featured) :global(.shop-card__title) {
		max-inline-size: 16em;
	}
	/* The title's link takes the title's own type at every width, so whatever sets the title sets the words. */
	:where(.product-feature) :global(.shop-card__link) {
		font: inherit;
		letter-spacing: inherit;
	}
	/*
	 * On a phone the runtime sets a card's title small and reads no token for it; featured, the title takes the host's
	 * second heading instead (its level is unchanged), so the listing still reads as one. Only a Product title text
	 * style on the placement replaces it: a color alone leaves it.
	 */
	@media (max-width: 767.98px) {
		/* design-lint-allow selector-weight: the runtime ShopCard sets the title's size at two classes and reads no token for it below 768px; any tag and two classes outweighs it by one element, and a placement's part style (three classes) still wins */
		:where(.product-feature--layout-featured) :global(:is(h1, h2, h3, h4, h5, h6, p, div).shop-card__title.shop-card__title) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}
	@media (min-width: 768px) {
		:where(.product-feature--layout-featured) :global(.shop-card--featured) {
			grid-auto-columns: minmax(0, 1fr);
		}
		:where(.product-feature--layout-featured) :global(.shop-card__frame) {
			grid-column: 1;
			align-self: start;
			max-inline-size: none;
		}
		:where(.product-feature--layout-featured) :global(.shop-card__body) {
			grid-column: 2 / span 2;
			align-self: start;
		}
		/*
		 * Beside the cover the title takes the host's first heading. The runtime sets it from the second heading's tokens
		 * at two classes; this outweighs it by one element, and a Product title text style on the placement still wins.
		 */
		/* design-lint-allow selector-weight: the runtime ShopCard sets the featured title from the h2 tokens at two classes; any tag and two classes outweighs it by one element, and a placement's part style (three classes) still wins */
		:where(.product-feature--layout-featured) :global(:is(h1, h2, h3, h4, h5, h6, p, div).shop-card__title.shop-card__title) {
			font-family: var(--so-text-h1-family);
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
		}
	}
</style>
