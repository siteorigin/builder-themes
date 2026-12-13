<script>
	/**
	 * Broadsheet's product grid, the bookshop's shelf, read top to bottom on one start edge at every width: the heading and
	 * an italic standfirst, then, grouped with the products they sort, the shelves (the store's collections as a row of
	 * links, the one shown marked) and the Collection filters block in its slot (shown only while the grid shows a
	 * collection), then the products of a collection or the ones chosen, a page at a time, as covers at 4:5 with the title
	 * in the serif under each and the price in small caps beneath, then a button to show more (REVIEW.md D59). In cards
	 * with a button, the buttons of a row line up at its foot. The runtime reads the store and keeps a visitor's sort, filters
	 * and place in the page's address. While the store is read, or when nothing is found or it cannot be reached, it
	 * says so, with a button to try again.
	 *
	 * Show more announces how many products it added, and when it was pressed from the keyboard and focus is still on
	 * it (or went with it, after the last page), focus moves on to the first of them. While a page loads it stays in
	 * place and focusable, marked unavailable, and a second press does nothing. If a page fails, it says so, and focus
	 * stays on the button, which tries again.
	 *
	 * The runtime's card draws each product and its own rules weigh more than a section's, so the card styles add only
	 * what it leaves to the theme (faces, tracking, the hover) and steer the tokens it reads.
	 */
	import { tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, productGrid } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Back issues, and the other things we print',
		headingLevel = 'h2',
		lead = 'We list the issues still in print. Orders leave the office on Tuesdays and Fridays, wrapped in last season’s proofs.',
		source = 'collection',
		collection = null,
		products = [],
		pageSize = 12,
		sort = 'featured',
		showCollections = false,
		shelfCount = 12,
		moreLabel = '',
		showVendor = false,
		showBadge = true,
		pictureFit = 'crop',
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
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const filtered = $derived(!!slot_filters && grid.canSort);
	/** The store's collections, as the shelves over the products: read only when they are shown. */
	const shelves = collectionList(() => ({ collections: [], count: showCollections ? shelfCount : 0 }));
	const shelved = $derived(showCollections && shelves.status === 'ready' && (shelves.value?.length ?? 0) > 0);
	const controlled = $derived(shelved || filtered);

	let shelf = $state();
	let moreButton = $state();
	/** How many products the last Show more added, for screen readers. */
	let added = $state(0);
	/** Show more stays focusable while a page loads (so focus never drops), but does nothing until it has. */
	const waiting = $derived(grid.more === 'loading' || grid.status !== 'ready');
	async function showMore(event) {
		if (waiting) return;
		const before = grid.products.length;
		// A click with no pointer behind it (Enter or Space) moves focus on to what it brought.
		const fromKeys = event.detail === 0;
		added = 0;
		await grid.showMore();
		const now = grid.products.length;
		await tick();
		const focus = document.activeElement;
		const kept = !focus || focus === moreButton || focus === document.body;
		if (now <= before) {
			// Nothing came (the page failed): focus stays on the button, which tries again.
			if (fromKeys && kept && moreButton?.isConnected) moreButton.focus();
			return;
		}
		added = now - before;
		await tick();
		if (!fromKeys || !kept) return;
		shelf?.querySelectorAll(':scope > li')[before]?.querySelector('a')?.focus();
	}
	const status = $derived(
		grid.more === 'loading'
			? loadingMessage || text().browseLoading
			: grid.more === 'error'
				? errorMessage || text().browseFailed
				: added
					? fill(added === 1 ? text().browseOne : text().browseMany, { count: added })
					: ''
	);
</script>

