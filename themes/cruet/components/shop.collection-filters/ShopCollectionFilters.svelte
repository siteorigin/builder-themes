<script>
	/**
	 * Collection filters, Cruet's ruled filter strip: the sorting and Shopify's own filters, with their counts, of the
	 * collection the Product grid around it shows, laid in a row between dotted rules, each group headed by a small tracked
	 * caption, each choice a 44px line, and a text button to clear what is chosen. Outside a grid of a collection it tells
	 * the editor where it belongs and shows visitors nothing.
	 */
	import { has } from '../runtime/util.js';
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		showSort = true,
		showFilters = true,
		foldLabel = 'Sort and filter',
		variant_layout = 'strip',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
	const text = visitorText();
	// Some collections offer no filters. A folded empty strip would promise controls where there are none.
	const choices = $derived(showFilters && grid?.filters.some((group) => group.type === 'PRICE_RANGE' || group.values.length));
	const folded = $derived(variant_layout === 'fold');
</script>

{#snippet controls()}
	<ShopFilters
		{showSort}
		{showFilters}
		rootClass={so_o?.filters}
		groupClass={so_o?.group}
		legendClass={so_o?.legend}
		optionClass={so_o?.option}
		sortClass={so_o?.sort}
		clearClass={so_o?.clear}
	/>
{/snippet}

{#if !grid?.canSort}
	<ShopHint needs="Product grid (showing a collection)" />
{:else if showSort || choices}
	<div class={['collection-filters', folded && 'collection-filters--fold', so_o?.root, className]} id={so_id}>
		{#if folded}
			<details open={so_editing}>
				<summary class={['collection-filters__summary', so_o?.summary]}>
					{#if has(foldLabel)}
						<span data-so-text={so_text?.('foldLabel')}>{foldLabel}</span>
					{:else}
						{showSort ? text().browseSort : text().filterLabel}
					{/if}
				</summary>
				{@render controls()}
			</details>
		{:else}
			{@render controls()}
		{/if}
	</div>
{/if}

<style>
	.collection-filters {
		min-inline-size: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-md);
		border-block: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
	}
	.collection-filters--fold {
		padding-block: 0;
	}
	.collection-filters__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		list-style: none;
		gap: var(--so-space-md);
		min-block-size: 2.75rem;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		font-weight: var(--so-text-menu-item-weight, 600);
		cursor: pointer;
	}
	.collection-filters__summary::-webkit-details-marker {
		display: none;
	}
	.collection-filters__summary::after {
		content: '+' / '';
		flex: none;
		font: inherit;
		font-size: 1.25em;
		line-height: 1;
	}
	.collection-filters__summary:where(details[open] > *)::after {
		content: '−' / '';
	}
	.collection-filters :global(.so-btn--text) {
		min-block-size: 2.75rem;
		color: inherit;
	}
	/* design-lint-allow-component selector-weight: the runtime scopes its filters, so the block class leads */
	.collection-filters :global(.shop-filters) {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.collection-filters--fold :global(.shop-filters) {
		padding-block: var(--so-space-xs) var(--so-space-md);
	}
	.collection-filters :global(.shop-filters__sort),
	.collection-filters :global(.shop-filters__group) {
		inline-size: auto;
		max-inline-size: 100%;
		flex: 0 1 auto;
	}
	.collection-filters :global(.shop-filters__legend),
	.collection-filters :global(.shop-filters__sort > label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.collection-filters :global(.shop-filters__option) {
		min-block-size: 2.75rem;
		cursor: pointer;
	}
	.collection-filters :global(.shop-filters__option input) {
		flex: none;
		inline-size: 1.125rem;
		block-size: 1.125rem;
		margin: 0;
		accent-color: currentColor;
	}
	.collection-filters :global(.shop-filters__option:has(:disabled)) {
		cursor: default;
	}
	.collection-filters :global(.shop-filters__price label) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.collection-filters :global(.shop-filters__price input),
	.collection-filters :global(.shop-filters__sort select) {
		min-inline-size: 0;
		max-inline-size: 100%;
		min-block-size: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 65%, transparent);
		font-size: var(--so-text-body-size);
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(option) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	@media (scripting: none), print {
		.collection-filters {
			display: none;
		}
	}
</style>
