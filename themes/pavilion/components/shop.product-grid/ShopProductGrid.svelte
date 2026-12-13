<script>
	/**
	 * One collection or a hand-picked list. The runtime keeps the sort order and filters
	 * in the page address. The new page of products follows Show more in keyboard use.
	 */
	import { tick } from 'svelte';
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
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		shape = 'portrait',
		fit = 'contain',
		phoneColumns = 'auto',
		variant_surface = 'panel',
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
	const mixed = $derived(grid.products.some((item) => item.featuredImage) && grid.products.some((item) => !item.featuredImage));
	const rows = $derived(variant_layout === 'rows' || (variant_layout === 'default' && mixed));
	const wide = $derived(grid.products.some((item) => item.title.length > 48 || Number(item.priceRange?.minVariantPrice?.amount) >= 10000));
	const phone = $derived(phoneColumns === 'auto' ? wide ? 'one' : 'two' : phoneColumns);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	// The button moves down or disappears. If the visitor stayed with it, continue at
	// the first new product instead of skipping the whole page of results.
	let list;
	async function showMore(event) {
		const count = grid.products.length;
		const button = event.currentTarget;
		await grid.showMore();
		await tick();
		if (grid.products.length > count && (document.activeElement === button || document.activeElement === document.body)) {
			list?.children[count]?.querySelector('a')?.focus();
		}
	}
</script>

{#if shopOn}
<section
	class={[
		'product-grid', 'so-section',
		`product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`,
		`product-grid--shape-${shape}`, `product-grid--fit-${fit}`, `product-grid--phone-${phone}`,
		`product-grid--surface-${variant_surface}`, rows && 'product-grid--rows', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['product-grid__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
		<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
		{#if grid.products.length}
			<ul bind:this={list} class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
				{#each grid.products as product (product.id)}
					<li class={variant_surface === 'panel' ? 'so-surface' : undefined}>
						<ShopCard
							{product}
							heading={cardLevel}
							sample={grid.sampled}
							{showVendor}
							{showBadge}
							quickAddOn={quickAdd}
							quickAddLabel={quickAddLabel.trim()}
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
			<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={showMore}>
				{has(moreLabel) ? moreLabel : text().browseMore}
			</button>
			<p class="product-grid__status" role="status">
				{grid.more === 'loading' ? has(loadingMessage) ? loadingMessage : text().browseLoading : grid.more === 'error' ? has(errorMessage) ? errorMessage : text().browseFailed : ''}
			</p>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.product-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.product-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.product-grid--tone-inverse) .product-grid__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* Cards and controls inside this section: the card title in the heading face, control edges a step stronger than a hairline. */
	.product-grid__inner {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-body-size);
		--so-text-card-title-line-height: var(--so-text-small-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	.product-grid__inner {
		container-type: inline-size;
	}
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	:where(.product-grid__grid) > li {
		min-width: 0;
	}
	/* Count the room the grid has, including when the site owner narrows its container. */
	@container (max-width: 34rem) {
		:where(.product-grid--phone-one) .product-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (max-width: 19.99rem) {
		.product-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (min-width: 42rem) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 56rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.product-grid--rows) .product-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}

	.product-grid__more {
		align-self: center;
	}
	.product-grid__status {
		align-self: center;
		min-height: 1.5em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* The title opens the whole card. The separate order button stays above the link. */
	.product-grid :global(article:where(.shop-card)) {
		position: relative;
		height: 100%;
		gap: var(--so-space-md);
	}
	.product-grid--surface-panel :global(article:where(.shop-card)) {
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.product-grid :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
	}
	.product-grid :global(div:where(.shop-card__frame)) {
		min-width: 0;
	}
	/* A product without a picture leads with its name, retaining any stock badge. */
	.product-grid :global(div:where(.shop-card__image)),
	.product-grid :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	.product-grid :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		border: var(--so-border-default);
	}
	.product-grid :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-grid--shape-square :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	.product-grid--shape-wide :global(img:where(.shop-card__image)) {
		aspect-ratio: 3 / 2;
	}
	.product-grid--fit-contain :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.product-grid :global(p:where(.shop-card__vendor, .shop-card__status)) {
		color: inherit;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-grid :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
		padding-block: 0;
		overflow-wrap: anywhere;
	}
	.product-grid :global(a:where(.shop-card__link)::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.product-grid :global(a:where(.shop-card__link:focus-visible)) {
		outline-color: currentColor;
	}
	.product-grid :global(button:where(.shop-card__add)) {
		position: relative;
		z-index: 1;
		margin-block-start: auto;
		width: 100%;
		padding-inline: var(--so-space-md);
	}
	.product-grid :global(button:where(.shop-card__add:focus-visible)) {
		outline-color: currentColor;
	}

	/* Each amount reads in its own direction, including its currency sign. */
	.product-grid :global(span:where(.shop-price__now)),
	.product-grid :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		direction: ltr;
	}
	.product-grid :global(s:where(.shop-price__was)) {
		color: inherit;
		font-size: var(--so-text-small-size);
	}
	/* A short selection needn't leave a run of empty columns. */
	.product-grid__grid:where(:has(> li:only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container (min-width: 21rem) {
		.product-grid--rows :global(article:where(.shop-card:has(img))),
		.product-grid :global(:where(li:only-child) > article:where(.shop-card:has(img))) {
			display: grid;
			grid-template-columns: minmax(0, min(30%, 12rem)) minmax(0, 1fr);
			align-items: center;
			gap: var(--so-space-lg);
		}
		.product-grid--rows :global(button:where(.shop-card__add)),
		.product-grid :global(:where(li:only-child) button:where(.shop-card__add)) {
			width: fit-content;
		}
	}
</style>
