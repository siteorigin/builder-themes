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
		imageShape = 'portrait',
		imageFit = 'cover',
		filterPosition = 'side',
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
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
</script>

{#if so_editing || grid.status !== 'idle'}
	<section
		class={[
			'product-grid',
			'so-section',
			`product-grid--tone-${variant_tone}`,
			`product-grid--layout-${variant_layout}`,
			`product-grid--shape-${imageShape}`,
			`product-grid--fit-${imageFit}`,
			`product-grid--filters-${filterPosition}`,
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', so_o?.container]}>
			{#if has(heading) || has(lead)}
				<div class={['product-grid__intro', so_o?.intro]}>
					{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['product-grid__body', slot_filters && grid.canSort && 'product-grid__body--filtered']}>
				{#if slot_filters && grid.canSort}<div class={['product-grid__filters', so_o?.filters]}>{@render slot_filters()}</div>{/if}
				<div class="product-grid__main">
					<ShopNote
						status={grid.status} empty={!grid.products.length}
						sampled={grid.unreached}
						retry={grid.retry}
						loadingMessage={loadingMessage?.trim()}
						emptyMessage={emptyMessage?.trim()}
						errorMessage={errorMessage?.trim()}
						retryLabel={retryLabel?.trim()}
					/>
					{#if grid.products.length}
						<ul class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
							{#each grid.products as product (product.id)}
								<li>
									<ShopCard
										{product} heading={cardLevel}
										sample={grid.sampled} {showVendor} {showBadge}
										quickAddOn={quickAdd} quickAddLabel={quickAddLabel?.trim()}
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
						<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>{has(moreLabel) ? moreLabel : text().browseMore}</button>
						<p class="product-grid__status" role="status">{grid.more === 'loading' ? loadingMessage?.trim() || text().browseLoading : grid.more === 'error' ? errorMessage?.trim() || text().browseFailed : ''}</p>
					{/if}
				</div>
			</div>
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
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid__inner {
		container: shop / inline-size;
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
		opacity: 0.78;
	}

	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.product-grid__grid:where(:has(> :only-child)) {
		max-width: 26rem;
	}
	@container shelf (min-width: 20rem) {
		.product-grid__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container shelf (min-width: 42rem) {
		:where(.product-grid:not(.product-grid--layout-two-columns)) .product-grid__grid:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}

	@container shelf (min-width: 56rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid:where(:has(> :nth-child(4))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.product-grid--layout-list) .product-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: none;
	}
	.product-grid__main {
		container: shelf / inline-size;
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
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.product-grid__filters {
		max-width: 100%;
	}
	.product-grid__status:where(:empty),
	.product-grid__filters:where(:not(:has(:global(.shop-filters > *)))) {
		display: none;
	}
	@container shop (min-width: 58rem) {
		:where(.product-grid--filters-side) .product-grid__body:where(.product-grid__body--filtered) {
			display: flex;
		}
		.product-grid__main:where(.product-grid__body--filtered *) {
			flex: 1 1 0;
		}
		:where(.product-grid--filters-side) .product-grid__filters {
			flex: none;
			width: 15rem;
			min-width: 0;
		}
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.product-grid) {
		:scope:where(.product-grid--shape-square) :global(:where(.shop-card__image)) {
			aspect-ratio: 1;
		}
		:scope:where(.product-grid--shape-landscape) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 3;
		}
		:scope:where(.product-grid--shape-portrait) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 5;
		}
		:scope:where(.product-grid--shape-wide) :global(:where(.shop-card__image)) {
			aspect-ratio: 16 / 9;
		}
		:scope:where(.product-grid--shape-original) :global(:where(.shop-card__image)) {
			aspect-ratio: auto;
		}
		:scope:where(.product-grid--fit-contain) :global(:where(.shop-card__image)) {
			object-fit: contain;
		}

		:scope :global(:where(.shop-card)) {
			position: relative;
			isolation: isolate;
			height: 100%;
			overflow-wrap: anywhere;
		}
		:scope :global(:where(.shop-card__body)) {
			flex-grow: 1;
		}
		:scope :global(:where(.shop-card__title, .shop-price, .shop-card__vendor, .shop-card__add)) {
			max-width: 100%;
		}
		:scope :global(:where(.shop-card__badge)) {
			max-width: calc(100% - 2 * var(--so-space-xs));
		}
		/* Keep the sale or sold-out label even without a picture. */
		:scope :global(:where(.shop-card__frame:not(:has(img, .shop-card__badge)), div.shop-card__image)) {
			display: none;
		}
		:scope :global(:where(.shop-card__frame:not(:has(img)) .shop-card__badge)) {
			position: static;
			display: inline-block;
		}
		:scope :global(:where(.shop-card__link)) {
			display: block;
			align-content: center;
		}
		/* One keyboard stop for the title and its picture. The optional
		   purchase action has a separate target above this one. */
		:scope :global(:where(.shop-card__link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
		:scope :global(:where(.shop-card__add)) {
			position: relative;
			z-index: 2;
			white-space: normal;
		}
		@media (max-width: 767.98px) {
			:scope :global(:where(.shop-card__link)) {
				min-height: 44px;
			}
		}
		@media (hover: hover) {
			/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a name leaves out (REVIEW.md D12) */
			:scope :global(.shop-card__link:hover) {
				color: var(--so-color-brand);
				text-decoration: none;
			}
			/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
			:scope:where(.product-grid--tone-inverse) :global(.shop-card__link:hover) {
				color: var(--so-color-accent);
			}
		}
		:scope :global(:where(.shop-card__add)) {
			margin-block-start: auto;
		}
		:scope :global(:where(.shop-card__body:has(.shop-card__add) .shop-price)) {
			padding-block-end: var(--so-space-xs);
		}
		/* A text card keeps its place among the photographs. */
		:scope:where(:not(.product-grid--layout-list)) :global(:where(.shop-card:not(:has(img)))) {
			padding: min(8%, var(--so-space-xl));
			background: color-mix(in srgb, currentColor 5%, transparent);
			border-radius: var(--so-radius-frame, var(--so-radius-lg));
			justify-content: center;
		}
		:scope:where(:not(.product-grid--layout-list)) :global(:where(.shop-card:not(:has(img)) .shop-card__body)) {
			flex-grow: 0;
		}
		:scope:where(:not(.product-grid--layout-list)) :global(:where(.shop-card:not(:has(img)) .shop-card__title)) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			letter-spacing: var(--so-text-h3-tracking);
		}

		:scope:where(.product-grid--layout-list) :global(:where(.shop-card)) {
			border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
			padding-block-start: var(--so-space-lg);
		}
		:scope:where(.product-grid--layout-list) :global(:where(.shop-card__image)) {
			max-width: 13rem;
		}
		@container shelf (min-width: 23rem) {
			:scope:where(.product-grid--layout-list) :global(:where(.shop-card:has(img))) {
				display: grid;
				grid-template-columns: min(32%, 13rem) minmax(0, 1fr);
				gap: var(--so-space-lg);
				align-items: center;
			}
			:scope:where(.product-grid--layout-list) :global(:where(.shop-card__title)) {
				font-family: var(--so-text-h3-family);
				font-size: var(--so-text-h3-size);
				line-height: var(--so-text-h3-line-height);
				letter-spacing: var(--so-text-h3-tracking);
			}
		}
	}
</style>
