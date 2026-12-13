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
		variant_layout = 'default',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

{#if so_editing || (grid?.canSort && (showSort || showFilters))}
	<div class={['collection-filters', `collection-filters--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
		{#if grid?.canSort}
			<ShopFilters {showSort} {showFilters} rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear} />
		{:else}
			<ShopHint needs="Product grid (showing a collection)" />
		{/if}
	</div>
{/if}

<style>
	.collection-filters {
		container: shop-filters / inline-size;
		overflow-wrap: anywhere;
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		color: inherit;
	}
	/* A collection can have no filters. Avoid two empty rules when sorting is off. */
	:global(:where(html:not([data-so-editing]))) .collection-filters:where(:has(:global(.shop-filters)):not(:has(:global(select, fieldset, button)))) {
		display: none;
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
		max-width: 100%;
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
		color: inherit;
		opacity: 0.78;
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__option) {
		gap: var(--so-space-sm);
		min-height: 44px;
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__count) {
		color: inherit;
		opacity: 0.78;
	}
	/* The native boxes, a little larger, in the theme's own ink. */
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__option input) {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		margin: 0;
		accent-color: var(--so-color-brand);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort select),
	.collection-filters :global(.shop-filters__price input) {
		border-radius: var(--so-radius-sm);
		max-width: 100%;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__sort select) {
		min-width: min(14rem, 100%);
	}
	/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
	.collection-filters :global(.shop-filters__wrong) {
		font-weight: var(--so-text-eyebrow-weight);
		color: inherit;
	}

	:where(.collection-filters) :global(.shop-filters__price label) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.collection-filters) :global(.so-btn--text) {
		min-height: 44px;
	}
	@container shop-filters (min-width: 36rem) {
		/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
		.collection-filters--layout-default :global(.shop-filters) {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		/* design-lint-allow selector-weight: the runtime's rules weigh a class and its scoping class, so these name the block too */
		.collection-filters--layout-default :global(.shop-filters__sort),
		.collection-filters--layout-default :global(.shop-filters__group) {
			width: auto;
		}
	}
	/* Native menu buttons can ignore their minimum height on WebKit. */
	/* design-lint-allow selector-weight: the runtime sets the field's background and padding on a scoped class */
	.collection-filters :global(.shop-filters__sort select) {
		appearance: none;
		min-height: 44px;
		padding-inline-end: calc(var(--so-space-md) + 1.5rem);
		background-image: conic-gradient(from -45deg at 50% 100%, currentColor 90deg, transparent 0);
		background-position: calc(100% - var(--so-space-md)) 50%;
		background-size: 12px 6px;
		background-repeat: no-repeat;
	}
	/* design-lint-allow selector-weight: place that same arrow at the other end in right-to-left text */
	.collection-filters :global(.shop-filters__sort select:where(:dir(rtl))) {
		background-position: var(--so-space-md) 50%;
	}
	@media (forced-colors: active) {
		/* design-lint-allow selector-weight: restore the browser's arrow in forced colours */
		.collection-filters :global(.shop-filters__sort select) {
			appearance: auto;
			background-image: none;
		}
	}
</style>
