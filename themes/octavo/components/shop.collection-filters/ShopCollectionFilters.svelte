<script>
	/**
	 * Collection filters: the sorting and Shopify's own filters, with their counts, of the collection the Product
	 * grid around it shows, each turned on or off on its own, and a button to clear what is chosen. Outside a grid of a
	 * collection it tells the editor where it belongs and shows visitors nothing.
	 * The move: sort and filter groups hung from a hairline, side by side where there is room, under kicker
	 * legends, with tabular counts.
	 */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

<div class={['collection-filters', so_o?.root, className]} id={so_id}>
	{#if grid?.canSort}
		<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />
	{:else}
		<ShopHint needs="Product grid (showing a collection)" />
	{/if}
</div>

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
	/* Muted from the ground's own ink, so the labels hold their contrast on a dark product grid as on paper. */
	.collection-filters :global(.shop-filters__legend) {
		color: color-mix(in srgb, currentColor 74%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-filters :global(.shop-filters__sort label) {
		color: color-mix(in srgb, currentColor 74%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-filters :global(.shop-filters__option) {
		min-height: 44px;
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
		accent-color: var(--so-color-brand);
	}
	.collection-filters :global(.shop-filters__count) {
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(.shop-filters__price input),
	.collection-filters :global(.shop-filters__sort select) {
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.collection-filters :global(.shop-filters__price label) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}
</style>
