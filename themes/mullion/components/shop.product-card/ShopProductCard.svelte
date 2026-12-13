<script>
	/**
	 * Product card: one product from the store (the one chosen, else the one the page's address names) as the runtime's
	 * card: its picture, a sold-out or sale badge, its vendor, its title linked to its page, its price and an optional Quick
	 * add. While the store is read, or when it has no such product or cannot be reached, it says so, with a button to try
	 * again. Its options (tone, and a card or one featured large) are modifier classes. Mullion draws the card without chrome,
	 * the picture on a fixed ratio with its name and price beneath; featured puts the picture across seven columns beside
	 * its caption.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		storeNotice = [],
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_fit = 'cover',
		pictureShape = 'upright',
		variant_layout = 'card',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

{#if card.status !== 'idle' || has(storeNotice)}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--fit-${variant_fit}`, `product-feature--shape-${pictureShape}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			{#if card.status !== 'idle'}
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
			{:else}
				<SoRichText data-so-text={so_text?.('storeNotice')} value={storeNotice} class={['product-feature__notice', so_o?.notice]} />
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-feature {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--product-feature-rule: var(--so-color-border);
		--product-feature-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		--product-feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-feature__inner {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}


	/* The runtime's card, drawn without chrome: the picture on a fixed ratio, then the name and the price as its caption.
	   The runtime's own rules weigh a class and its scoping class, so each one changed here is written one step heavier. */
	:where(.product-feature) :global(.shop-card) {
		gap: var(--so-space-sm);
	}
	/* design-lint-allow selector-weight: the runtime card's rules weigh a class and the scoping class; these name the section too, so they win */
	.product-feature :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* design-lint-allow selector-weight: as above: a square label, not the runtime's pill */
	.product-feature :global(.shop-card__badge) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* design-lint-allow selector-weight: as above: the name in body type, the weight of a caption */
	.product-feature :global(.shop-card__title) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* design-lint-allow selector-weight: as above: the vendor and the add status in small muted type */
	.product-feature :global(.shop-card__vendor),
	.product-feature :global(.shop-card__status) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-feature-muted);
	}
	:where(.product-feature) :global(.shop-card__body) {
		gap: 0;
	}
	:where(.product-feature) :global(.shop-price) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-feature-muted);
	}
	/* design-lint-allow selector-weight: the runtime sets a heavier weight on the current price */
	.product-feature :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	:where(.product-feature) :global(.shop-card__add) {
		position: relative;
		margin-block-start: var(--so-space-sm);
	}
	/* The name's link stretches over the whole card, so the picture and the caption are one target; Quick add stays above it. */
	:where(.product-feature) :global(.shop-card) {
		position: relative;
	}
	:where(.product-feature) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	/* A card: one product at the width of one column of a grid. */
	.product-feature__inner:where(:has(:global(.shop-card))) {
		align-items: start;
	}
	:where(.product-feature--layout-card) :global(.shop-card) {
		width: 100%;
		max-width: 22rem;
	}

	/* Featured: the picture large beside its caption, the caption at the foot of the picture, from tablet up. */
	@media (min-width: 768px) {
		/* design-lint-allow selector-weight: the runtime's card rules weigh a class and its scoping class, so these name the block too */
		.product-feature :global(.shop-card--featured) {
			display: grid;
			width: 100%;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.product-feature :global(.shop-card--featured)) :global(.shop-card__frame) {
			grid-column: 1 / 8;
		}
		:where(.product-feature :global(.shop-card--featured)) :global(.shop-card__body) {
			grid-column: 9 / -1;
		}
		/* A featured name is a heading of its own: the third heading style, where a grid's is body type. */
		/* design-lint-allow selector-weight: outweighs the card title rule above, which also names the block */
		.product-feature--layout-featured :global(.shop-card__title) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
		}
	}
	/* design-lint-allow selector-weight: the runtime image sets its own ratio on a scoped class */
	.product-feature--shape-square :global(.shop-card__image) {
		aspect-ratio: 1;
	}
	/* design-lint-allow selector-weight: the runtime image sets its own ratio on a scoped class */
	.product-feature--shape-landscape :global(.shop-card__image) {
		aspect-ratio: 4 / 3;
	}
	/* design-lint-allow selector-weight: the runtime image sets cover on a scoped class */
	.product-feature--fit-contain :global(.shop-card__image) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* Prices already use the caption ink. Avoid applying the runtime's fade twice. */
	/* design-lint-allow selector-weight: the runtime puts colour on the old price's scoped class */
	.product-feature :global(.shop-price__was) {
		color: inherit;
	}
	:where(.product-feature) :global(.shop-price),
	:where(.product-feature) :global(.shop-card__add) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.product-feature) :global(.shop-card__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* No product picture leaves a rule and the caption, with any badge still in flow. */
	:where(.product-feature) :global(.shop-card:where(:not(:has(img)))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--product-feature-rule);
	}
	:where(.product-feature) :global(.shop-card__frame:where(:not(:has(img, span)))) {
		display: none;
	}
	:where(.product-feature) :global(.shop-card__frame:where(:not(:has(img)))) {
		grid-column: 1 / -1;
	}
	/* design-lint-allow selector-weight: the runtime draws a blank picture and a positioned label */
	.product-feature :global(div.shop-card__image) {
		display: none;
	}
	/* design-lint-allow selector-weight: release the runtime's positioned badge when the picture is absent */
	.product-feature :global(.shop-card__badge:where(div + span)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: inherit;
		background: transparent;
	}
	:where(.product-feature--layout-featured) :global(:where(.shop-card:not(:has(img))) .shop-card__body) {
		grid-column: 1 / -1;
		max-width: 32rem;
	}
	:where(.product-feature) :global(.product-feature__notice) {
		max-width: var(--so-container-reading);
	}
</style>
