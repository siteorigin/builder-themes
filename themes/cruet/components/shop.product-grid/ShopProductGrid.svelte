<script>
	/**
	 * Product grid, Cruet's shelf: the heading hangs from the masthead's double rule over a grid of cards, each one 4:3
	 * picture on a thin paper mat with the name in the menu-item face and the price straight after it, in tabular
	 * numerals; a ruled secondary button shows more. The runtime reads the store and keeps a visitor's sort, filters and
	 * place in the page's address; the Filters slot, shown only while the grid shows a collection, holds the Collection
	 * filters block. While the store is read, or when nothing is found or it cannot be reached, it says so, with a button
	 * to try again. Its options (tone, and two, three or four columns) are modifier classes.
	 */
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
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && grid.status !== 'idle');
</script>

{#if available || has(unavailableMessage)}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, so_o?.root, className]}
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
						{has(moreLabel) ? moreLabel : text().browseMore}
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
		--product-grid-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.product-grid--tone-muted) {
		--product-grid-ground: var(--so-color-surface);
	}
	:where(.product-grid--tone-inverse) {
		--product-grid-ink: var(--so-color-on-inverse);
		--product-grid-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-grid-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--product-grid-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--product-grid-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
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
	:where(.product-grid__eyebrow) + .product-grid__heading {
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.product-grid__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--product-grid-ink);
	}
	.product-grid__lead {
		margin: 0;
		max-inline-size: 60ch;
		color: var(--product-grid-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	/* The grid: one column on a phone, two from a small tablet, then the layout's own count. */
	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 520px) {
		.product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 900px) {
		:where(.product-grid--layout-default) .product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* The cards: one 4:3 picture on a thin paper mat, the badge a ruled rectangle, the name in the menu-item face. The
	   runtime card's rules weigh two classes, so these repeat the class to match them, inside the section's own :where(). */
	/* design-lint-allow selector-weight: the runtime card's rules weigh two classes, so these repeat the class to match */
	:where(.product-grid) :global(.shop-card__image.shop-card__image) {
		aspect-ratio: 4 / 3;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-grid-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--product-grid-ground);
	}
	/* design-lint-allow selector-weight: matches the runtime card's weight */
	:where(.product-grid) :global(.shop-card__badge.shop-card__badge) {
		inset-block-start: calc(var(--so-space-2xs) + var(--so-space-xs));
		inset-inline-start: calc(var(--so-space-2xs) + var(--so-space-xs));
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--so-color-text);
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
	/* design-lint-allow selector-weight: matches the runtime card's weight */
	:where(.product-grid) :global(.shop-card__vendor.shop-card__vendor) {
		color: var(--product-grid-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The runtime card reads these for its title, so the name is a menu line and the price follows it directly. */
	.product-grid {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, 600);
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, normal);
	}
	.product-grid__more {
		align-self: center;
		margin-block-start: var(--so-space-md);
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
</style>
