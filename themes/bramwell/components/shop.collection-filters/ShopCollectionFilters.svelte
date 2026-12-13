<script>
	/**
	 * The product index's filter rail. Keep Shopify's counts, values, sorting and price controls together.
	 * In a disclosure the number of active filters stays visible when the visitor folds the controls away.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		label = 'Refine the list',
		startOpen = false,
		variant_display = 'list',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
	const selected = $derived(showFilters ? grid?.view.filters.length ?? 0 : 0);
	const available = $derived(showSort || (showFilters && (selected || grid?.filters.length)));
</script>

{#snippet controls()}
	<ShopFilters
		{showSort} {showFilters} rootClass={so_o?.filters}
		groupClass={so_o?.group} legendClass={so_o?.legend}
		optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear}
	/>
{/snippet}

{#if !grid?.canSort || available}
<div class={['collection-filters', so_o?.root, className]} id={so_id}>
	{#if !grid?.canSort}
		<ShopHint needs="Product grid (showing a collection)" />
	{:else if variant_display === 'disclosure' && has(label)}
		<details open={startOpen}>
			<summary class={['collection-filters__summary', so_o?.summary]}>
				<SoIcon name="plus" class="collection-filters__toggle-icon" />
				<span data-so-text={so_text?.('label')}>{label}</span>
				{#if selected}<span class="collection-filters__count">({selected})</span>{/if}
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
		min-width: 0;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}
	.collection-filters:where(:empty) {
		display: none;
	}
	.collection-filters__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
		border-block: 1px solid currentColor;
		padding-block: var(--so-space-xs);
	}
	:where(.collection-filters__summary) :global(.collection-filters__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	.collection-filters__count {
		margin-inline-start: auto;
	}
	:where(.collection-filters details) :global(.shop-filters) {
		padding-block-start: var(--so-space-md);
	}
	.collection-filters :global(label:where(.shop-filters__option)) {
		min-height: 44px;
		cursor: pointer;
	}
	.collection-filters :global(:where(.shop-filters__option) input) {
		flex: none;
		margin: 0;
		width: 1.125rem;
		height: 1.125rem;
		accent-color: var(--so-surface-ink, var(--so-color-brand));
	}
	.collection-filters :global(span:where(.shop-filters__count)) {
		margin-inline-start: auto;
		color: inherit;
	}
	.collection-filters :global(:where(.shop-filters__price) label),
	.collection-filters :global(:where(.shop-filters__price) input),
	.collection-filters :global(:where(.shop-filters__sort) select) {
		min-width: 0;
		max-width: 100%;
	}
	.collection-filters :global(:where(.shop-filters__price) input),
	.collection-filters :global(:where(.shop-filters__sort) select) {
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	.collection-filters :global(:where(.shop-filters__sort) select option) {
		color: var(--so-color-text);
		background: var(--so-color-surface);
	}
	.collection-filters :global(button:where(.so-btn)) {
		min-height: 44px;
	}
	@media (hover: hover) {
		.collection-filters__summary:where(:hover),
		.collection-filters :global(label:where(.shop-filters__option:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
