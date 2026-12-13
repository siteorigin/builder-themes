<script>
	/**
	 * One linked picture and caption per product. The runtime keeps filters and
	 * sorting in the address, and Quick add is a separate button above the link.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Studio shop',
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
		storeNotice = [],
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		phoneColumns = 'pair',
		variant_fit = 'cover',
		pictureShape = 'upright',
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
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const cardLevel = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
</script>

{#if grid.status !== 'idle' || has(storeNotice)}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--phone-${phoneColumns}`, `product-grid--fit-${variant_fit}`, `product-grid--shape-${pictureShape}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', so_o?.container]}>
			{#if grid.status !== 'idle'}
				{#if has(heading) || has(lead)}
					<div class="product-grid__intro">
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
				<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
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
			{:else}
				<SoRichText data-so-text={so_text?.('storeNotice')} value={storeNotice} class={['product-grid__notice', so_o?.notice]} />
			{/if}
		</div>
	</section>
{/if}

<style>
	.product-grid {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--product-grid-rule: var(--so-color-border);
		--product-grid-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-grid:where(.product-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-grid:where(.product-grid--tone-inverse) {
		--product-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-grid__inner {
		container: catalogue / inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.product-grid__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.product-grid__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.product-grid__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--product-grid-muted);
	}
	@container catalogue (min-width: 40rem) {
		.product-grid__intro:where(:has(.product-grid__heading)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.product-grid__heading {
			grid-column: 1 / 8;
		}
		:where(.product-grid__intro:has(.product-grid__heading)) .product-grid__lead {
			grid-column: 8 / -1;
			grid-row: 1;
			align-self: end;
		}
	}

	/* The runtime's card, drawn without chrome: the picture on a fixed ratio, then the name and the price as its caption.
	   The runtime's own rules weigh a class and its scoping class, so each one changed here is written one step heavier. */
	:where(.product-grid) :global(.shop-card) {
		gap: var(--so-space-sm);
	}
	/* design-lint-allow selector-weight: the runtime card's rules weigh a class and the scoping class; these name the section too, so they win */
	.product-grid :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* design-lint-allow selector-weight: as above: a square label, not the runtime's pill */
	.product-grid :global(.shop-card__badge) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* design-lint-allow selector-weight: as above: the name in body type, the weight of a caption */
	.product-grid :global(.shop-card__title) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* design-lint-allow selector-weight: as above: the vendor and the add status in small muted type */
	.product-grid :global(.shop-card__vendor),
	.product-grid :global(.shop-card__status) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	:where(.product-grid) :global(.shop-card__body) {
		gap: 0;
	}
	:where(.product-grid) :global(.shop-price) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	/* design-lint-allow selector-weight: the runtime sets a heavier weight on the current price */
	.product-grid :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	:where(.product-grid) :global(.shop-card__add) {
		position: relative;
		margin-block-start: var(--so-space-sm);
	}
	/* The name's link stretches over the whole card, so the picture and the caption are one target; Quick add stays above it. */
	:where(.product-grid) :global(.shop-card) {
		position: relative;
	}
	:where(.product-grid) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Two across only when both pictures and their labels have enough room.
	   The count follows the space available inside a column or a full section. */
	@container catalogue (min-width: 20rem) {
		:where(.product-grid--phone-pair) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container catalogue (min-width: 40rem) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container catalogue (min-width: 56rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.product-grid__grid > li {
		min-width: 0;
	}
	.product-grid__grid > li:where(:only-child) {
		grid-column: 1 / -1;
		width: min(100%, 24rem);
	}
	:where(.product-grid--layout-rows) .product-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		border-block-end: 1px solid var(--product-grid-rule);
	}
	:where(.product-grid--layout-rows) .product-grid__grid > li {
		width: 100%;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--product-grid-rule);
	}
	/* Show more: at the start edge under the grid, a quiet secondary button, with its status under it. */
	.product-grid__more {
		align-self: start;
		max-width: 100%;
		min-height: 44px;
	}
	.product-grid__status {
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--product-grid-muted);
	}
	.product-grid__status:where(:empty) {
		display: none;
	}
	/* design-lint-allow selector-weight: the runtime image sets its own ratio on a scoped class */
	.product-grid--shape-square :global(.shop-card__image) {
		aspect-ratio: 1;
	}
	/* design-lint-allow selector-weight: the runtime image sets its own ratio on a scoped class */
	.product-grid--shape-landscape :global(.shop-card__image) {
		aspect-ratio: 4 / 3;
	}
	/* design-lint-allow selector-weight: the runtime image sets cover on a scoped class */
	.product-grid--fit-contain :global(.shop-card__image) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* Prices already use the caption ink. Avoid applying the runtime's fade twice. */
	/* design-lint-allow selector-weight: the runtime puts colour on the old price's scoped class */
	.product-grid :global(.shop-price__was) {
		color: inherit;
	}
	:where(.product-grid) :global(.shop-price),
	:where(.product-grid) :global(.shop-card__add) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.product-grid) :global(.shop-card__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* No product picture leaves a rule and the caption, with any badge still in flow. */
	:where(.product-grid) :global(.shop-card:where(:not(:has(img)))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--product-grid-rule);
	}
	:where(.product-grid) :global(.shop-card__frame:where(:not(:has(img, span)))) {
		display: none;
	}
	:where(.product-grid) :global(.shop-card__frame:where(:not(:has(img)))) {
		grid-column: 1 / -1;
	}
	/* design-lint-allow selector-weight: the runtime draws a blank picture and a positioned label */
	.product-grid :global(div.shop-card__image) {
		display: none;
	}
	/* design-lint-allow selector-weight: release the runtime's positioned badge when the picture is absent */
	.product-grid :global(.shop-card__badge:where(div + span)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: inherit;
		background: transparent;
	}
	/* design-lint-allow selector-weight: switch the runtime's flex card to a ruled row */
	.product-grid--layout-rows :global(.shop-card) {
		display: grid;
		grid-template-columns: min(30%, 10rem) minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: end;
	}
	:where(.product-grid--layout-rows) :global(.shop-card__body:where(:only-child)),
	:where(.product-grid--layout-rows) :global(:where(.shop-card:not(:has(img))) .shop-card__body) {
		grid-column: 1 / -1;
	}
	:where(.product-grid--layout-rows) :global(.shop-card:where(:not(:has(img)))) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	@container catalogue (min-width: 40rem) {
		/* design-lint-allow selector-weight: the runtime's title sets a size on its scoped class */
		.product-grid--layout-rows :global(.shop-card__title) {
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			letter-spacing: var(--so-text-h3-tracking);
		}
	}
	/* In a row the image may be smaller than a translated badge. Put the
	   label below the thumbnail and let it use more than one line. */
	/* design-lint-allow selector-weight: move the runtime's positioned label into the row */
	.product-grid--layout-rows :global(.shop-card__badge) {
		position: static;
		display: block;
		max-width: 100%;
		padding: 0;
		margin-block-start: var(--so-space-2xs);
		color: inherit;
		background: transparent;
	}
	:where(.product-grid) :global(.product-grid__notice) {
		max-width: var(--so-container-reading);
	}
</style>
