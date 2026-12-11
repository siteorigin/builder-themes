<script>
	/**
	 * Collection filters: the sorting and Shopify's own filters, with their counts, of the collection the Product
	 * grid around it shows, each turned on or off on its own, and a button to clear what is chosen. Outside a grid of a
	 * collection it tells the editor where it belongs and shows visitors nothing. Mullion sets them on hairlines: a ruled
	 * band above the grid, the sort and each group a small heading over its choices, in a row from tablet up.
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
		--filters-rule: var(--so-color-border);
		--filters-muted: var(--so-color-muted);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--filters-rule);
		color: inherit;
	}
	/* On a dark section the hairline and the muted ink follow its ground. */
	:where(.so-surface--inverse, [class*='--tone-inverse']) .collection-filters {
		--filters-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--filters-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}
	/* The runtime's rows and groups, laid out in a band: a column on a phone, a row of groups from tablet up. */
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters) {
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort),
	.collection-filters :global(.shop-filters__group) {
		gap: var(--so-space-2xs);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort label),
	.collection-filters :global(.shop-filters__legend) {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--filters-muted);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__option) {
		gap: var(--so-space-sm);
		min-height: 44px;
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__count) {
		color: var(--filters-muted);
	}
	/* The native boxes, a little larger, in the theme's own ink. */
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__option input) {
		width: 1.125rem;
		height: 1.125rem;
		margin: 0;
		accent-color: var(--so-color-brand);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort select),
	.collection-filters :global(.shop-filters__price input) {
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort select) {
		min-width: 14rem;
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__wrong) {
		color: var(--so-color-error);
	}

	@media (min-width: 768px) {
		/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
		.collection-filters :global(.shop-filters) {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
		.collection-filters :global(.shop-filters__sort),
		.collection-filters :global(.shop-filters__group) {
			width: auto;
		}
	}
</style>
