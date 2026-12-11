<script>
	/**
	 * Product grid: a collection’s products or ones the author chose, a page at a time. The runtime reads the store and keeps a
	 * visitor’s sort, filters and place in the address; the component only draws them. Filters go in its own slot.
	 * A link at the end of the heading's row leads to the rest of the shop. As a preview (a home page's few products) it
	 * shows one page with no Show more, the heading's link leading on, in full rows at every width, leaving out the
	 * products a last row would strand.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Shop our products',
		headingLevel = 'h2',
		lead = '',
		linkLabel = '',
		link = null,
		source = 'collection',
		collection = null,
		products = [],
		pageSize = 12,
		fullRows = false,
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
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	// A preview: one page, no Show more, whole rows, and only while the heading's link leads on to the rest; with no
	// link, or with filters (a catalogue), it pages as usual, so the products are never out of reach.
	const preview = $derived(fullRows && !slot_filters && has(linkLabel) && has(link));
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
</script>

<section class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead) || has(linkLabel)}
			<div class={['product-grid__head', has(linkLabel) && 'product-grid__head--linked']}>
				{#if has(heading) || has(lead)}
					<div class="product-grid__intro">
						{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(linkLabel)}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class="product-grid__link">{linkLabel}</SoLink>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', slot_filters && grid.canSort && 'product-grid__body--filtered']}>
			{#if slot_filters && grid.canSort}<div class="product-grid__filters">{@render slot_filters()}</div>{/if}
			<div class="product-grid__main">
				<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if grid.products.length}
					<ul class={['product-grid__grid', preview && 'product-grid__grid--full-rows', so_o?.grid]} aria-busy={grid.status === 'loading'}>
						{#each grid.products as product (product.id)}
							<li class="product-grid__item"><ShopCard {product} heading={cardLevel} sample={grid.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} {quickAddLabel} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} /></li>
						{/each}
					</ul>
				{/if}
				{#if grid.hasMore && !preview}
					<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>{moreLabel || text().browseMore}</button>
					<p class="product-grid__status" role="status">{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}</p>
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
		/* With a minimum height taller than the content, the content sits in the middle. */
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
	.product-grid__grid {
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
			row-gap: var(--so-space-xl);
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		.product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.product-grid--layout-three-columns) .product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Beside the filters the grid has three columns' room, not four. */
		:where(.product-grid__body--filtered) .product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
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
	.product-grid__body {
		display: grid;
		gap: var(--so-space-xl);
	}
	@media (min-width: 1024px) {
		.product-grid__body:where(.product-grid__body--filtered) {
			grid-template-columns: 14rem minmax(0, 1fr);
			gap: var(--so-space-2xl);
		}
	}

	/* Barrow's listing: the filters take a narrow rail, so from a wide screen the grid beside them keeps four columns
	   and a small collection fills its first row instead of stranding a card on the second. Above the grid on smaller
	   screens the filters lie in a row (base.css.ts) and sit close to the products they filter. */
	@media (max-width: 1023.98px) {
		.product-grid__body {
			gap: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		.product-grid__body:where(.product-grid__body--filtered) {
			grid-template-columns: 12rem minmax(0, 1fr);
			gap: var(--so-space-xl);
		}
	}
	@media (min-width: 1200px) {
		:where(.product-grid__body--filtered) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-md);
		}
	}
</style>
