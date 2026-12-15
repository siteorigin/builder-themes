<script>
	/**
	 * Product grid: a collection’s products or ones the author chose, a page at a time. The runtime reads the store and keeps a
	 * visitor’s sort, filters and place in the address; the component only draws them. Filters go in its own slot.
	 * A link at the end of the heading's row leads to the rest of the shop. As a preview (a home page's few products) it
	 * shows one page with no Show more, the heading's link leading on, in full rows at every width, leaving out the
	 * products a last row would strand.
	 * As a Shelf it is Barrow's shop window: one continuous row of products, edge to edge with barely a gap, right under
	 * a campaign or in its Products area; it scrolls sideways below desktop. On the picture, the one or two products a campaign shows.
	 * One product of a Shelf can stand twice as wide, in a campaign picture of its own. One first gives the first product
	 * the whole width of the list, as its hero, and sets the rest in threes under it.
	 * As a Wall it is the same edge-to-edge surface in rows, for a whole catalogue: it pages and filters as a grid does.
	 * With filters, Barrow's listing is a toolbar over the whole width, then a line that says how many products match;
	 * when the filters match nothing, that line says so and holds the way back, Clear all, in the same place.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopCard from '../runtime/ShopCard.svelte';
	import SoImage from '../runtime/Image.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, shopOn } from '../runtime/shop.svelte.js';
	import { tick } from 'svelte';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Shop the collection',
		headingLevel = 'h2',
		lead = '',
		linkLabel = '',
		link = null,
		source = 'collection',
		collection = null,
		products = [],
		pageSize = 12,
		picture = null,
		pictureProduct = '',
		fullRows = false,
		sort = 'featured',
		moreLabel = '',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		unavailableMessage = '',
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
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	// A preview: one page, no Show more, whole rows, and only while the heading's link leads on to the rest; with no
	// link, or with filters (a catalogue), it pages as usual, so the products are never out of reach.
	const shelf = $derived(variant_layout === 'shelf' || variant_layout === 'tag' || variant_layout === 'bays');
	// A shelf is a window on the shop, never a catalogue, so it always shows its one page and no Show more.
	const linked = $derived(has(linkLabel) && has(link));
	const preview = $derived(shelf || (fullRows && !slot_filters && linked));
	// The listing with filters: how many match, said and announced once the list has settled; with more to show, the
	// number shown would be less than the number that match, so the line waits for the last page.
	const filtered = $derived(!!slot_filters && grid.canSort);
	const narrowed = $derived(filtered && grid.view.filters.length > 0);
	const settled = $derived(filtered && grid.status === 'ready' && !grid.unreached);
	const count = $derived(grid.products.length);
	// A small collection: two or three products in all take the columns of three from 1100 px, so the last of four is
	// not left empty. The size is the whole collection's, from its availability counts (in stock and out of stock
	// together, which filtering and loading leave as they are), else what it shows unfiltered, so filtering never
	// changes the columns, even on a page opened with a filter already set, and the cards in view keep their size.
	const whole = $derived.by(() => {
		const availability = grid.filters?.find((f) => f?.id === 'filter.v.availability');
		const counted = availability?.values?.reduce((n, v) => n + (v.count ?? 0), 0) ?? 0;
		if (counted) return counted;
		if (narrowed || grid.status !== 'ready') return 0;
		return grid.hasMore ? Infinity : count;
	});
	const few = $derived(!preview && (whole === 2 || whole === 3));
	// Four products or fewer are all in view at once. With stock the only thing to filter by, the published page leaves
	// the controls and the count out, unless a link opened it filtered; the editor keeps them, to be selected.
	const small = $derived(filtered && !narrowed && whole > 0 && whole <= 4 && !grid.filters?.some((f) => f?.id !== 'filter.v.availability'));
	// A settled list with nothing more to load: a product left alone on its last row (the third of three in two
	// columns, the fifth of five in four) lies across the row instead, as a single product always does. Which one is
	// alone depends on the columns at that width, so each count of columns marks its own, and the styles pick one.
	const complete = $derived(!preview && grid.status === 'ready' && !grid.hasMore && count > 1);
	const alone = (i, across) => complete && variant_layout !== 'lead' && i === count - 1 && count % across === 1 && !(whole === 4 && across === 3);
	const summary = $derived(!settled ? '' : count === 0 ? (narrowed ? emptyMessage || text().browseNone : '') : count === 1 && !grid.hasMore ? text().browseOne : fill(text().browseMany, { count: grid.hasMore ? `${count}+` : count }));
	// The campaign picture belongs to one product: it shows in that product's wide bay, its double place on a Shelf or
	// at the head of One first, and nowhere else.
	// Named for all three of the tall bays, it runs across them as one shop window, while exactly those three stand there
	// in that order.
	const windowed = $derived.by(() => {
		const named = pictureProduct.split(',').map((handle) => handle.trim()).filter(Boolean);
		return variant_layout === 'bays' && has(picture) && named.length === 3 && count === 3 && named.every((handle, i) => grid.products[i]?.handle === handle);
	});
	const staged = (product, i) => has(picture) && product.handle === pictureProduct.trim() && (variant_layout === 'shelf' || (variant_layout === 'bays' && i % 3 === 0) || (variant_layout === 'lead' && i === 0));
	// Count extra places only when the shelf actually shows its campaign picture.
	const wide = $derived(variant_layout === 'shelf' && grid.products.some(staged));
	// One first: after the first, the rest stand in threes; the two or four left over stand in halves, so no row ends
	// short. On a phone they stand in twos, and one left over lies across the row.
	const leading = (i) => {
		if (variant_layout !== 'lead') return '';
		const rest = count - 1;
		const halves = rest % 3 === 2 ? 2 : rest % 3 === 1 && rest > 1 ? 4 : 0;
		return [i > 0 && i >= count - halves && 'product-grid__item--half', i > 0 && i === count - 1 && rest % 2 === 1 && 'product-grid__item--alone-2'];
	};
	let body = $state();
	/** Clear all through the filters' own button, which also forgets a price range it refused. */
	async function clearFilters() {
		const own = body?.querySelector('.collection-filters__runtime-clear');
		if (own) own.click();
		else grid.clear();
		await tick();
		const usable = [...(body?.querySelectorAll('.shop-filters input:not([disabled]), .shop-filters select:not([disabled]), .collection-filters__toggle') ?? [])];
		(usable.find((el) => el.getClientRects().length > 0) ?? body?.querySelector('.collection-filters'))?.focus();
	}
	// A shelf with nothing to read (a connected store and no products chosen): no heading over an empty band; and tall
	// bays with no words of their own, no empty band in an opening's Products area. A link, filters or an anchor that
	// links lead to still give the section something to do.
	const bare = $derived(
		(variant_layout === 'shelf' || (variant_layout === 'bays' && !has(heading) && !has(lead))) && grid.status === 'idle' && !linked && !slot_filters && !so_id
	);
	// Each card one level under the grid's heading; with the heading cleared, at its level, never a second page title.
	const cardLevel = $derived(`h${Math.min(6, Math.max(2, Number(headingLevel.slice(1)) + (has(heading) ? 1 : 0)))}`);
