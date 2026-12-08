<script>
	/**
	 * Broadsheet's product grid, the bookshop's shelf: from desktop, the heading and an italic standfirst stand in a
	 * narrow start rail, with the Collection filters block in its slot under them (shown only while the grid shows a
	 * collection), and beside the rail the products of a collection or the ones chosen, a page at a time, as covers at
	 * 4:5 with the title in the serif under each and the price in small caps beneath, then a button to show more. With
	 * nothing for the rail the shelf takes the whole measure; on smaller screens the rail stands above it, and so it does on
	 * a desktop when its heading would run past four lines beside the covers. In cards with
	 * a button, the buttons of a row line up at its foot. The runtime reads the store and keeps a visitor's sort, filters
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
	import { productGrid } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Back issues, and the other things we print',
		headingLevel = 'h2',
		lead = 'Every issue since the first is still in print. Orders leave the office on Tuesdays and Fridays, wrapped in last season’s proofs.',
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
	const filtered = $derived(!!slot_filters && grid.canSort);
	const railed = $derived(has(heading) || has(lead) || filtered);

	/**
	 * A heading that would take more than four lines in the rail stands above the shelf instead, with the filters under
	 * it, as on a smaller screen; a short one keeps the rail. Measured on the heading itself, beside the covers, when the
	 * width, the fonts, the heading, the layout or what the rail holds change: a layout that brings the rail back leaves
	 * the width as it was, so it is measured again once the new tracks are drawn.
	 */
	let section = $state();
	function fitRail() {
		const body = section?.querySelector('.product-grid__body');
		const rail = body?.querySelector(':scope > .product-grid__rail');
		const main = body?.querySelector(':scope > .product-grid__main');
		const title = rail?.querySelector('.product-grid__heading');
		if (!body) return;
		body.removeAttribute('data-stacked');
		if (!rail || !main || !title) return;
		const beside = Math.abs(rail.getBoundingClientRect().top - main.getBoundingClientRect().top) < 1;
		const line = parseFloat(getComputedStyle(title).lineHeight);
		if (beside && line > 0 && title.getBoundingClientRect().height > 4 * line + 1) body.setAttribute('data-stacked', '');
	}
	$effect(() => {
		if (!section || typeof ResizeObserver === 'undefined') return;
		let width = -1;
		const watch = new ResizeObserver(([entry]) => {
			if (entry.contentRect.width === width) return;
			width = entry.contentRect.width;
			fitRail();
		});
		watch.observe(section);
		document.fonts?.ready.then(fitRail);
		return () => watch.disconnect();
	});
	$effect(() => {
		void heading;
		void headingLevel;
		void lead;
		void so_o?.heading;
		void variant_layout;
		void railed;
		void filtered;
		tick().then(fitRail);
	});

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
	bind:this={section}
	class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__body', railed && 'product-grid__body--railed']}>
		{#if railed}
			<div class="product-grid__rail">
				{#if has(heading) || has(lead)}
					<div class="product-grid__intro">
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if filtered}<div class="product-grid__filters">{@render slot_filters()}</div>{/if}
			</div>
		{/if}
		<div class="product-grid__main">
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
	 * The rail: the heading, the italic standfirst close under it, and the filters, above the shelf on smaller screens
	 * and in a narrow start column beside it from desktop. With nothing in it, the shelf takes the whole measure.
	 */
	.product-grid__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	.product-grid__rail {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	@media (min-width: 1024px) {
		.product-grid__body:where(.product-grid__body--railed) {
			grid-template-columns: minmax(0, clamp(18rem, 28%, 22rem)) minmax(0, 1fr);
			align-items: start;
		}
		/*
		 * Three and four columns need the room: the rail stands beside the shelf only once the measure also fits its covers
		 * at their least (three of 12rem beside a 20rem rail, four of 10rem beside another) and their gaps; until then
		 * it stays above it, as on smaller screens, and the shelf takes the measure.
		 */
		.product-grid__body:where(.product-grid--layout-default .product-grid__body--railed),
		.product-grid__body:where(.product-grid--layout-four-columns .product-grid__body--railed) {
			display: flex;
			flex-wrap: wrap;
			align-items: start;
		}
		.product-grid__rail:where(.product-grid--layout-default *) {
			flex: 1 1 20rem;
		}
		.product-grid__main:where(.product-grid--layout-default *) {
			flex: 999 1 calc(3 * 12rem + 2 * var(--so-space-xl));
			min-width: 0;
		}
		.product-grid__rail:where(.product-grid--layout-four-columns *) {
			flex: 1 1 20rem;
		}
		.product-grid__main:where(.product-grid--layout-four-columns *) {
			flex: 999 1 calc(4 * 10rem + 3 * var(--so-space-xl));
			min-width: 0;
		}
		/*
		 * A heading that would run past four lines in the rail (marked by the script) sets the heading, the standfirst and
		 * the filters above the shelf together, space.2xl between them and the covers as on smaller screens.
		 */
		.product-grid__body:where(:global([data-stacked])) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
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
	/* The standfirst on the reading measure, or its rail, and no narrower cap of its own (REVIEW.md D4); `space.md` under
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
	@media (any-pointer: coarse) {
		:where(.product-grid) :global(.shop-card__link) {
			display: inline-block;
			padding-block: var(--so-space-md);
			margin-block: calc(var(--so-space-md) * -1);
		}
	}
</style>
