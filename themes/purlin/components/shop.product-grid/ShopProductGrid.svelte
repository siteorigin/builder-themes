<script>
	/** A collection or a set of hand-picked products, with sorting and filters supplied by the collection. */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, shopOn } from '../runtime/shop.svelte.js';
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
		shape = 'portrait',
		wholePicture = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		slot_filters = undefined,
		so_text,
		so_editing,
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
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
</script>

{#if (shopOn && grid.status !== 'idle') || so_editing}
<section
	class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, `product-grid--shape-${shape}`, wholePicture && 'product-grid--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
		<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} loadingMessage={loadingMessage?.trim() || ''} emptyMessage={emptyMessage?.trim() || ''} errorMessage={errorMessage?.trim() || ''} retryLabel={retryLabel?.trim() || ''} />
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
							quickAddLabel={quickAddLabel?.trim() || ''}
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
				{moreLabel?.trim() || text().browseMore}
			</button>
			<p class="product-grid__status" role="status">
				{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}
			</p>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's product grid: a catalogue, not a storefront. A heading and a line of copy at the start, then the cards
	 * in a grid with a hairline above each, squared pictures and prices in Archivo. Two columns on a phone, three
	 * from tablet (two or four by option). The runtime draws the cards on the theme's tokens; the tokens it reads are set
	 * here so a card title takes the heading face and a badge is square, not a pill.
	 */
	:where(.product-grid--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.product-grid--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.product-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.product-grid {
		container-type: inline-size;
		align-content: center;
		--so-radius-pill: var(--so-radius-sm);
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-lead-size);
		--so-text-card-title-line-height: 1.25;
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		padding-block: var(--so-space-section);
	}
	.product-grid__inner {
		display: grid;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.product-grid__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.product-grid__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.product-grid__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.product-grid--tone-inverse) .product-grid__lead { color: color-mix(in srgb, currentColor 82%, transparent); }
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	.product-grid__grid:where(:first-child) { margin-block-start: 0; }
	.product-grid__grid > li { min-width: 0; padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--so-color-border); }
	:where(.product-grid--tone-inverse) .product-grid__grid > li { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	:where(.product-grid__grid) :global(.shop-price) { font-family: var(--so-text-h3-family); letter-spacing: var(--so-text-h3-tracking); }
	:where(.product-grid__grid) :global(.shop-card__image) { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	:where(.product-grid__grid) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid__more { justify-self: start; margin-block-start: var(--so-space-sm); }
	.product-grid__status { margin: 0; font-size: var(--so-text-small-size); color: var(--so-color-muted); }
	.product-grid__status:where(:empty) { display: none; }
	:where(.product-grid--tone-inverse) .product-grid__status { color: color-mix(in srgb, currentColor 78%, transparent); }
	@container (max-width: 23rem) {
		.product-grid__grid { grid-template-columns: minmax(0, 1fr); }
	}
	@container (min-width: 768px) {
		.product-grid__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.product-grid--layout-two-columns) .product-grid__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 1024px) {
		:where(.product-grid--layout-four-columns) .product-grid__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@container (max-width: 479.98px) {
		.product-grid__more { justify-self: stretch; }
	}
	.product-grid__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 24rem); }
	@container (min-width: 40rem) {
		.product-grid__grid:where(:has(> :nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}

	/* Let a visitor tap any part of the item. Buying it is a separate, higher target. */
	:where(.product-grid) :global(.shop-card) { position: relative; min-width: 0; height: 100%; }
	:where(.product-grid) :global(.shop-card__body) { min-width: 0; flex-grow: 1; }
	:where(.product-grid) :global(.shop-card__frame) { overflow: hidden; border-radius: var(--so-radius-md); }
	.product-grid:where(.product-grid--shape-square) :global(img:where(.shop-card__image)) { aspect-ratio: 1; }
	.product-grid:where(.product-grid--shape-wide) :global(img:where(.shop-card__image)) { aspect-ratio: 3 / 2; }
	.product-grid:where(.product-grid--whole) :global(img:where(.shop-card__image)) { object-fit: contain; }
	.product-grid :global(div:where(.shop-card__image)) { display: none; }
	.product-grid :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) { position: static; display: inline-block; }
	:where(.product-grid) :global(.shop-card__badge) { max-width: calc(100% - 2 * var(--so-space-xs)); }
	:where(.product-grid) :global(.shop-card__link) { display: inline-flex; align-items: center; min-height: 44px; min-width: 0; }
	:where(.product-grid) :global(.shop-card__link)::after { content: ''; position: absolute; inset: 0; z-index: 1; }
	.product-grid :global(button:where(.shop-card__add)) { position: relative; z-index: 2; margin-block-start: auto; }
	:where(.product-grid) :global(.shop-card__link:where(:focus-visible)) { outline: none; }
	:where(.product-grid) :global(.shop-card__link:where(:focus-visible))::after { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
</style>
