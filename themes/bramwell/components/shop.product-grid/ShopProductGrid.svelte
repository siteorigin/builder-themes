<script>
	/**
	 * The store as product plates or a numbered trade list. A rail holds the collection's filters.
	 * The runtime keeps the visitor's order, selections and position in the address. The first new
	 * title is the next keyboard stop when more products arrive.
	 */
	import { tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Products',
		headingLevel = 'h2',
		lead = '',
		useCollectionTitle = false,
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
		imageShape = 'portrait',
		fitImage = true,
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
	const filters = $derived(slot_filters && grid.canSort && grid.status !== 'idle');
	const storeTitle = $derived(source === 'collection' && useCollectionTitle && has(grid.title));
	const index = $derived(variant_layout === 'index');
	const covers = $derived(imageShape !== 'none' && grid.products.some(item => item.featuredImage));
	let list = $state();
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(storeTitle || has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	async function loadMore(event) {
		const button = event.currentTarget;
		const keyboard = event.detail === 0;
		const before = grid.products.length;
		await grid.showMore();
		await tick();
		if (!keyboard || !list || (document.activeElement !== button && document.activeElement !== document.body)) return;
		const firstNew = list.children[before]?.querySelector('a');
		if (firstNew) firstNew.focus();
		else if (button.isConnected) button.focus();
	}
</script>

<section
	class={[
		'product-grid', 'so-section',
		`product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`,
		`product-grid--image-${covers ? imageShape : 'none'}`, fitImage && 'product-grid--fit',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(eyebrow) || storeTitle || has(heading) || has(lead)}
			<div class={['product-grid__intro', so_o?.intro]}>
				{#if has(eyebrow) || storeTitle || has(heading)}
					<div class="product-grid__label">
						{#if has(eyebrow)}<p class={['product-grid__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
						{#if storeTitle}
							<svelte:element this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{grid.title}</svelte:element>
						{:else if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', filters && 'product-grid__body--filtered']}>
			{#if filters}<div class={['product-grid__filters', so_o?.filtersColumn]}>{@render slot_filters()}</div>{/if}
			<div class={['product-grid__main', so_o?.main]}>
				<ShopNote
					status={grid.status === 'idle' ? 'none' : grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry}
					loadingMessage={loadingMessage.trim()}
					emptyMessage={emptyMessage.trim() || (grid.status === 'idle' ? text().shopUnavailable : '')}
					errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
				/>
				{#if grid.products.length}
					<ul bind:this={list} class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
						{#each grid.products as product, i (product.id)}
							<li class={['product-grid__item', !index && covers && !product.featuredImage && 'product-grid__item--numbered']}>
								{#if index}<span class="product-grid__number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{/if}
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
					<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={loadMore}>
						{moreLabel.trim() || text().browseMore}
					</button>
					<p class="product-grid__status" role="status">
						{grid.more === 'loading' ? loadingMessage.trim() || text().browseLoading : grid.more === 'error' ? errorMessage.trim() || text().browseFailed : ''}
					</p>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.product-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		align-content: center;
	}
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid :global(p:where(.shop-note__text--quiet)) {
		color: inherit;
	}
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: product-grid / inline-size;
	}

	/* One rule across the heading and its explanation. A heading alone can use the whole line. */
	.product-grid__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.product-grid__label {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.product-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.product-grid__heading {
		max-width: 29ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.product-grid__lead {
		max-width: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.product-grid--tone-inverse) .product-grid__eyebrow,
	:where(.product-grid--tone-inverse) .product-grid__lead {
		color: inherit;
	}
	@container product-grid (min-width: 46rem) {
		.product-grid__intro:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}
	}

	.product-grid__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.product-grid__filters:where(:empty) {
		display: none;
	}
	@container product-grid (min-width: 58rem) {
		.product-grid__body:where(.product-grid__body--filtered:has(> .product-grid__filters:not(:empty))) {
			grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
		}
	}
	.product-grid__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		container: products / inline-size;
	}

	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container products (min-width: 22rem) {
		.product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container products (min-width: 46rem) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container products (min-width: 56rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.product-grid--layout-index) .product-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}


	/* Give the picture the title's destination. Quick add and its status stay above the link.
	   The card, cropped image and previous price are real runtime parts on any host theme. */
	.product-grid__item {
		position: relative;
		display: flex;
		min-width: 0;
		isolation: isolate;
	}
	.product-grid__item :global(article:where(.shop-card)) {
		flex: 1;
		gap: var(--so-space-sm);
	}
	.product-grid__item :global(div:where(.shop-card__frame)) {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	.product-grid__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 5;
	}
	:where(.product-grid--image-landscape) .product-grid__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 3;
	}
	:where(.product-grid--image-square) .product-grid__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.product-grid--fit) .product-grid__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.product-grid__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
	}
	/* With no photograph the badge stays in the flow, and only when there is a badge. */
	:where(.product-grid--image-none) .product-grid__item :global(img:where(.shop-card__image)),
	.product-grid__item :global(div:where(.shop-card__image)),
	:where(.product-grid--image-none) .product-grid__item :global(div:where(.shop-card__frame:not(:has(.shop-card__badge)))),
	.product-grid__item :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	:where(.product-grid--image-none) .product-grid__item :global(span:where(.shop-card__badge)),
	.product-grid__item :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
	}
	.product-grid__item :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.product-grid__item :global(p:where(.shop-card__vendor)) {
		color: var(--so-color-brand);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.product-grid--tone-inverse) .product-grid__item :global(p:where(.shop-card__vendor)),
	.product-grid__item :global(p:where(.shop-card__status)),
	.product-grid__item :global(s:where(.shop-price__was)) {
		color: inherit;
	}
	.product-grid__item :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		overflow-wrap: anywhere;
		text-underline-offset: 0.2em;
	}
	.product-grid__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-grid__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: none;
		text-decoration: underline;
	}
	.product-grid__item :global(a:where(.shop-card__link:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-grid__item :global(button:where(.shop-card__add)),
	.product-grid__item :global(p:where(.shop-card__status:not(.so-visually-hidden))) {
		position: relative;
		z-index: 2;
	}
	.product-grid__item :global(button:where(.shop-card__add)) {
		max-width: 100%;
		overflow-wrap: anywhere;
		width: 100%;
		justify-content: center;
		margin-block-start: auto;
	}
	.product-grid__item :global(span:where(.shop-price)) {
		padding-block-end: var(--so-space-xs);
	}

	.product-grid__grid {
		counter-reset: catalogue-item;
	}
	.product-grid__item {
		counter-increment: catalogue-item;
	}
	.product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__frame)) {
		display: block;
		container-type: inline-size;
	}
	.product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__image)) {
		display: grid;
		place-items: center;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-size: min(26cqi, var(--so-text-display-size));
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
	}
	.product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__image))::before {
		content: counter(catalogue-item, decimal-leading-zero);
	}
	:where(.product-grid--tone-inverse) .product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__image)) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-grid--image-landscape) .product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__image)) {
		aspect-ratio: 4 / 3;
	}
	:where(.product-grid--image-square) .product-grid__item:where(.product-grid__item--numbered) :global(div:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	.product-grid__item:where(.product-grid__item--numbered) :global(span:where(.shop-card__badge)) {
		position: absolute;
	}

	/* Keep the ordinal in its own column, outside the picture and the product name. */
	.product-grid__number {
		flex: 0 0 3ch;
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
	}
	:where(.product-grid--tone-inverse) .product-grid__number {
		color: inherit;
	}
	:where(.product-grid--layout-index) .product-grid__item {
		align-items: center;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	:where(.product-grid--layout-index) .product-grid__item :global(div:where(.shop-card__body)) {
		padding-block-start: 0;
		border: 0;
	}
	@container products (width < 26rem) {
		:where(.product-grid--layout-index) .product-grid__item {
			align-items: start;
			gap: var(--so-space-xs);
		}
		:where(.product-grid--layout-index) .product-grid__item :global(article:where(.shop-card)) {
			flex-direction: row-reverse;
			align-items: start;
		}
		:where(.product-grid--layout-index) .product-grid__item :global(div:where(.shop-card__frame)) {
			width: 27%;
		}
		:where(.product-grid--layout-index) .product-grid__item :global(span:where(.shop-card__badge)) {
			display: block;
			position: static;
			max-width: 100%;
			padding: var(--so-space-xs);
			text-align: center;
		}
	}
	@container products (min-width: 26rem) {
		:where(.product-grid--layout-index) .product-grid__item :global(article:where(.shop-card)) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-lg);
		}
		:where(.product-grid--layout-index) .product-grid__item :global(div:where(.shop-card__frame)) {
			display: block;
			width: 22%;
		}
	}
	/* A badge above the title must not indent just the discounted or sold-out rows. */
	:where(.product-grid--layout-index.product-grid--image-none) .product-grid__item :global(article:where(.shop-card)) {
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
	}
	:where(.product-grid--layout-index.product-grid--image-none) .product-grid__item :global(div:where(.shop-card__frame)) {
		display: none;
		width: auto;
		align-self: start;
	}
	:where(.product-grid--layout-index.product-grid--image-none) .product-grid__item :global(div:where(.shop-card__frame:has(.shop-card__badge))) {
		display: block;
	}
	@container products (min-width: 41rem) {
		:where(.product-grid--layout-index) .product-grid__item :global(div:where(.shop-card__body:has(.shop-card__add))) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(7rem, 35%);
			align-items: center;
			column-gap: var(--so-space-md);
		}
		:where(.product-grid--layout-index) .product-grid__item :global(:where(.shop-card__vendor, .shop-card__title, .shop-price, .shop-card__status)) {
			grid-column: 1;
		}
		:where(.product-grid--layout-index) .product-grid__item :global(button:where(.shop-card__add)) {
			grid-column: 2;
			grid-row: 1 / span 3;
			align-self: center;
			margin-block-start: 0;
		}
	}
	.product-grid__more {
		align-self: start;
	}
	.product-grid__status:where(:empty) {
		display: none;
	}
</style>
