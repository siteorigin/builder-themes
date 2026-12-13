<script>
	/**
	 * A ruled catalogue of books with stock below each picture and optional quick add.
	 * A collection can take filters and sorting. The store runtime keeps them in the page address.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Books and back issues',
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
		imageShape = 'book',
		mobileColumns = 'two',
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
</script>

{#if shopOn || has(emptyMessage)}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, mobileColumns === 'one' && 'product-grid--single', `product-grid--shape-${imageShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
			<ShopNote status={shopOn ? grid.status : 'none'} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if grid.products.length}
				<ul role="list" class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
					{#each grid.products as product (product.id)}
						<li>
							<ShopCard
								{product}
								heading={cardLevel}
								sample={grid.sampled}
								{showVendor}
								{showBadge}
								quickAddOn={quickAdd}
								{quickAddLabel}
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
					{moreLabel || text().browseMore}
				</button>
				<p class="product-grid__status" role="status">
					{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}
				</p>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.product-grid) {
		--product-grid-muted: var(--so-color-muted);
	}
	.product-grid {
		container-type: inline-size;
		overflow-wrap: anywhere;
		--product-grid-ratio: 2 / 3;
		--product-grid-fit: contain;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.product-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-inverse) {
		--product-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid:where(.product-grid--shape-portrait, .product-grid--shape-square, .product-grid--shape-landscape) {
		--product-grid-fit: cover;
	}
	.product-grid:where(.product-grid--shape-portrait) {
		--product-grid-ratio: 4 / 5;
	}
	.product-grid:where(.product-grid--shape-square) {
		--product-grid-ratio: 1;
	}
	.product-grid:where(.product-grid--shape-landscape) {
		--product-grid-ratio: 3 / 2;
	}
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The heading hangs from a hairline. */
	.product-grid__heading {
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-border-default);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.product-grid__lead {
		max-width: var(--so-container-reading);
		color: var(--product-grid-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.product-grid__more {
		align-self: start;
	}
	.product-grid__status {
		color: var(--product-grid-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The runtime's card is drawn by a component of the site runtime, so it is reached through :global. */
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */

	/* An unillustrated volume gets a numbered plate. Only the title is read aloud. */
	.product-grid__grid {
		counter-reset: volume;
	}
	.product-grid__grid > li {
		counter-increment: volume;
	}
	.product-grid :global(div.shop-card__image) {
		display: grid;
		place-items: center;
		color: var(--so-color-text);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
	}
	.product-grid :global(div.shop-card__image)::before {
		content: counter(volume, decimal-leading-zero) / "";
		border-block: var(--so-border-strong);
	}
	.product-grid :global(.shop-card) {
		block-size: 100%;
	}
	.product-grid :global(.shop-card__body) {
		flex: 1;
	}
	.product-grid :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
	}
	@container (min-width: 46rem) {
		.product-grid :global(.shop-card__title) {
			font-size: var(--so-text-h3-size);
		}
	}
	.product-grid :global(.shop-price) {
		padding-block-end: var(--so-space-xs);
	}
	.product-grid :global(.shop-card__add) {
		margin-block-start: auto;
	}

	.product-grid:where(.product-grid--layout-catalogue:not(.product-grid--shape-text)) :global(.shop-card) {
		display: grid;
		grid-template-columns: minmax(0, min(27%, 7rem)) minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-sm);
	}
	.product-grid:where(.product-grid--layout-catalogue) :global(.shop-card__add) {
		margin-block-start: var(--so-space-xs);
	}
	.product-grid:where(.product-grid--layout-catalogue) :global(div.shop-card__image)::before {
		font-size: var(--so-text-h3-size);
	}

	.product-grid :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.product-grid :global(.shop-card__frame) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	/* Sale or stock sits on the rule below the jacket, clear of its lettering. */
	.product-grid:where(.product-grid--layout-catalogue) :global(.shop-card__frame:has(.shop-card__badge))::before {
		content: "";
		grid-area: 2 / 1;
		align-self: center;
		border-block-start: var(--so-border-default);
	}
	.product-grid :global(.shop-card__image) {
		grid-area: 1 / 1;
		aspect-ratio: var(--product-grid-ratio);
		block-size: auto;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		object-fit: var(--product-grid-fit);
		background: var(--so-color-surface-alt);
	}
	.product-grid :global(.shop-card__badge) {
		grid-area: 2 / 1;
		position: static;
		justify-self: start;
		max-inline-size: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid:where(.product-grid--shape-text) :global(.shop-card__image),
	.product-grid:where(.product-grid--shape-text) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.product-grid:where(.product-grid--shape-text) :global(.shop-card__frame) {
		gap: 0;
	}
	.product-grid :global(.shop-card__vendor) {
		color: var(--product-grid-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid :global(.shop-card__status) {
		color: var(--product-grid-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.product-grid :global(.shop-card__link) {
		display: block;
		min-block-size: 2.75rem;
		padding-block: var(--so-space-xs);
		margin-block: calc(-1 * var(--so-space-xs));
	}
	.product-grid :global(.shop-card__link)::after {
		content: "";
		position: absolute;
		inset: 0;
	}
	.product-grid :global(.shop-card:has(.shop-card__link:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.product-grid :global(.shop-card__link:focus-visible) {
		outline: none;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.product-grid :global(.shop-card__add) {
		position: relative;
		max-inline-size: 100%;
		white-space: normal;
	}
	.product-grid :global(.shop-price) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.product-grid :global(.shop-price__was) {
		color: var(--product-grid-muted);
	}

	/* Two paperbacks when they fit, or one wider plate at the editor's choice. */
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(var(--product-grid-columns, 1), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.product-grid__grid > li {
		min-inline-size: 0;
	}
	.product-grid__grid > :where(li:only-child) {
		max-inline-size: 24rem;
	}
	@container (min-width: 21rem) {
		:where(.product-grid:not(.product-grid--single)) .product-grid__grid {
			--product-grid-columns: 2;
		}
	}
	@container (min-width: 36rem) {
		.product-grid__grid {
			--product-grid-columns: 2;
		}
	}
	@container (min-width: 46rem) {
		:where(.product-grid--layout-default, .product-grid--layout-four-columns) .product-grid__grid {
			--product-grid-columns: 3;
		}
	}

	@container (min-width: 62rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			--product-grid-columns: 4;
		}
	}
	:where(.product-grid--layout-catalogue) .product-grid__grid {
		--product-grid-columns: 1;
		gap: var(--so-space-sm);
		max-inline-size: var(--so-container-reading);
	}
	:where(.product-grid--layout-catalogue) .product-grid__grid > li {
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-sm);
		max-inline-size: none;
	}

	.product-grid__status:where(:empty) {
		display: none;
	}

	/* Match the caption line across the shelf whenever at least one book carries a badge. */
	:where(.product-grid:not(.product-grid--layout-catalogue)) .product-grid__grid:where(:has(:global(.shop-card__badge))) :global(.shop-card__frame)::after {
		content: "";
		grid-area: 2 / 1;
		min-block-size: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height) + 2 * var(--so-space-2xs) + 2px);
	}
	:where(.product-grid:not(.product-grid--layout-catalogue)) .product-grid__grid:where(:has(:global(.shop-card__badge))) :global(.shop-card__frame)::before {
		content: "";
		grid-area: 2 / 1;
		align-self: center;
		border-block-start: var(--so-border-default);
	}
</style>
