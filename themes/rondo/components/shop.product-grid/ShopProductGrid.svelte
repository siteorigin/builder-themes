<script>
	/**
	 * A shelf of editions. Alternate pictures start one step lower, or the first product opens the shelf
	 * as a wide feature. Shopify supplies the order and details. In a collection, the filters and the
	 * number of results the visitor has opened follow the page address.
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
		stepped = true,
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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, (Number(String(headingLevel).slice(1)) || 2) + 1)}` : headingLevel);
</script>

<section class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, stepped && 'product-grid--stepped', so_editing && 'product-grid--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="product-grid__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', slot_filters && grid.canSort && 'product-grid__body--filtered', so_o?.body]}>
			{#if slot_filters && grid.canSort}<div class="product-grid__filters">{@render slot_filters()}</div>{/if}
			<div class={['product-grid__main', so_o?.main]}>
				<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
				{#if grid.products.length}
					<ul class={['product-grid__grid', so_o?.grid]} role="list" aria-busy={grid.status === 'loading'}>
						{#each grid.products as product, i (product.id)}
							{@const featured = i === 0 && variant_layout === 'featured'}
							<li class={['product-grid__tile', featured && 'product-grid__tile--lead']}>
								<ShopCard
									{product} {featured} heading={cardLevel}
									sample={grid.sampled} {showVendor} {showBadge}
									quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()}
									cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle}
									vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice}
									badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction}
								/>
							</li>
						{/each}
					</ul>
				{/if}
				{#if grid.hasMore}
					<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>{moreLabel.trim() || text().browseMore}</button>
					<p class="product-grid__status" role="status">{grid.more === 'loading' ? loadingMessage.trim() || text().browseLoading : grid.more === 'error' ? errorMessage.trim() || text().browseFailed : ''}</p>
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
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.product-grid__intro > * {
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
		opacity: 0.78;
	}
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container products (min-width: 39rem) {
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
	.product-grid__main {
		container: products / inline-size;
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
		--product-grid-filters: 15;
		display: grid;
		gap: var(--so-space-xl);
	}
	@media (min-width: 1024px) {
		.product-grid__body:where(.product-grid__body--filtered:has(:global(.shop-filters)), .product-grid--editing .product-grid__body--filtered) {
			grid-template-columns: min(40%, 1rem * var(--product-grid-filters)) minmax(0, 1fr);
		}
	}
	.product-grid__filters {
		min-inline-size: 0;
	}
	.product-grid__filters:where(.product-grid:not(.product-grid--editing) *):where(:not(:has(:global(.shop-filters)))) {
		display: none;
	}
	/* A product has one link over its picture and title, with its Quick add control above it. */
	.product-grid__tile {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-text-card-title-transform: var(--so-text-h3-transform, none);
		min-inline-size: 0;
	}
	:where(.product-grid__tile) :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.product-grid__tile :global(img:where(.shop-card__image)),
	.product-grid__tile :global(div:where(.shop-card__image)) {
		border-radius: 0;
	}
	.product-grid__tile :global(span:where(.shop-card__badge)) {
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	:where(.product-grid__tile) :global(.shop-card__body) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	:where(.product-grid__tile) :global(.shop-card__link) {
		display: block;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.product-grid:not(.product-grid--editing) .product-grid__tile) :global(.shop-card__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.product-grid__tile) :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.product-grid__tile) :global(.shop-card__add:where(:disabled)) {
		border-style: dashed;
		cursor: default;
	}
	:where(.product-grid__tile) :global(.shop-price) {
		max-inline-size: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		:where(.product-grid__tile) :global(.shop-card__link:where(:hover)) {
			text-decoration-thickness: 0.08em;
		}
	}
	@media (hover: none) {
		:where(.product-grid__tile) :global(.shop-card__link) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
			text-decoration-thickness: 0.055em;
		}
	}
	:where(.product-grid:not(.product-grid--editing) .product-grid__tile) :global(.shop-card__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.product-grid__tile) :global(.shop-card__link:where(:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	.product-grid__tile--lead,
	.product-grid__tile:where(:only-child) {
		grid-column: 1 / -1;
	}
	:where(.product-grid__tile:only-child:not(.product-grid__tile--lead)) :global(.shop-card) {
		max-inline-size: 28rem;
	}
	.product-grid__tile:where(.product-grid--stepped :nth-child(even):not(.product-grid__tile--lead)) {
		margin-block-start: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
	}
	/* A small grid in a narrow column keeps one card, even when the screen is wide. */
	@container products (max-width: 17.49rem) {
		.product-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.product-grid__tile {
			margin-block-start: 0;
		}
	}
	@container products (max-width: 29.99rem) {
		.product-grid__tile {
			--so-text-card-title-size: var(--so-text-body-size);
		}
		:where(.product-grid__tile) :global(.shop-card__add) {
			padding-inline: var(--so-space-xs);
		}
	}
</style>
