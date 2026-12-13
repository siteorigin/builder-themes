<script>
	/**
	 * A collection keeps its filters, sort order and current page in the address. Hand-picked
	 * products keep the order set in the editor. Both use the same grid of ruled cards.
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
		pictureShape = 'landscape',
		pictureFit = 'cover',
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
	/** The Filters slot shows only while the grid shows a collection: then it hangs beside the products as a rail. */
	const filtered = $derived(!!slot_filters && grid.canSort);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
</script>

<section
	class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
	data-shape={pictureShape}
	data-fit={pictureFit}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['product-grid__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['product-grid__body', filtered && 'product-grid__body--filtered']}>
			{#if filtered}<div class={['product-grid__filters', so_o?.filterRail]}>{@render slot_filters?.()}</div>{/if}
			<div class={['product-grid__main', so_o?.main]}>
				<ShopNote
					status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry}
					loadingMessage={loadingMessage?.trim()} emptyMessage={emptyMessage?.trim()}
					errorMessage={errorMessage?.trim()} retryLabel={retryLabel?.trim()}
				/>
				{#if grid.products.length}
					<ul class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading'}>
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
					<button type="button" class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]} disabled={grid.more === 'loading' || grid.status !== 'ready'} onclick={grid.showMore}>
						{moreLabel?.trim() || text().browseMore}
					</button>
					<p class={['product-grid__status', !grid.more && 'so-visually-hidden']} role="status">
						{grid.more === 'loading' ? loadingMessage?.trim() || text().browseLoading : grid.more === 'error' ? errorMessage?.trim() || text().browseFailed : ''}
					</p>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	:where(.product-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-grid {
		--shop-ratio: 4 / 3;
		--shop-fit: cover;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.product-grid)[data-shape='square'] { --shop-ratio: 1; }
	:where(.product-grid)[data-shape='portrait'] { --shop-ratio: 4 / 5; }
	:where(.product-grid)[data-fit='contain'] { --shop-fit: contain; }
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
		max-width: var(--so-container-reading);
	}
	.product-grid__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.product-grid__lead {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.product-grid--tone-inverse) .product-grid__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	/* Leave the full width to products if the filters block has no controls to show. */
	.product-grid__body {
		display: grid;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-grid__filters {
		padding-block-end: var(--so-space-lg);
		border-block-end: var(--so-border-default);
	}
	.product-grid__filters:where(:not(:has(:global(select), :global(button), :global(input)))) {
		display: none;
	}
	@media (min-width: 1024px) {
		.product-grid__body:where(.product-grid__body--filtered) {
			display: flex;
			gap: var(--so-space-xl);
			align-items: start;
		}
		.product-grid__filters {
			flex: none;
			width: 15rem;
			min-width: 0;
			max-width: 40%;
			padding-block-end: 0;
			border-block-end: 0;
		}
		:where(.product-grid__body--filtered) .product-grid__main { flex: 1 1 0; }
	}
	.product-grid__main {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Choose columns by the space left for the cards, including beside a filter rail. */
	@container (min-width: 30rem) {
		.product-grid__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 44rem) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 58rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	.product-grid__more {
		align-self: start;
	}
	.product-grid__status {
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	:where(.product-grid--tone-inverse) .product-grid__status {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	.product-grid__grid > li { min-width: 0; }
	/* The runtime's card, drawn as one ruled panel: a picture on one ratio, then a mono vendor line, title and price. */
	.product-grid__grid :global(.shop-card) {
		position: relative;
		isolation: isolate;
		gap: 0;
		height: 100%;
		overflow: clip;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-grid__grid :global(.shop-card__frame) {
		border-block-end: var(--so-border-default);
	}
	.product-grid__grid :global(.shop-card__image) {
		aspect-ratio: var(--shop-ratio);
		border-radius: 0;
		background: var(--so-color-surface-alt);
		object-fit: var(--shop-fit);
		object-position: center;
	}
	.product-grid__grid :global(.shop-card__badge) {
		inset-block-start: var(--so-space-xs);
		inset-inline-start: var(--so-space-xs);
		max-width: calc(100% - 2 * var(--so-space-xs));
		padding: 2px var(--so-space-xs);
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
	.product-grid__grid :global(.shop-card__body) {
		flex: 1;
		align-items: stretch;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.product-grid__grid :global(.shop-card__vendor) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid__grid :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The title names the whole target. Keep the separate cart action above the link. */
	.product-grid__grid :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-grid__grid :global(.shop-card__link:focus-visible) {
		outline: none;
	}
	.product-grid__grid :global(.shop-card:has(.shop-card__link:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.product-grid__grid :global(.shop-card__link:hover) {
			text-decoration-thickness: 1px;
		}
	}
	.product-grid__grid :global(.shop-price) {
		margin-block-start: auto;
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.product-grid__grid :global(.shop-price__now) {
		font-weight: inherit;
	}
	.product-grid__grid :global(.shop-price__was),
	.product-grid__grid :global(.shop-card__status) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.product-grid__grid :global(.shop-card__add:disabled) {
		cursor: default;
		border-style: dashed;
	}
	.product-grid__grid :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		justify-content: center;
		min-height: 2.75rem;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	@media (hover: hover) {
		.product-grid__grid :global(.shop-card) {
			transition: border-color 0.15s ease;
		}
		.product-grid__grid :global(.shop-card:hover) {
			border-color: color-mix(in srgb, currentColor 45%, transparent);
		}
	}
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-card) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-card__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-card__image) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-card__vendor),
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-price__was),
	:where(.product-grid--tone-inverse) .product-grid__grid :global(.shop-card__status) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
</style>
