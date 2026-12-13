<script>
	/**
	 * Each fieldset is one way of narrowing the collection. The controls share a line when there is room,
	 * or run in a column above the products. The grid supplies the available filters and remembers the choices.
	 */
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		variant_layout = 'across',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
</script>

{#if showSort || showFilters}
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
		min-width: 0;
		width: 100%;
		border-block: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		padding-block: var(--so-space-md);
	}
	.collection-filters:where(.collection-filters--layout-across) :global(div:where(.shop-filters)) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--so-space-lg);
		justify-items: start;
	}
	.collection-filters :global(div:where(.shop-filters__sort)) {
		max-width: 22rem;
	}
	.collection-filters :global(div:where(.shop-filters__sort) label),
	.collection-filters :global(legend) {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.collection-filters :global(select),
	.collection-filters :global(input:where(:not([type='checkbox']))) {
		max-width: 100%;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, currentColor 66%, transparent);
		border-radius: var(--so-radius-button);
	}
	.collection-filters :global(fieldset:where(.shop-filters__group)) {
		flex-direction: row;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
	.collection-filters :global(label:where(.shop-filters__option)) {
		min-height: 44px;
		max-width: 100%;
		gap: 0;
		cursor: pointer;
	}
	.collection-filters :global(span:where(.shop-filters__count)) {
		margin-inline-start: var(--so-space-xs);
		color: inherit;
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(label:where(:has(input:disabled))) {
		cursor: default;
	}
	/* Keep the mark on the field's start edge. The entire input has a 44px target and the words work too. */
	.collection-filters :global(input:where([type='checkbox'])) {
		appearance: none;
		display: grid;
		place-items: center;
		flex: none;
		width: 44px;
		height: 44px;
		margin: 0;
		margin-inline-start: calc(0.625rem - 22px);
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: inherit;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 3.5rem);
	}
	.collection-filters :global(input:where([type='checkbox']))::before {
		content: '';
		box-sizing: border-box;
		width: 1.25rem;
		height: 1.25rem;
		border: 1px solid color-mix(in srgb, currentColor 72%, transparent);
		border-radius: min(var(--so-radius-md), 0.3rem);
	}
	.collection-filters :global(input:where([type='checkbox']:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: calc(0.625rem - 19px);
	}
	.collection-filters :global(input:where([type='checkbox']:checked))::before {
		border-color: currentColor;
		background-color: currentColor;
		mask:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center / 0.875rem no-repeat,
			linear-gradient(black, black);
		mask-composite: exclude;
	}
	@media (forced-colors: active) {
		.collection-filters :global(input:where([type='checkbox'])) {
			appearance: auto;
			margin-inline-start: 0;
			margin-inline-end: var(--so-space-xs);
			outline-offset: 2px;
		}
		.collection-filters :global(input:where([type='checkbox']))::before {
			content: none;
		}
	}
	@media (hover: hover) {
		.collection-filters :global(label:where(:hover) input:where([type='checkbox']:enabled))::before {
			border-color: currentColor;
		}
	}
</style>
