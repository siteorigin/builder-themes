<script>
	/**
	 * Collection filters: the sorting and Shopify's own filters, with their counts, of the collection the Product
	 * grid around it shows, each turned on or off on its own, and a button to clear what is chosen. Outside a grid of a
	 * collection it tells the editor where it belongs and shows visitors nothing.
	 * The move: sort and filter groups hung from a hairline, side by side where there is room, under kicker
	 * legends, with tabular counts.
	 */
	import { has } from '../runtime/util.js';
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		label = '',
		variant_layout = 'row',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

{#if showSort || showFilters}
	<div class={['collection-filters', variant_layout === 'stacked' && 'collection-filters--stacked', so_o?.root, className]} id={so_id}>
		{#if grid?.canSort}
			{#if has(label)}
				<p data-so-text={so_text?.('label')} class={['collection-filters__label', so_o?.label]}>{label}</p>
			{/if}
			<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />
		{:else}
			<ShopHint needs="Product grid (showing a collection)" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The filters hang from a hairline, groups side by side where there is room. */
	.collection-filters {
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-border-default);
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.collection-filters :global(.shop-filters) {
		flex-flow: row wrap;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.collection-filters :global(.shop-filters__sort),
	.collection-filters :global(.shop-filters__group) {
		width: auto;
		min-width: min(100%, 12rem);
	}
	.collection-filters :global(.shop-filters__legend) {
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-filters :global(.shop-filters__sort label) {
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-filters :global(.shop-filters__option) {
		min-block-size: 2.75rem;
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.collection-filters :global(.shop-filters__option input) {
		width: 1.25rem;
		height: 1.25rem;
		margin: 0;
		accent-color: currentColor;
		cursor: inherit;
		flex: none;
	}
	.collection-filters :global(.shop-filters__count) {
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(.shop-filters__price input),
	.collection-filters :global(.shop-filters__sort select) {
		max-inline-size: 100%;
		min-block-size: 2.75rem;
		border-radius: var(--so-radius-sm);
		border-color: currentColor;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.collection-filters :global(.shop-filters__price label) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}

	.collection-filters {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.collection-filters:where(:empty),
	.collection-filters:where(:has(:global(.shop-filters:empty))) {
		display: none;
	}
	.collection-filters__label {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-filters:where(.collection-filters--stacked) :global(.shop-filters) {
		flex-direction: column;
	}
	.collection-filters :global(.shop-filters__option),
	.collection-filters :global(.shop-filters__legend),
	.collection-filters :global(.shop-filters__group),
	.collection-filters :global(.shop-filters__sort),
	.collection-filters :global(.shop-filters__price label) {
		max-inline-size: 100%;
	}
	.collection-filters :global(.shop-filters__sort option) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.collection-filters :global(.shop-filters__count) {
		color: inherit;
	}
	.collection-filters :global(input:focus-visible),
	.collection-filters :global(select:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
</style>
