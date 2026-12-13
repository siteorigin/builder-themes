<script>
	/**
	 * Product grid, Cruet's shelf: the heading hangs from the masthead's double rule over a grid of cards, each one
	 * picture on a thin paper mat with the name in the menu-item face and the price straight after it, in tabular
	 * numerals; a ruled secondary button shows more. The runtime reads the store and keeps a visitor's sort, filters and
	 * place in the page's address; the Filters slot, shown only while the grid shows a collection, holds the Collection
	 * filters block. While the store is read, or when nothing is found or it cannot be reached, it says so, with a button
	 * to try again. Its options (tone, and columns or ruled rows) are modifier classes.
	 */
	import { tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'From the counter',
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
		unavailableMessage = '',
		pictureShape = 'landscape',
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
	let shelf;
	// The section's anchor names its view in the page's address, so two grids of one collection keep their own.
	const grid = productGrid(() => ({ source, collection, products, pageSize, sort, address: so_id }));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && grid.status !== 'idle');

	// Move a keyboard reader to the first new item, unless they have moved on during the request.
	async function more(event) {
		if (grid.more === 'loading' || grid.status !== 'ready') return;
		const button = event.currentTarget;
		const start = grid.products.length;
		const focused = button.matches(':focus');
		await grid.showMore();
		await tick();
		if (focused && (button.matches(':focus') || (!button.isConnected && document.activeElement === document.body))) {
			shelf?.children[start]?.querySelector('a')?.focus();
		}
	}
</script>

