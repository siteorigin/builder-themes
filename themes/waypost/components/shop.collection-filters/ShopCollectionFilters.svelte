<script>
	/**
	 * Sort and filter the parent collection. Counts are the store's. Keep the native checkbox inside a
	 * label that is at least a fingertip high. In a narrow space the groups stack in either layout.
	 */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		variant_layout = 'row',
		showSort = true,
		showFilters = true,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

{#if (grid?.canSort && (showSort || showFilters)) || so_editing}
	<div class={['collection-filters', `collection-filters--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
		{#if grid?.canSort}
			<ShopFilters
				{showSort}
				{showFilters}
				rootClass={['collection-filters__body', so_o?.filters]}
				groupClass={['collection-filters__group', so_o?.group]}
				legendClass={so_o?.legend}
				optionClass={['collection-filters__choice', so_o?.option]}
				sortClass={['collection-filters__sort', so_o?.sort]}
				clearClass={['collection-filters__clear', so_o?.clear]}
			/>
		{:else}
			<ShopHint needs="Product grid (showing a collection)" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.collection-filters {
		container-type: inline-size;
		min-inline-size: 0;
	}
	.collection-filters :global(div:where(.collection-filters__sort)) {
		max-inline-size: 22rem;
	}
	.collection-filters :global(fieldset:where(.collection-filters__group)) {
		flex-flow: row wrap;
		column-gap: var(--so-space-md);
	}
	.collection-filters :global(label:where(.collection-filters__choice)) {
		min-block-size: 44px;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.collection-filters :global(label:where(.collection-filters__choice)) :global(:where(input)) {
		flex: none;
		inline-size: 1.125rem;
		block-size: 1.125rem;
		margin: 0;
		accent-color: var(--so-color-brand);
	}
	.collection-filters :global(select),
	.collection-filters :global(input:where(:not([type='checkbox']))) {
		min-inline-size: 0;
		max-inline-size: 100%;
		color: var(--so-color-text);
		background: var(--so-color-surface);
		/* design-lint-allow literal-font-size: keep the page at its chosen zoom on phones */
		font-size: max(16px, var(--so-text-body-size));
	}
	.collection-filters :global(button:where(.collection-filters__clear)) {
		min-block-size: 44px;
	}
	@container (min-width: 42rem) {
		.collection-filters:where(.collection-filters--layout-row) :global(div:where(.collection-filters__body)) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
			align-items: start;
		}
		.collection-filters:where(.collection-filters--layout-row) :global(button:where(.collection-filters__clear)) {
			grid-column: 1 / -1;
		}
	}
</style>
