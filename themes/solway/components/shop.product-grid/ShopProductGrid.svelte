<script>
	/**
	 * The studio shop. A collection has its own filters and order. A hand-picked list keeps the order it was given.
	 * The store supplies the pictures, titles and stock. On narrow screens each piece has a row to itself.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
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
		variant_picture = 'portrait',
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
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. Cards never become page titles. */
	const cardLevel = $derived((has(heading) || headingLevel === 'h1') ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
</script>

{#if shopOn && grid.status !== 'idle'}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
		data-picture={variant_picture}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', 'so-container', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['product-grid__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['product-grid__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if slot_filters && grid.canSort}
				<div class="product-grid__filters">{@render slot_filters()}</div>
			{/if}
			<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
			{#if grid.products.length}
				<ul class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
					{#each grid.products as product (product.id)}
						<li class="product-grid__item">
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
				<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>
					{has(moreLabel) ? moreLabel : text().browseMore}
				</button>
				<p class="product-grid__status" role="status">
					{grid.more === 'loading' ? loadingMessage.trim() || text().browseLoading : grid.more === 'error' ? errorMessage.trim() || text().browseFailed : ''}
				</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-grid {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	.product-grid:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-grid:where(.product-grid--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-grid__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.product-grid__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.product-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.product-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.product-grid__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		color: var(--sx-quiet);
	}
	.product-grid__grid {
		display: grid;
		width: 100%;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	@media (min-width: 34rem) {
		.product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.product-grid__grid:where(:has(> li:only-child)) {
		max-width: 25rem;
		grid-template-columns: minmax(0, 1fr);
	}
	.product-grid__grid:where(:has(> li:nth-child(2):last-child)) {
		max-width: 52rem;
	}
	@media (min-width: 768px) {
		.product-grid__grid:where(:has(> li:nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:where(.product-grid--layout-list) .product-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		max-width: var(--so-container-reading);
		border-block-start: 1px solid var(--sx-rule);
	}
	:where(.product-grid--layout-list) .product-grid__item {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	/* One target for the photograph, title and price. Quick add keeps its own focus and pointer target. */
	.product-grid__item {
		position: relative;
		min-width: 0;
		width: 100%;
	}
	.product-grid__item :global(article:where(.shop-card)) {
		height: 100%;
	}
	.product-grid__item :global(div:where(.shop-card__body)) {
		min-width: 0;
		flex-grow: 1;
	}
	.product-grid__item :global(:is(h1, h2, h3, h4, h5, h6):where(.shop-card__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.product-grid__item :global(a:where(.shop-card__link)) {
		display: block;
		align-content: center;
		min-width: 44px;
		min-height: 44px;
	}
	:global(:where(html:not([data-so-editing]))) .product-grid__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.product-grid__item :global(button:where(.shop-card__add)) {
		position: relative;
		margin-block-start: auto;
		margin-block-end: 0;
	}
	.product-grid__item:where(:has(:global(.shop-card__add))) :global(span:where(.shop-price)) {
		margin-block-end: var(--so-space-sm);
	}
	.product-grid__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
	}
	:where(.product-grid[data-picture='square']) .product-grid__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.product-grid[data-picture='fit']) .product-grid__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	/* Without a photograph the stock or sale notice becomes an ordinary label. */
	:where(.product-grid[data-picture='none']) .product-grid__item :global(img:where(.shop-card__image)),
	.product-grid__item :global(div:where(.shop-card__image)) {
		display: none;
	}
	:where(.product-grid[data-picture='none']) .product-grid__item :global(div:where(.shop-card__frame:not(:has(span)))),
	.product-grid__item :global(div:where(.shop-card__frame:not(:has(img, span)))) {
		display: none;
	}
	:where(.product-grid[data-picture='none']) .product-grid__item :global(span:where(.shop-card__badge)),
	.product-grid__item :global(div:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: var(--sx-quiet);
		background-color: transparent;
		max-width: 100%;
	}
	@media (hover: hover) {
		.product-grid__item :global(a:where(.shop-card__link:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	.product-grid__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	:where(.product-grid--layout-list) .product-grid__item :global(article:where(.shop-card)) {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.product-grid--layout-list) .product-grid__item :global(div:where(.shop-card__frame)) {
		flex: 0 0 clamp(5rem, 27%, 10rem);
	}
	:where(.product-grid--layout-list) .product-grid__item :global(span:where(.shop-card__badge)) {
		position: static;
		display: block;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
		padding: 0;
		background: transparent;
		color: var(--sx-quiet);
	}
	:where(.product-grid--layout-list[data-picture='none']) .product-grid__item :global(article:where(.shop-card)),
	:where(.product-grid--layout-list) .product-grid__item :global(article:where(.shop-card:not(:has(img)))) {
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
	}
	:where(.product-grid--layout-list[data-picture='none']) .product-grid__item :global(div:where(.shop-card__frame)),
	:where(.product-grid--layout-list) .product-grid__item :global(div:where(.shop-card__frame:not(:has(img)))) {
		flex-basis: auto;
	}
	:where(.product-grid--layout-list) .product-grid__item :global(button:where(.shop-card__add)) {
		padding-inline: var(--so-space-sm);
	}
	.product-grid__filters {
		width: 100%;
	}
	.product-grid__filters:where(:not(:has(:global(*)))) {
		display: none;
	}
	:where(.product-grid--layout-list .product-grid__filters) ~ .product-grid__grid {
		border-block-start: none;
	}
	.product-grid__more {
		justify-self: center;
		min-height: max(44px, 2.75rem);
	}
	.product-grid__status {
		justify-self: center;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
	}
	.product-grid__status:where(:empty) {
		position: absolute;
	}
	/* A lone missing photograph in a row of covers gets a text panel of the same height. */
	@media (min-width: 34rem) {
		:where(.product-grid:not(.product-grid--layout-list) .product-grid__grid:has(:global(img))) .product-grid__item:where(:not(:has(:global(img)))) :global(article) {
			height: 100%;
			align-content: center;
			justify-content: center;
			padding: var(--so-space-lg);
			border-block: 1px solid var(--sx-rule);
			background: color-mix(in srgb, currentColor 4%, transparent);
		}
		:where(.product-grid:not(.product-grid--layout-list) .product-grid__grid:has(:global(img))) .product-grid__item:where(:not(:has(:global(img)))) :global(div:where(.shop-card__body)) {
			flex-grow: 0;
		}
	}
</style>