{#if available || has(unavailableMessage)}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, `product-grid--shape-${pictureShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', so_o?.container]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['product-grid__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if available}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
				<ShopNote
					status={grid.status}
					empty={!grid.products.length}
					sampled={grid.unreached}
					retry={grid.retry}
					loadingMessage={has(loadingMessage) ? loadingMessage : ''}
					emptyMessage={has(emptyMessage) ? emptyMessage : ''}
					errorMessage={has(errorMessage) ? errorMessage : ''}
					retryLabel={has(retryLabel) ? retryLabel : ''}
				/>
				{#if grid.products.length}
					<ul bind:this={shelf} class={['product-grid__grid', so_o?.grid]} aria-busy={grid.status === 'loading' || grid.more === 'loading'}>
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
					<button
						type="button"
						class={['so-btn', 'so-btn--secondary', 'product-grid__more', so_o?.more]}
						aria-disabled={grid.more === 'loading' || grid.status !== 'ready'}
						onclick={more}
					>
						{#if grid.more === 'error'}{has(retryLabel) ? retryLabel : text().browseRetry}
						{:else}{has(moreLabel) ? moreLabel : text().browseMore}{/if}
					</button>
					<p class="product-grid__status" role="status">
						{#if grid.more === 'loading'}{has(loadingMessage) ? loadingMessage : text().browseLoading}
						{:else if grid.more === 'error'}{has(errorMessage) ? errorMessage : text().browseFailed}{/if}
					</p>
				{/if}
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['product-grid__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.product-grid) {
		--product-grid-ink: var(--so-color-text);
		--product-grid-quiet: var(--so-color-muted);
		--product-grid-edge: var(--so-color-border);
		--product-grid-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--product-grid-ground: var(--so-color-surface);
	}
	:where(.product-grid--tone-inverse) {
		--product-grid-ink: var(--so-color-on-inverse);
		--product-grid-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-grid-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--product-grid-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.product-grid {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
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
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	/* The section head hangs from the masthead's double rule: eyebrow, heading and a line of lead. */
	.product-grid__eyebrow {
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--product-grid-ink);
		color: var(--product-grid-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.product-grid__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--product-grid-ink);
	}
	.product-grid__lead {
		margin: 0;
		max-inline-size: 36em;
		color: var(--product-grid-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	/* Columns follow the space they have, including when the shelf has been narrowed in the editor. */
	.product-grid__inner {
		min-inline-size: 0;
		container-type: inline-size;
	}
	.product-grid__grid {
		display: grid;
		grid-template-columns: repeat(var(--shelf-columns, 1), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.product-grid__grid) > li {
		min-inline-size: 0;
	}
	@container (min-width: 30rem) {
		.product-grid__grid {
			--shelf-columns: 2;
		}
	}
	@container (min-width: 49rem) {
		.product-grid__grid {
			--shelf-columns: 3;
		}
		:where(.product-grid--layout-two-columns) .product-grid__grid {
			--shelf-columns: 2;
		}
	}
	@container (min-width: 64rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid:where(:has(> :nth-child(4))) {
			--shelf-columns: 4;
		}
	}
	/* A pair shares the row. A single print sits beside its title if there is room. */
	.product-grid__grid:where(:has(> :only-child)) {
		--shelf-columns: 1;
		inline-size: 100%;
		max-inline-size: 34rem;
	}
	@container (min-width: 30rem) {
		.product-grid__grid:where(:has(> :nth-child(2):last-child)) {
			--shelf-columns: 2;
		}
	}
	/* A card links from its picture as well as its name. The order button stays a separate target.
	   The runtime scopes its classes, so the section's class puts these rules ahead of those defaults. */
	/* design-lint-allow-component selector-weight: restyle the runtime shop card and keep placement styles ahead */
	.product-grid :global(.shop-card) {
		position: relative;
		isolation: isolate;
		block-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-grid :global(.shop-card__image) {
		aspect-ratio: var(--shelf-shape, 4 / 3);
		padding: var(--so-space-mat, var(--so-space-xs));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-grid-edge);
		border-radius: var(--so-radius-sm);
		background: var(--product-grid-ground);
	}
	/* A missing print in a pictured set still lines up with the others. */
	.product-grid :global(div.shop-card__image) {
		display: grid;
		place-items: center;
	}
	.product-grid :global(div.shop-card__image)::before {
		content: '';
		inline-size: 0.8em;
		aspect-ratio: 1;
		rotate: 45deg;
		background: var(--so-surface-ink, var(--so-color-brand));
	}
	.product-grid :global(.shop-card__badge) {
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
		max-inline-size: calc(100% - 2 * var(--so-space-sm));
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-grid :global(.shop-card__vendor),
	.product-grid :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-grid :global(.shop-card__vendor),
	.product-grid :global(.shop-price__was) {
		color: var(--product-grid-quiet);
	}
	.product-grid :global(.shop-card__body) {
		flex: 1;
	}
	.product-grid :global(.shop-card__title),
	.product-grid :global(.shop-card__link),
	.product-grid :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.product-grid :global(.shop-card__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	.product-grid :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-grid :global(.shop-card__link:focus-visible)::after {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.product-grid :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		margin-block-start: auto;
	}
	.product-grid :global(.shop-price) {
		padding-block-end: var(--so-space-xs);
	}
	.product-grid {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	.product-grid__more {
		align-self: center;
		margin-block-start: var(--so-space-md);
	}
	.product-grid__more:where([aria-disabled='true']) {
		cursor: progress;
	}
	@media (scripting: none), print {
		.product-grid__more {
			display: none;
		}
	}
	.product-grid__status {
		margin: 0;
		align-self: center;
		color: var(--product-grid-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-grid__status:where(:empty) {
		display: none;
	}
	.product-grid__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}

	.product-grid--shape-square { --shelf-shape: 1; }
	.product-grid--shape-portrait { --shelf-shape: 4 / 5; }
	.product-grid--shape-wide { --shelf-shape: 16 / 9; }

	/* A short price list with a print at the start of each row. */
	:where(.product-grid--layout-rows) .product-grid__grid {
		--shelf-columns: 1;
		max-inline-size: var(--so-container-menu, var(--so-container-content));
		gap: 0;
	}
	:where(.product-grid--layout-rows .product-grid__grid) > li {
		padding-block: var(--so-space-md);
		border-block-end: 1px dotted var(--product-grid-rule);
	}
	/* In a text-only list the badge still names sold-out items. */
	.product-grid--shape-none :global(.shop-card__image),
	.product-grid:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__image),
	.product-grid--shape-none :global(.shop-card__frame:not(:has(.shop-card__badge))),
	.product-grid:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.product-grid--shape-none :global(.shop-card__badge),
	.product-grid:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__badge) {
		position: static;
		display: inline-block;
		max-inline-size: 100%;
	}
	@container (min-width: 22rem) {
		.product-grid--layout-rows:where(:not(.product-grid--shape-none):has(:global(img.shop-card__image))) :global(.shop-card) {
			display: grid;
			grid-template-columns: min(30%, 12rem) minmax(0, 1fr);
			gap: var(--so-space-lg);
			align-items: center;
		}
	}
	/* Set name and price on one line with the dotted leader used on the menu. */
	@container (min-width: 38rem) {
		.product-grid--layout-rows :global(.shop-card__body) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(42%);
			align-items: baseline;
			justify-items: start;
			column-gap: var(--so-space-sm);
		}
		.product-grid--layout-rows :global(.shop-card__vendor),
		.product-grid--layout-rows :global(.shop-card__add),
		.product-grid--layout-rows :global(.shop-card__status) {
			grid-column: 1 / -1;
		}
		.product-grid--layout-rows :global(.shop-card__title) {
			display: flex;
			align-items: baseline;
			gap: var(--so-space-sm);
			inline-size: 100%;
		}
		.product-grid--layout-rows :global(.shop-card__title)::after {
			content: '';
			flex: 1;
			border-block-end: 1px dotted var(--product-grid-rule);
		}
		.product-grid--layout-rows :global(.shop-price) {
			justify-content: flex-end;
			text-align: end;
		}
	}
	@container (min-width: 42rem) {
		:where(.product-grid:not(.product-grid--layout-rows, .product-grid--shape-none)) .product-grid__grid:where(:has(> :only-child):has(:global(img.shop-card__image))) {
			max-inline-size: var(--so-container-menu, var(--so-container-content));
		}
		:where(.product-grid:not(.product-grid--layout-rows, .product-grid--shape-none)) .product-grid__grid:where(:has(> :only-child):has(:global(img.shop-card__image))) :global(.shop-card) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.product-grid:not(.product-grid--layout-rows, .product-grid--shape-none)) .product-grid__grid:where(:has(> :only-child)) :global(.shop-card__title) {
			font-size: var(--so-text-h3-size);
		}
	}
</style>
