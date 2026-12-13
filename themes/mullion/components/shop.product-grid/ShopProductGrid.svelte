<script>
	/**
	 * Product grid: a heading and supporting copy, then the products of a collection or the ones chosen, a page
	 * at a time, each as the runtime's card, and a button to show more. The runtime reads the store and keeps a
	 * visitor's sort, filters and place in the page's address; the Filters slot, shown only while the grid shows a
	 * collection, holds the Collection filters block. While the store is read, or when nothing is found or it cannot be
	 * reached, it says so, with a button to try again. Its options (tone, and two, three or four columns) are modifier
	 * classes for the theme to design. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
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
		{#if has(heading) || has(lead)}
			<div class="product-grid__intro">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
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
	.product-grid {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--product-grid-rule: var(--so-color-border);
		--product-grid-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		--product-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.product-grid__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.product-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--product-grid-muted);
	}
	.product-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.product-grid__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--product-grid-muted);
	}
	@media (min-width: 768px) {
		.product-grid__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.product-grid__eyebrow,
		.product-grid__heading {
			grid-column: 1 / 8;
		}
		.product-grid__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	/* The runtime's card, drawn without chrome: the picture on a fixed ratio, then the name and the price as its caption.
	   The runtime's own rules weigh a class and its scoping class, so each one changed here is written one step heavier. */
	:where(.product-grid) :global(.shop-card) {
		gap: var(--so-space-sm);
	}
	/* design-lint-allow selector-weight: the runtime card's rules weigh a class and the scoping class; these name the section too, so they win */
	.product-grid :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* design-lint-allow selector-weight: as above: a square label, not the runtime's pill */
	.product-grid :global(.shop-card__badge) {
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
	.product-grid :global(.shop-card__title) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* design-lint-allow selector-weight: as above: the vendor and the add status in small muted type */
	.product-grid :global(.shop-card__vendor),
	.product-grid :global(.shop-card__status) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	:where(.product-grid) :global(.shop-card__body) {
		gap: 0;
	}
	:where(.product-grid) :global(.shop-price) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	/* design-lint-allow selector-weight: as above: the sale price keeps full ink, the old price the muted one */
	.product-grid :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	:where(.product-grid) :global(.shop-card__add) {
		position: relative;
		margin-block-start: var(--so-space-sm);
	}
	/* The name's link stretches over the whole card, so the picture and the caption are one target; Quick add stays above it. */
	:where(.product-grid) :global(.shop-card) {
		position: relative;
	}
	:where(.product-grid) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* Show more: at the start edge under the grid, a quiet secondary button, with its status under it. */
	.product-grid__more {
		align-self: start;
	}
	.product-grid__status {
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	.product-grid__status:where(:empty) {
		display: none;
	}
</style>
