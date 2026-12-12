<script>
	/**
	 * Product grid: a heading and supporting copy, then the products of a collection or the ones chosen, a page
	 * at a time, each as the runtime's card, and a button to show more. The runtime reads the store and keeps a
	 * visitor's sort, filters and place in the page's address; the Filters slot, shown only while the grid shows a
	 * collection, holds the Collection filters block. While the store is read, or when nothing is found or it cannot be
	 * reached, it says so, with a button to try again. Its options (tone, and two, three or four columns) are modifier
	 * classes for the theme to design.
	 * The move: a ruled catalogue page, a hairline-hung heading over cards on one 4:5 picture ratio with sans
	 * labels, tabular prices, square corners and no shadow.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Shop our products',
		headingLevel = 'h2',
		lead = '',
		source = 'collection',
		collection = null,
		products = [],
		pageSize = 12,
		sort = 'featured',
		moreLabel = '',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		slot_filters = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	// The section's anchor names its view in the page's address, so two grids of one collection keep their own.
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
</script>

<section
	class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
		<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if grid.products.length}
			<ul class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
				{#each grid.products as product (product.id)}
					<li>
						<ShopCard
							{product}
							heading={cardLevel}
							sample={grid.sampled}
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
					</li>
				{/each}
			</ul>
		{/if}
		{#if grid.hasMore}
			<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>
				{moreLabel || text().browseMore}
			</button>
			<p class="product-grid__status" role="status">
				{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}
			</p>
		{/if}
	</div>
</section>

<style>
	:where(.product-grid) {
		--product-grid-muted: var(--so-color-muted);
	}
	.product-grid {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.product-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-inverse) {
		--product-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The heading hangs from a hairline. */
	.product-grid__heading {
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-border-default);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.product-grid__lead {
		max-width: var(--so-container-reading);
		color: var(--product-grid-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* Two columns on a phone; the Columns option sets the wider ones. */
	.product-grid__grid {
		--product-grid-columns: 2;
		display: grid;
		grid-template-columns: repeat(var(--product-grid-columns), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.product-grid__grid > li {
		min-width: 0;
	}
	@media (min-width: 768px) {
		:where(.product-grid--layout-default) .product-grid__grid {
			--product-grid-columns: 3;
		}
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			--product-grid-columns: 3;
		}
	}
	@media (min-width: 1024px) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			--product-grid-columns: 4;
		}
	}
	.product-grid__more {
		align-self: start;
	}
	.product-grid__status {
		color: var(--product-grid-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The runtime's card is drawn by a component of the site runtime, so it is reached through :global. */
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-grid :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
	}
	.product-grid :global(.shop-card__badge) {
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
	.product-grid :global(.shop-card__vendor) {
		color: var(--product-grid-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid :global(.shop-card__status) {
		color: var(--product-grid-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-grid :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-grid :global(.shop-card:not(.shop-card--featured) .shop-card__title) {
		font-size: var(--so-text-body-size);
	}
	.product-grid :global(.shop-card__link) {
		display: block;
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
	}
	.product-grid :global(.shop-price) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-grid :global(.shop-price__was) {
		color: var(--product-grid-muted);
	}
</style>
