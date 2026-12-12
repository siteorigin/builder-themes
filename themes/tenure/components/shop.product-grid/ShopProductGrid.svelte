<script>
	/**
	 * Product grid: the heading group, then the products of a collection or the ones chosen, a page at a time, as the
	 * runtime's cards in two, three or four columns with no boxes: each picture with 2px corners, the name in serif at
	 * regular weight, the price in Inter tabular figures. A quiet outlined button shows more. The runtime reads the
	 * store and keeps a visitor's sort, filters and place in the page's address; the Filters slot, shown only while the
	 * grid shows a collection, holds the Collection filters block. While the store is read, or when nothing is found or
	 * it cannot be reached, it says so, with a button to try again.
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.product-grid) {
		--product-grid-rule: var(--so-color-border);
		--product-grid-edge: var(--so-color-text);
		--product-grid-mark: var(--so-color-brand);
		--product-grid-soft: var(--so-color-muted);
	}
	.product-grid {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.product-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-inverse) {
		--product-grid-rule: color-mix(in srgb, currentColor 20%, transparent);
		--product-grid-edge: currentColor;
		--product-grid-mark: var(--so-color-accent);
		--product-grid-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.product-grid) {
		--product-grid-cols: 3;
	}
	:where(.product-grid--layout-two-columns) {
		--product-grid-cols: 2;
	}
	:where(.product-grid--layout-four-columns) {
		--product-grid-cols: 4;
	}

	.product-grid__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.product-grid__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--product-grid-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.product-grid__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.product-grid__heading, .product-grid__lead) + :global(*) {
		margin-block-start: var(--so-space-2xl);
	}
	/* The runtime's cards, in this theme's terms: a serif title at regular weight, square badges. */
	:where(.product-grid__grid) {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-radius-pill: var(--so-radius-sm);
	}
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.product-grid__grid {
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (min-width: 1024px) {
		.product-grid__grid {
			grid-template-columns: repeat(var(--product-grid-cols), minmax(0, 1fr));
		}
	}
	:where(.product-grid__inner) :global(.product-grid__more) {
		align-self: flex-start;
		margin-block-start: var(--so-space-2xl);
	}
	.product-grid__status {
		margin-block-start: var(--so-space-md);
		color: var(--product-grid-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-grid__status:where(:empty) {
		display: none;
	}
</style>
