<script>
	/**
	 * Product grid: a collection’s products or ones the author chose, a page at a time. The runtime reads the store and keeps a
	 * visitor’s sort, filters and place in the address; the component only draws them. Filters go in its own slot.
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
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
</script>

<section class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="product-grid__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', slot_filters && grid.canSort && 'product-grid__body--filtered']}>
			{#if slot_filters && grid.canSort}<div class="product-grid__filters">{@render slot_filters()}</div>{/if}
			<div class="product-grid__main">
				<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if grid.products.length}
					<ul class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
						{#each grid.products as product (product.id)}
							<li><ShopCard {product} heading={cardLevel} sample={grid.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} {quickAddLabel} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} /></li>
						{/each}
					</ul>
				{/if}
				{#if grid.hasMore}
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
