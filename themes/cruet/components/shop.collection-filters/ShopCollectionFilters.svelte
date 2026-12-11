<script>
	/**
	 * Collection filters, Cruet's ruled filter strip: the sorting and Shopify's own filters, with their counts, of the
	 * collection the Product grid around it shows, laid in a row between dotted rules, each group headed by a small tracked
	 * caption, each choice a 44px line, and a text button to clear what is chosen. Outside a grid of a collection it tells
	 * the editor where it belongs and shows visitors nothing.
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
	.collection-filters {
		padding-block: var(--so-space-md);
		border-block: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
	}
	/* The runtime's rules weigh two classes, so these repeat the class to match them, inside the block's own :where(). */
	/* design-lint-allow selector-weight: the runtime filters' rules weigh two classes, so these repeat the class to match */
	:where(.collection-filters) :global(.shop-filters.shop-filters) {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	/* design-lint-allow selector-weight: matches the runtime filters' weight */
	:where(.collection-filters) :global(.shop-filters__sort.shop-filters__sort), :where(.collection-filters) :global(.shop-filters__group.shop-filters__group) {
		inline-size: auto;
		flex: 0 1 auto;
	}
	/* design-lint-allow selector-weight: matches the runtime filters' weight */
	:where(.collection-filters) :global(.shop-filters__legend.shop-filters__legend), :where(.collection-filters) :global(.shop-filters__sort.shop-filters__sort > label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	/* design-lint-allow selector-weight: matches the runtime filters' weight */
	:where(.collection-filters) :global(.shop-filters__option.shop-filters__option) {
		min-block-size: 2.75rem;
	}
	/* design-lint-allow selector-weight: matches the runtime filters' weight */
	:where(.collection-filters) :global(.shop-filters__price input), :where(.collection-filters) :global(.shop-filters__sort.shop-filters__sort select) {
		border-radius: var(--so-radius-sm);
	}
</style>