</script>

<!-- With no store connected and no samples to show (a published site before its store is connected), the section
     draws nothing: no heading, control or note over an empty space. A listing page, which is nothing without its
     products, can say so instead. -->
{#if shopOn && !bare}
<section class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-shop-bays={variant_layout === 'bays' ? '' : undefined} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead) || linked}
			<div class={['product-grid__head', linked && 'product-grid__head--linked']}>
				{#if has(heading) || has(lead)}
					<div class="product-grid__intro">
						{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if linked}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class="product-grid__link">{linkLabel}</SoLink>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', !!slot_filters && 'product-grid__body--listing', filtered && 'product-grid__body--filtered', small && 'product-grid__body--small']} bind:this={body}>
			{#if filtered}<div class="product-grid__filters">{@render slot_filters()}</div>{/if}
			<div class="product-grid__main">
				{#if filtered}
					<div class={['product-grid__summary', settled && count === 0 && narrowed && 'product-grid__summary--none']}>
						<p class="product-grid__count" role="status">{summary}</p>
						{#if settled && count === 0 && narrowed}<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__reset', so_o?.reset]} onclick={clearFilters}>{text().browseClear}</button>{/if}
					</div>
				{/if}
				<ShopNote status={grid.status} empty={!grid.products.length && !narrowed} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if grid.products.length}
					<ul role="list" style:--shelf-count={count} class={['product-grid__grid', preview && !shelf && 'product-grid__grid--full-rows', few && 'product-grid__grid--few', !preview && whole === 2 && 'product-grid__grid--pair', !preview && whole === 4 && 'product-grid__grid--four', wide && 'product-grid__grid--wide', windowed && 'product-grid__grid--window', so_o?.grid]} aria-busy={grid.status === 'loading'}>
						{#each grid.products as product, i (product.id)}
							<li class={['product-grid__item', alone(i, 2) && 'product-grid__item--alone-2', alone(i, 3) && 'product-grid__item--alone-3', alone(i, 4) && 'product-grid__item--alone-4', variant_layout === 'shelf' && staged(product, i) && 'product-grid__item--staged', leading(i)]}><ShopCard {product} heading={cardLevel} sample={grid.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} />{#if staged(product, i) || (windowed && i === 0)}<div class="product-grid__staged"><SoImage image={picture} sizes={windowed ? '100vw' : '(min-width: 768px) 60vw, 100vw'} class={['product-grid__picture', so_o?.picture]} /></div>{/if}</li>
						{/each}
					</ul>
				{/if}
				{#if grid.hasMore && !preview}
					<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>{moreLabel.trim() || text().browseMore}</button>
					<p class="product-grid__status" role="status">{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}</p>
				{/if}
			</div>
		</div>
	</div>
</section>
{:else if !shopOn && has(unavailableMessage)}
<section class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, 'product-grid--away', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-grid__inner', so_o?.container]}>
		<p data-so-text={so_text?.('unavailableMessage')} class="product-grid__away">{unavailableMessage}</p>
	</div>
</section>
{/if}

<style>
	.product-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	/* A listing with no heading of its own follows the band that titles it: the toolbar starts close under that band's
	   edge, so the first row of products is not a section's padding further down. */
	.product-grid:where(:not(:has(.product-grid__head)):has(.product-grid__body--listing)) {
		padding-block-start: var(--so-space-xl);
	}
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* One line in place of the products: no more room than a line needs. */
	.product-grid:where(.product-grid--away) {
		padding-block: var(--so-space-xl);
	}
	.product-grid__away {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	/* None of its own: it stands on what it is placed in, such as an opening's panel. */
	.product-grid:where(.product-grid--tone-plain) {
		background: none;
		color: inherit;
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
		flex: 1 1 12rem;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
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
		opacity: 0.78;
	}
	/* The heading's row: the heading and its lead at the start, the link to the rest at the end, on the heading's
	   baseline; on a phone the link keeps the end of the heading's row while it fits, and wraps under it when not. */
	.product-grid__head {
		display: flex;
		flex-wrap: wrap;
		align-items: last baseline;
		justify-content: space-between;
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
	}
	:where(.product-grid__head) :global(.product-grid__link) {
		flex: none;
		min-height: 44px;
	}

	/* A preview: a last row that would not be full at this width is left out (two, three or four across), once
	   there is a full row before it. */
	@media (max-width: 767.98px) {
		.product-grid__item:where(.product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1) ~ *) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1099.98px) {
		:where(.product-grid--layout-default, .product-grid--layout-three-columns) .product-grid__item:where(.product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(1) ~ *, .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(2), .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(2) ~ *),
		:where(.product-grid--layout-two-columns) .product-grid__item:where(.product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1) ~ *) {
			display: none;
		}
	}
	@media (min-width: 1100px) {
		:where(.product-grid--layout-default) .product-grid__item:where(.product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(1) ~ *, .product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(2), .product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(2) ~ *, .product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(3), .product-grid__grid--full-rows > :nth-child(4n + 5):nth-last-child(3) ~ *),
		:where(.product-grid--layout-three-columns) .product-grid__item:where(.product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(1) ~ *, .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(2), .product-grid__grid--full-rows > :nth-child(3n + 4):nth-last-child(2) ~ *),
		:where(.product-grid--layout-two-columns) .product-grid__item:where(.product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1), .product-grid__grid--full-rows > :nth-child(2n + 3):nth-last-child(1) ~ *) {
			display: none;
		}
	}
	/* Two columns on a phone, three on a tablet, four wide: a grid read by comparing neighbours, with a gap small
	   enough to keep the products together and a row gap large enough to keep each card's text with its picture. */
	/* --product-shelf is how many stand side by side on a Shelf, from desktop up: the owner's to set. So are, for
	   Tall bays, how tall the pictures stand (100 being as drawn) and how many of twelve columns the first of three takes; for a Shelf's campaign picture, how many
	   places it takes; and, for One first, how tall its pictures stand. */
	.product-grid__grid {
		--product-shelf: 6;
		--product-bay-height-scale: 100;
		--product-bay-wide: 7;
		--product-staged: 2;
		--product-lead-height: 100;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-md);
			row-gap: var(--so-space-2xl);
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		.product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-product-gap, var(--so-space-lg));
		}
		:where(.product-grid--layout-three-columns) .product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A preview of three products is one row of three, as on a tablet, rather than four columns with the last empty. */
		:where(.product-grid--layout-default) .product-grid__grid:where(.product-grid__grid--full-rows:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Two or three products in all: the columns of three, as a preview of three takes. */
		:where(.product-grid--layout-default) .product-grid__grid:where(.product-grid__grid--few) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	/* The shelf: no padding and no width of its own, so it joins what stands above it. Each picture meets the next across
	   a hair of the ground, and every name starts a page gutter in from its picture's edge, so the first lines up with
	   the headline and the shop's name. */
	.product-grid:where(.product-grid--layout-shelf) {
		/* Its tiles fill the height an opening gives it. */
		container: shelf / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding: 0;
		align-content: stretch;
		/* On the page it keeps a section's room under it; inside an opening, which sets this, it ends with it. */
		padding-block-end: var(--shelf-end, var(--so-space-section));
		/* A site whose campaigns stand in from the edges lines its shelves up with them. */
		padding-inline: var(--shelf-inset, var(--so-space-campaign-inset, 0px));
	}
	.product-grid__inner:where(.product-grid--layout-shelf *) {
		display: flex;
		flex-direction: column;
		gap: 0;
		max-width: none;
	}
	.product-grid__head:where(.product-grid--layout-shelf *) {
		padding: var(--so-space-xl) var(--so-container-gutter) var(--so-space-lg);
	}
	.product-grid__grid:where(.product-grid--layout-shelf *) {
		flex: 1 0 auto;
		grid-template-columns: none;
		grid-auto-flow: column;
		/* Two whole products on a phone and a third of the next, enough of it to read as more to come. */
		grid-auto-columns: minmax(min(100%, clamp(8rem, (100% - 2 * var(--so-space-shelf-gap, 2px)) / 2.34, 13rem)), 1fr);
		gap: var(--so-space-shelf-gap, 2px);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	/* Count the room on the shelf, including one placed beneath a narrow title. */
	@container shelf (min-width: 42rem) {
		.product-grid__grid:where(.product-grid--layout-shelf *) {
			grid-auto-columns: minmax(calc((100% - 4 * var(--so-space-shelf-gap, 2px)) / 4.34), 1fr);
		}
	}
	/* Three fit together on most phones. Keep enough room for a price at larger text sizes. */
	.product-grid__grid:where(.product-grid--layout-shelf *):where(:has(> .product-grid__item:nth-child(3):last-child)) {
		grid-auto-columns: minmax(min(100%, 7rem), 1fr);
	}
	.product-grid__item:where(.product-grid--layout-shelf *) {
		display: grid;
		scroll-snap-align: start;
	}
	:where(.product-grid--layout-shelf .product-grid__item) > :global(.shop-card) {
		--shop-card-inset: var(--so-space-md);
	}
	@media (max-width: 767.98px) {
		:where(.product-grid--layout-shelf .product-grid__grid:has(> .product-grid__item:nth-child(3):last-child) .product-grid__item) > :global(.shop-card) {
			--shop-card-inset: var(--so-space-xs);
		}
		:where(.product-grid--layout-shelf .product-grid__grid:has(> .product-grid__item:nth-child(3):last-child) .product-grid__item:first-child) > :global(.shop-card) {
			--shop-card-inset: var(--so-container-gutter);
		}
	}
	@media (min-width: 1024px) {
		.product-grid__grid:where(.product-grid--layout-shelf *) {
			grid-auto-flow: row;
			grid-auto-columns: auto;
			/* Share remaining room. When a narrow slot cannot take the requested count, keep the shelf scrollable. */
			--shelf-places: var(--shelf-count);
			grid-template-columns: repeat(min(var(--product-shelf), var(--shelf-places)), minmax(min(100%, 9rem), 1fr));
		}
		:where(.product-grid--layout-shelf .product-grid__item) > :global(.shop-card) {
			--shop-card-inset: var(--so-space-md);
		}
		:where(.product-grid--layout-shelf > .product-grid__inner .product-grid__item) > :global(.shop-card) {
			--shop-card-inset: min(4cqi, var(--so-container-gutter));
		}
		.product-grid__grid:where(.product-grid__grid--wide) {
			--shelf-places: calc(var(--shelf-count) + var(--product-staged) - 1);
		}
		/* A single upright picture keeps its proportions and leaves room for the price. */
		.product-grid__grid:where(.product-grid--layout-shelf *):where(:has(> :only-child)):where(:not(.product-grid__grid--wide)) {
			width: min(100%, 28rem);
			justify-self: center;
		}
	}
	/* The product in the campaign picture takes the room of two or three, its picture at the height of its neighbours'. */
	.product-grid__item:where(.product-grid__item--staged) {
		position: relative;
		--shelf-picture: 4 / 5;
	}
	/* It takes one place while the Shelf scrolls, so the figure in it is in view. */
	@media (min-width: 1024px) {
		.product-grid__item:where(.product-grid__item--staged) {
			grid-column: span var(--product-staged);
			/* Its own width less the gaps it bridges, so its foot is level with its neighbours'. */
			container-type: inline-size;
			--shelf-picture: auto;
			--shelf-picture-height: calc((100cqi - (var(--product-staged) - 1) * var(--so-space-shelf-gap, 2px)) * 1.25 / var(--product-staged));
		}
	}
	.product-grid__staged:where(.product-grid--layout-shelf *) {
		height: var(--shelf-picture-height, auto);
		aspect-ratio: var(--shelf-picture);
	}

	/* The shelf's tiles fill whatever height it is given: each wrapper hands its own on. */
	.product-grid__body:where(.product-grid--layout-shelf *),
	.product-grid__main:where(.product-grid--layout-shelf *) {
		display: grid;
		flex: 1 0 auto;
		grid-template-columns: minmax(0, 1fr);
		align-content: stretch;
	}

	/* Tall bays, no two alike: of every three products the first takes over half the width, the next a quarter and the third
	   a sixth (the last two share alike on a tablet), and all stand at one height, as tall as the first screen allows,
	   with their names and prices on one line under them. A campaign picture lies over its own product's, and its link
	   works through it. */
	.product-grid:where(.product-grid--layout-bays) {
		padding: 0 var(--shelf-inset, var(--so-space-campaign-inset, 0px)) var(--shelf-end, var(--so-space-section));
	}
	.product-grid__inner:where(.product-grid--layout-bays *) {
		gap: 0;
		max-width: none;
	}
	.product-grid__head:where(.product-grid--layout-bays *) {
		padding: var(--so-space-xl) var(--so-container-gutter) var(--so-space-lg);
	}
	.product-grid__grid:where(.product-grid--layout-bays *) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 var(--so-space-shelf-gap, 2px);
	}
	.product-grid__item:where(.product-grid--layout-bays *) {
		display: grid;
		position: relative;
		--shelf-picture: auto;
		--shelf-picture-height: calc(72vw * var(--product-bay-height-scale) / 100);
	}
	.product-grid__item:where(.product-grid--layout-bays *):where(:nth-child(3n + 1)) {
		grid-column: 1 / -1;
		--shelf-picture-height: calc(78vw * var(--product-bay-height-scale) / 100);
	}
	.product-grid__staged {
		position: absolute;
		inset: 0 0 auto;
		height: var(--shelf-picture-height);
		pointer-events: none;
	}
	:where(.product-grid__staged) :global(.product-grid__picture) {
		width: 100%;
		height: 100%;
		aspect-ratio: auto;
		object-fit: cover;
	}
	.product-grid__staged:where(.product-grid__item:has(:global(.shop-card__link:focus-visible)) *) {
		/* Two rings, light and dark, so one of them shows on any photograph. */
		border: 4px solid var(--so-color-inverse);
		outline: 2px solid var(--so-color-focus);
		outline-offset: -2px;
	}
	:where(.product-grid--layout-bays .product-grid__item) > :global(.shop-card) {
		--shop-card-inset: var(--so-container-gutter);
	}
	@media (min-width: 768px) {
		.product-grid__grid:where(.product-grid--layout-bays *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.product-grid__item:where(.product-grid--layout-bays *) {
			grid-column: span 3;
			--shelf-picture-height: calc(var(--so-space-bay-height, clamp(18rem, 36vw, 42rem)) * var(--product-bay-height-scale) / 100);
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:nth-child(3n + 1)) {
			grid-column: span 6;
			--shelf-picture-height: calc(var(--so-space-bay-height, clamp(18rem, 36vw, 42rem)) * var(--product-bay-height-scale) / 100);
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:last-child:nth-child(3n + 2)) {
			grid-column: span 6;
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1100px) {
		.product-grid__item:where(.product-grid--layout-bays *):where(:nth-child(3n + 1)) {
			grid-column: span var(--product-bay-wide);
		}
		/* The third takes half of what the first leaves, rounded down, and the second the rest. */
		.product-grid__item:where(.product-grid--layout-bays *) {
			--bay-third: round(down, (12 - var(--product-bay-wide)) / 2, 1);
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:nth-child(3n + 2)) {
			grid-column: span calc(12 - var(--product-bay-wide) - var(--bay-third));
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:nth-child(3n)) {
			grid-column: span var(--bay-third);
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:last-child:nth-child(3n + 2)) {
			grid-column: span calc(12 - var(--product-bay-wide));
		}
		.product-grid__item:where(.product-grid--layout-bays *):where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* One picture across all three bays, a shop window: three equal places at every width with no gap between them, each
	   name and price under its own third, and a press on any third opens the piece that stands in it. */
	.product-grid__grid:where(.product-grid__grid--window) {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0;
	}
	.product-grid__item:where(.product-grid__grid--window *):where(:nth-child(n)) {
		grid-column: auto;
		--shelf-picture-height: calc(72vw * var(--product-bay-height-scale) / 100);
	}
	.product-grid__item:where(.product-grid__grid--window *):where(:first-child) {
		z-index: 1;
	}
	.product-grid__staged:where(.product-grid__grid--window *) {
		inset-inline-end: -200%;
		border: 0;
		outline: 0;
	}
	.product-grid__item:where(.product-grid__grid--window *):where(:has(:global(.shop-card__link:focus-visible)))::after {
		content: '';
		position: absolute;
		z-index: 2;
		inset: 0 0 auto;
		height: var(--shelf-picture-height);
		border: 4px solid var(--so-color-inverse);
		outline: 2px solid var(--so-color-focus);
		outline-offset: -2px;
		pointer-events: none;
	}
	@media (max-width: 767.98px) {
		:where(.product-grid__grid--window .product-grid__item) > :global(.shop-card) {
			--shop-card-inset: var(--so-space-xs);
		}
		:where(.product-grid__grid--window .product-grid__item:first-child) > :global(.shop-card) {
			--shop-card-inset: var(--so-container-gutter);
		}
	}
	/* Its height follows the page's width, so nothing that stands in the window is ever cut at the head or the foot. */
	@media (min-width: 768px) {
		.product-grid__item:where(.product-grid__grid--window *):where(:nth-child(n)) {
			--shelf-picture-height: calc(38vw * var(--product-bay-height-scale) / 100);
		}
	}

	/* One first: the first product across the whole list, as tall as a first screen allows, its name and price a step
	   larger; the rest in threes under it, the last two or four in halves. A campaign picture lies over its own product's;
	   without one the shop skin sets the store's picture in one half and the name in the other. */
	.product-grid__grid:where(.product-grid--layout-lead *) {
		row-gap: var(--so-space-xl);
	}
	.product-grid__item:where(.product-grid--layout-lead *) {
		position: relative;
		--shelf-picture-height: auto;
	}
	.product-grid__item:where(.product-grid--layout-lead *):where(:first-child) {
		grid-column: 1 / -1;
		--shelf-picture-height: calc(92vw * var(--product-lead-height) / 100);
	}
	/* A campaign picture lies wide, and is shown whole on a phone. */
	.product-grid__item:where(.product-grid--layout-lead *):where(:has(> .product-grid__staged)) {
		--shelf-picture-height: calc(62vw * var(--product-lead-height) / 100);
	}
	.product-grid__staged:where(.product-grid--layout-lead *) {
		border-radius: var(--so-radius-picture, 0px);
		overflow: hidden;
	}
	@media (min-width: 768px) {
		.product-grid__grid:where(.product-grid--layout-lead *) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
			row-gap: var(--so-space-xl);
		}
		.product-grid__item:where(.product-grid--layout-lead *):where(:not(:first-child)) {
			grid-column: span 2;
		}
		.product-grid__item:where(.product-grid--layout-lead *):where(:first-child) {
			--shelf-picture-height: calc(clamp(22rem, 42vw, 44rem) * var(--product-lead-height) / 100);
		}
		.product-grid__item:where(.product-grid__item--half) {
			grid-column: span 3;
			--shelf-picture: 1 / 1;
		}
		/* Two in all: the first keeps two thirds, the other stands beside it at the same height. */
		.product-grid__item:where(.product-grid--layout-lead *):where(:first-child:nth-last-child(2)) {
			grid-column: span 4;
		}
		.product-grid__item:where(.product-grid--layout-lead *):where(:first-child:nth-last-child(2) ~ *) {
			--shelf-picture-height: calc(clamp(22rem, 42vw, 44rem) * var(--product-lead-height) / 100);
		}
	}

	/* On the picture: the one or two products a campaign shows, each with its own picture, name and price, standing
	   straight on the panel's ground. On a phone each is a line of its own, the price at its far end, so the shop's own grid keeps the large pictures; from tablet up each has a width of its own. */
	.product-grid:where(.product-grid--layout-tag) {
		padding: 0 var(--so-container-gutter) var(--so-space-lg);
		background: none;
		color: inherit;
	}
	.product-grid__grid:where(.product-grid--layout-tag *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	.product-grid__item:where(.product-grid--layout-tag *) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	@media (min-width: 768px) {
		.product-grid__item:where(.product-grid--layout-tag *) {
			border-block-start: 0;
		}
		.product-grid:where(.product-grid--layout-tag) {
			padding: 0;
		}
		.product-grid__grid:where(.product-grid--layout-tag *) {
			grid-template-columns: repeat(auto-fit, min(100%, clamp(8rem, 14.5vw, 13rem)));
			gap: var(--so-space-sm);
		}
	}

	/* A product alone on its row lies across it, on the grid's own columns: its picture keeps a card's width in the
	   first, its name and price take the rest (the shop skin draws the card), rather than one card beside empty ones.
	   A single product does at every width; the last of a list where the columns at that width leave it alone. The
	   shop skin in base.css.ts repeats these conditions for the card itself. */
	.product-grid__item:where(:only-child:not(.product-grid--layout-shelf *, .product-grid--layout-tag *, .product-grid--layout-wall *, .product-grid--layout-bays *, .product-grid--layout-lead *)) {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
	}
	@media (max-width: 767.98px) {
		.product-grid__item:where(.product-grid__item--alone-2) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
		}
	}
	@media (min-width: 768px) and (max-width: 1099.98px) {
		.product-grid__item:where(:is(.product-grid--layout-default, .product-grid--layout-three-columns) .product-grid__item--alone-3, .product-grid--layout-two-columns .product-grid__item--alone-2) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
		}
	}
	@media (min-width: 1100px) {
		.product-grid__item:where(.product-grid--layout-default .product-grid__grid:not(.product-grid__grid--few) > .product-grid__item--alone-4, .product-grid--layout-default .product-grid__grid--few > .product-grid__item--alone-3, .product-grid--layout-three-columns .product-grid__item--alone-3, .product-grid--layout-two-columns .product-grid__item--alone-2) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
		}
	}
	.product-grid__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-grid__more {
		align-self: center;
	}
	.product-grid__status {
		margin: 0;
		text-align: center;
	}
	/* Barrow's listing: the filters lie in a toolbar across the whole width, closed by a hairline, so the grid keeps its
	   four columns and a small collection fills its first row. The count sits on the products, not on the controls. */
	.product-grid__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.product-grid__filters {
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid var(--so-color-border);
	}
	:where(.product-grid--tone-inverse) .product-grid__filters {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	/* A silent notice keeps its place for what it will announce, but adds no gap. */
	:where(.product-grid__main) > :global(.shop-note--silent) {
		margin-block-end: calc(-1 * var(--so-space-lg));
	}
	.product-grid__summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-md);
	}
	.product-grid__summary:where(:not(.product-grid__summary--none)) {
		margin-block-start: calc(-1 * var(--so-space-sm));
	}
	.product-grid__count {
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	/* Nothing matches: the line is the result, so it takes the body's size and ink, with the way back beside it. */
	:where(.product-grid__summary--none) .product-grid__count {
		color: inherit;
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.product-grid__summary) :global(.product-grid__reset) {
		min-height: 44px;
	}
	:where(.product-grid--tone-inverse) .product-grid__count {
		color: var(--so-color-on-inverse);
	}

	/* Two products in all stand as a pair across the width, and four as two rows of two on a tablet. */
	@media (min-width: 768px) {
		.product-grid__grid:where(.product-grid__grid--pair:not(.product-grid--layout-shelf *, .product-grid--layout-tag *, .product-grid--layout-wall *, .product-grid--layout-bays *, .product-grid--layout-lead *)) {
			--product-picture: 1 / 1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) and (max-width: 1099.98px) {
		.product-grid__grid:where(.product-grid__grid--four:not(.product-grid--layout-shelf *, .product-grid--layout-tag *, .product-grid--layout-wall *, .product-grid--layout-bays *, .product-grid--layout-lead *)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:global(:where(html:not([data-so-editing]))) :where(.product-grid__body--small) :is(.product-grid__filters, .product-grid__summary) {
		display: none;
	}

	/* The wall: products edge to edge in rows, each picture meeting the next, the names starting a page gutter in. */
	.product-grid:where(.product-grid--layout-wall) {
		padding: 0 var(--shelf-inset, var(--so-space-campaign-inset, 0px)) var(--so-space-lg);
	}
	.product-grid:where(.product-grid--layout-wall:not(:has(.product-grid__head))) {
		padding-block-start: 0;
	}
	.product-grid__inner:where(.product-grid--layout-wall *) {
		max-width: none;
	}
	.product-grid__head:where(.product-grid--layout-wall *),
	.product-grid__filters:where(.product-grid--layout-wall *),
	.product-grid__summary:where(.product-grid--layout-wall *) {
		padding-inline: var(--so-container-gutter);
	}
	.product-grid__filters:where(.product-grid--layout-wall *) {
		padding-block-start: var(--so-space-md);
	}
	.product-grid__grid:where(.product-grid--layout-wall *) {
		gap: var(--so-space-shelf-gap, 2px);
		row-gap: var(--so-space-sm);
	}
	:where(.product-grid--layout-wall .product-grid__item) > :global(.shop-card) {
		--shop-card-inset: var(--so-space-md);
	}
	@media (min-width: 768px) {
		.product-grid__grid:where(.product-grid--layout-wall *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.product-grid__grid:where(.product-grid--layout-wall *):where(:has(> .product-grid__item:nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.product-grid__grid:where(.product-grid--layout-wall *):where(:has(> .product-grid__item:nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.product-grid--layout-wall .product-grid__item) > :global(.shop-card) {
			--shop-card-inset: var(--so-container-gutter);
		}
	}
</style>
