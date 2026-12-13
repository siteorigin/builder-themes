<script>
	/**
	 * Collection controls sit above or beside the products. The counts and available choices come
	 * from the grid. A square in the action colour marks each selection.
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
		{#if showSort || showFilters}
			<ShopFilters
				{showSort} {showFilters}
				rootClass={so_o?.filters} groupClass={so_o?.group} legendClass={so_o?.legend}
				optionClass={so_o?.option} sortClass={so_o?.sort} clearClass={so_o?.clear}
			/>
		{/if}
	{:else}
		<ShopHint needs="Product grid (showing a collection)" />
	{/if}
</div>

<style>
	.collection-filters {
		--so-radius-md: 0px;
		--so-color-control-edge: currentColor;
		min-inline-size: 0;
	}
	:where(.collection-filters) :global(.shop-filters) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	:where(.collection-filters) :global(.shop-filters__legend),
	.collection-filters :global(:where(.shop-filters__sort label)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		line-height: var(--so-text-eyebrow-line-height);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.collection-filters :global(:where(select, input, label, .shop-filters__option > span)) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.collection-filters :global(:where(.shop-filters__price) input) {
		font-size: var(--so-text-body-size);
	}
	:where(.collection-filters) :global(.shop-filters__option) {
		cursor: pointer;
	}
	:where(.collection-filters) :global(.shop-filters__option:where(:has(input:disabled))) {
		cursor: default;
	}
	:where(.collection-filters) :global(.shop-filters__count) {
		margin-inline-start: auto;
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	/* The visible square sits flush with the heading. The rest of the button reaches into the label. */
	.collection-filters :global(:where(input[type='checkbox'])) {
		appearance: none;
		display: flex;
		align-items: center;
		flex: none;
		inline-size: 44px;
		block-size: 44px;
		margin: 0;
		margin-inline-end: calc(-1 * min(20px, 1.25rem));
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: inherit;
	}
	.collection-filters :global(:where(input[type='checkbox']))::before {
		content: '';
		inline-size: 1.25rem;
		block-size: 1.25rem;
		border: 1px solid currentColor;
	}
	.collection-filters :global(:where(input[type='checkbox']:checked))::before {
		color: var(--so-surface-ink, var(--so-color-brand));
		background: currentColor;
		box-shadow: inset 0 0 0 3px var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	.collection-filters :global(:where(input[type='checkbox']:focus-visible)) {
		outline: none;
	}
	.collection-filters :global(:where(input[type='checkbox']:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (forced-colors: active) {
		.collection-filters :global(:where(input[type='checkbox'])) {
			appearance: auto;
			inline-size: 1.25rem;
			block-size: 1.25rem;
			margin: 0;
		}
		.collection-filters :global(:where(input[type='checkbox']))::before {
			content: none;
		}
		.collection-filters :global(:where(input[type='checkbox']:focus-visible)) {
			outline: 3px solid Highlight;
		}
	}
</style>
