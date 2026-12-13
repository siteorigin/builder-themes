<script>
	/**
	 * The products of a collection or a hand-picked list. The store keeps the sort, selected filters and place
	 * in a collection in the address. A manual list keeps the order the author chose.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productGrid, picture, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'From the shop',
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
		shape = 'portrait',
		fitPictures = false,
		variant_tone = 'default',
		variant_layout = 'default',
		slot_filters = undefined,
		so_text,
		so_editing,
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
	const pictured = $derived(grid.products.some((item) => picture(item.featuredImage)));
	const ratios = { portrait: '4 / 5', square: '1', landscape: '3 / 2' };
</script>

{#if shopOn || so_editing}
	<section
		class={['product-grid', 'so-section', `product-grid--tone-${variant_tone}`, `product-grid--layout-${variant_layout}`, !pictured && 'product-grid--text', fitPictures && 'product-grid--fit', so_o?.root, className]}
		style:--product-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-grid__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if slot_filters && grid.canSort}{@render slot_filters()}{/if}
			<ShopNote status={grid.status} empty={!grid.products.length} sampled={grid.unreached} retry={grid.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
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
								quickAddLabel={quickAddLabel?.trim()}
								cardClass={['product-grid__card', so_o?.card]}
								imageClass={['product-grid__image', so_o?.cardImage]}
								titleClass={['product-grid__title', so_o?.cardTitle]}
								vendorClass={['product-grid__vendor', so_o?.cardVendor]}
								priceClass={so_o?.cardPrice}
								badgeClass={['product-grid__badge', so_o?.cardBadge]}
								actionClass={['product-grid__action', so_o?.cardAction]}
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
					{grid.more === 'loading' ? loadingMessage || text().browseLoading : grid.more === 'error' ? errorMessage || text().browseFailed : ''}
				</p>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.product-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--product-grid-muted: var(--so-color-muted);
		--product-grid-rule: var(--so-color-border);
	}
	:where(.product-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--product-grid-muted: var(--so-color-muted);
		--product-grid-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.product-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--product-grid-muted: var(--so-color-on-inverse);
		--product-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.product-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.product-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.product-grid__heading {
		max-width: 22ch;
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

	/* Start with a single useful column when the available width or large type calls for one.
	   A short shelf uses only as many columns as there are items. */
	.product-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	@container (min-width: 20rem) {
		.product-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		.product-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container (min-width: 58rem) {
		:where(.product-grid--layout-four-columns) .product-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.product-grid__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		:where(.product-grid--layout-two-columns) .product-grid__grid,
		.product-grid__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.product-grid__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 28rem);
	}

	.product-grid__more {
		min-height: 44px;
		align-self: flex-start;
	}
	.product-grid__status:where(:not(:empty)) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		color: var(--product-grid-muted);
	}

	/* The runtime supplies scoped element defaults. Target each tag through one local class so part styles win. */
	/* Keep the store's own links and controls. Their target and line lengths follow the available space. */
	.product-grid__inner :global(:is(img, div):where(.product-grid__image)) {
		aspect-ratio: var(--product-shape, 4 / 5);
	}
	:where(.product-grid--fit) .product-grid__inner :global(:is(img, div):where(.product-grid__image)) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	:where(.product-grid__inner) :global(.product-grid__title) {
		max-width: 100%;
	}
	:where(.product-grid__inner) :global(.product-grid__title) :global(:where(a)) {
		display: flex;
		align-items: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		overflow-wrap: anywhere;
	}
	.product-grid__inner :global(span:where(.product-grid__badge)) {
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	.product-grid__inner :global(p:where(.product-grid__vendor)) {
		max-inline-size: 100%;
		color: var(--product-grid-muted);
		overflow-wrap: anywhere;
	}
	.product-grid__inner :global(button:where(.product-grid__action)) {
		min-height: 44px;
		max-inline-size: 100%;
		white-space: normal;
	}
	.product-grid__inner :global(button:where(.product-grid__action:disabled)) {
		color: var(--product-grid-muted);
		cursor: default;
	}
	.product-grid__inner :global(article:where(.product-grid__card)) {
		border-block-start: 1px solid var(--product-grid-rule);
		padding-block-start: var(--so-space-sm);
		min-block-size: 100%;
	}
	.product-grid__inner :global(article:where(.product-grid__card)) > :global(:where(.shop-card__body)) {
		flex: auto;
	}
	.product-grid__inner :global(button:where(.product-grid__action)) {
		margin-block-start: auto;
	}

	/* A shop selling services or vouchers can have no pictures at all. Keep the sale or stock label in flow. */
	:where(.product-grid--text) .product-grid__inner :global(div:where(.product-grid__image)),
	:where(.product-grid--text) .product-grid__inner :global(div:where(.shop-card__frame:not(:has(.product-grid__badge)))) {
		display: none;
	}
	:where(.product-grid--text) .product-grid__inner :global(span:where(.product-grid__badge)) {
		display: inline-block;
		position: static;
	}
</style>