<section
	class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, pictureFit === 'whole' && 'product-grid--whole', so_editing && 'product-grid--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="product-grid__body">
		{#if has(heading) || has(lead)}
			<div class="product-grid__intro">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['product-grid__main', controlled && 'product-grid__main--controlled', so_o?.main]}>
			{#if shelved}
				<nav class={['product-grid__shelves', so_o?.shelves]} aria-label={has(heading) ? `${heading} · ${text().storeCollections}` : text().storeCollections}>
					<ul class={['product-grid__shelf-list', so_o?.shelfList]}>
						{#each shelves.value.slice(0, shelfCount) as item (item.id)}
							{@const current = source !== 'manual' && grid.title && item.title === grid.title}
							<li><a class={['so-plain-link', 'product-grid__shelf', current && 'product-grid__shelf--current']} href={collectionHref(item.handle)} aria-current={current ? 'page' : undefined}>{item.title}</a></li>
						{/each}
					</ul>
				</nav>
			{/if}
			{#if filtered}<div class="product-grid__filters">{@render slot_filters?.()}</div>{/if}
			<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} retryLabel={has(retryLabel) ? retryLabel : ''} />
			{#if grid.products.length}
				<ul bind:this={shelf} class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
					{#each grid.products as product (product.id)}
						<li>
							<ShopCard
								{product}
								heading={cardLevel}
								sample={grid.sampled}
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
						</li>
					{/each}
				</ul>
			{/if}
			{#if grid.hasMore}
				<button bind:this={moreButton} type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} aria-disabled={waiting} onclick={showMore}>
					{has(moreLabel) ? moreLabel : text().browseMore}
				</button>
			{/if}
			<!-- Kept in the page, so what Show more brought is still announced when the button has gone. -->
			<p class={['product-grid__status', grid.more === '' && 'so-visually-hidden']} role="status">{status}</p>
		</div>
	</div>
</section>

<style>
	.product-grid {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.product-grid:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * One column at every width, on one start edge: the heading and standfirst, then the products `space.2xl` under
	 * them. The shelves and filters belong to the products they sort, so they stand `space.2xl` under the standfirst and
	 * the covers `space.lg` under them, nearer than the covers' own rows (REVIEW.md D23, D59).
	 */
	.product-grid__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	.product-grid__intro {
		min-width: 0;
	}
	.product-grid__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst on the reading measure, and no narrower cap of its own (REVIEW.md D4); `space.md` under
	   its heading, so the opening's gaps open up going down (D19); in the ground's primary ink, which it inherits
	   (`color.text` on paper and the soft ground, `color.on-inverse` on the dark one), since the reader reads it as a
	   sentence, not small print (D8). */
	.product-grid__lead {
		max-width: min(100%, var(--so-container-reading));
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.product-grid__main {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.product-grid__main:where(.product-grid__main--controlled) {
		gap: var(--so-space-lg);
	}
	.product-grid__filters {
		align-self: stretch;
	}

	/* The shelves: the store's collections as one row of tracked capitals in the label face, the one shown in the
	   masthead red, underlined as the masthead's section row marks its page, and marked as the current page, as a
	   section's index names its parts (REVIEW.md D59). Each is a fingertip tall, its words centred in it, and at least
	   as wide, so a short name such as All is still a target. */
	.product-grid__shelves,
	.product-grid__shelf-list {
		max-inline-size: 100%;
	}
	.product-grid__shelf-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.product-grid__shelf {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.product-grid__shelf:where(.product-grid__shelf--current) {
		color: var(--so-color-brand);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.5em;
	}
	:where(.product-grid--tone-inverse) .product-grid__shelf--current {
		color: var(--so-color-accent);
	}
	@media (hover: hover) {
		.product-grid__shelf:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.5em;
		}
	}

	/* The shelf: two covers across on a phone, three from tablet, the layout's count from desktop. Space parts them. */
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-md);
		align-self: stretch;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		.product-grid__grid:where(.product-grid--layout-two-columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Each card fills its row, so the buttons of a row (cards with a button) line up at its foot. */
	:where(.product-grid__grid) > li {
		display: grid;
	}
	@media (min-width: 1024px) {
		.product-grid__grid:where(.product-grid--layout-four-columns *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* Show more while a page loads: still in place and focusable, but marked unavailable. */
	.product-grid__more:where([aria-disabled='true']) {
		cursor: progress;
	}
	.product-grid__status {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/*
	 * Each card: a cover at 4:5, the title in the serif, the price in small caps beneath. The runtime reads these
	 * tokens, so they are steered here: a square sold-out or sale tab, and an empty cover that stays a visible frame on
	 * a soft or dark ground.
	 */
	:where(.product-grid) :global(.shop-card__frame) {
		--so-radius-pill: var(--so-radius-sm);
	}
	:where(.product-grid--tone-muted) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-text) 14%, var(--so-color-background));
	}
	:where(.product-grid--tone-inverse) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
	}
	:where(.product-grid) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.product-grid) :global(.shop-card__vendor) {
		font-family: var(--so-text-small-family);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.product-grid) :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.product-grid) :global(.shop-card__body) {
		flex-grow: 1;
	}
	/*
	 * The price keeps close under its title, the slack below it. With Quick add the slack goes above the price instead,
	 * so the price and its button stand together at the card's foot, level across the row; the body's small gap stays
	 * the least between title and price.
	 */
	:where(.product-grid) :global(.shop-price) {
		margin-block-end: auto;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.product-grid) :global(.shop-price:where(:has(~ .shop-card__add))) {
		margin-block: auto 0;
	}
	@media (hover: hover) {
		:where(.product-grid) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-brand);
		}
		:where(.product-grid--tone-inverse) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-accent);
		}
	}
	/* Sold out: the button stays, its label legible, behind a quieter edge. */
	:where(.product-grid) :global(.shop-card__add:where(:disabled)) {
		border-color: var(--so-color-border);
		cursor: default;
	}
	:where(.product-grid--tone-inverse) :global(.shop-card__add:where(:disabled)) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 40%, var(--so-color-inverse));
	}

	/* One destination for the cover and title. The cart control keeps its own hit area and focus ring. */
	:where(.product-grid) :global(.shop-card) {
		position: relative;
		isolation: isolate;
		max-inline-size: 100%;
	}
	:where(.product-grid) :global(.shop-card__link) {
		display: inline-block;
		min-inline-size: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 44px) / 2));
		max-inline-size: 100%;
	}
	:where(.product-grid:not(.product-grid--editing)) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.product-grid) :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	:where(.product-grid) :global(.shop-card:where(:has(.shop-card__link:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.product-grid) :global(.shop-card__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.product-grid--whole) :global(.shop-card__image) {
		object-fit: contain !important;
	}
	/* The store sends a placeholder div when it has no image. Let that card start with its text. */
	:where(.product-grid) :global(.shop-card__image:where(div)) {
		display: none !important;
	}
	:where(.product-grid) :global(.shop-card:where(:not(:has(img)))) {
		display: flex !important;
	}
	/* Without an image a badge has no plate to sit on. Keep it over the title, in the flow. */
	:where(.product-grid) :global(.shop-card__frame:where(:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	:where(.product-grid) :global(.shop-card__badge) {
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	:where(.product-grid) :global(:where(.shop-card__frame:not(:has(img))) .shop-card__badge) {
		position: static !important;
		display: inline-block;
		max-inline-size: 100%;
	}
	:where(.product-grid) :global(.shop-card__vendor),
	:where(.product-grid) :global(.shop-card__title),
	:where(.product-grid) :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}

	/* Catalogue entries sit under a fine rule, with the price and order control together at the end. */
	.product-grid__grid:where(.product-grid--layout-list *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	:where(.product-grid--layout-list .product-grid__grid) > li {
		border-block-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
		padding-block-start: var(--so-space-lg);
		container: listing / inline-size;
	}
	:where(.product-grid--layout-list) :global(.shop-card:where(:has(img))) {
		display: grid !important;
		grid-template-columns: min(28%, 9rem) minmax(0, 1fr);
		align-items: start;
	}
	:where(.product-grid--layout-list) :global(.shop-card__badge) {
		position: static !important;
		display: inline-block;
		max-inline-size: 100%;
		padding-inline: 0 !important;
	}
	:where(.product-grid--layout-list) :global(.shop-card) {
		--so-text-card-title-size: var(--so-text-h3-size);
	}
	@container listing (min-width: 34rem) {
		:where(.product-grid--layout-list) :global(.shop-card__body) {
			display: grid !important;
			grid-template-columns: minmax(0, 1fr) fit-content(40%);
			gap: var(--so-space-xs) var(--so-space-lg);
			align-items: baseline;
		}
		:where(.product-grid--layout-list) :global(.shop-card__title) {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.product-grid--layout-list) :global(.shop-card__vendor) {
			grid-column: 1;
			grid-row: 2;
		}
		:where(.product-grid--layout-list) :global(.shop-price) {
			grid-column: 2;
			grid-row: 1;
			justify-self: end;
			margin-block: 0;
		}
		:where(.product-grid--layout-list) :global(.shop-card__add) {
			grid-column: 2;
			grid-row: 2;
			justify-self: end;
		}
		:where(.product-grid--layout-list) :global(.shop-card__status) {
			grid-column: 1 / -1;
		}
	}

	/* Narrow columns and larger reading sizes need room for a whole price and order button. */
	.product-grid__grid {
		container: books / inline-size;
	}
	@container books (width < 18rem) {
		:where(.product-grid__grid) > li {
			grid-column: 1 / -1;
		}
	}
	.product-grid__lead:where(:first-child) {
		margin-block-start: 0;
	}
</style>
