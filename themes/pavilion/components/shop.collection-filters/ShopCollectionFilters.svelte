<script>
	/** The grid owns the current sort and filter values, including those in a bookmarked address. */
	import { tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround, shopOn } from '../runtime/shop.svelte.js';

	let {
		showSort = true,
		showFilters = true,
		summaryLabel = '',
		variant_layout = 'across',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
	const initiallyOpen = !!grid?.view.filters.length;
	const useful = $derived(showSort || (showFilters && (grid?.view.filters.length || grid?.filters.some((group) => group.type === 'PRICE_RANGE' || group.values.length))));

	// Clear disappears with the last filter. Keep the visitor on the next usable control.
	let panel;
	$effect.pre(() => {
		if (grid?.view.filters.length || !panel?.contains(document.activeElement) || !document.activeElement.matches('.so-btn--text')) return;
		tick().then(() => panel?.querySelector('input:not(:disabled), select, summary')?.focus());
	});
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

{#if shopOn && ((grid?.canSort && useful) || so_editing)}
<div bind:this={panel} class={['collection-filters', 'so-surface', `collection-filters--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if !grid?.canSort}
		<ShopHint needs="Product grid (showing a collection)" />
	{:else if has(summaryLabel)}
		<details open={so_editing || initiallyOpen}>
			<summary data-so-text={so_text?.('summaryLabel')} class={['collection-filters__summary', so_o?.summary]}>{summaryLabel}</summary>
			{@render controls()}
		</details>
	{:else}
		{@render controls()}
	{/if}
</div>
{/if}

<style>
	/* The sort and filters in one ruled panel above the grid. */
	.collection-filters {
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
		padding: var(--so-space-md);
		overflow-wrap: anywhere;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.collection-filters__summary {
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		list-style: none;
		min-height: 44px;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.collection-filters__summary::-webkit-details-marker {
		display: none;
	}
	.collection-filters__summary::after {
		content: '';
		flex: none;
		width: 14px;
		height: 14px;
		background:
			linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat,
			linear-gradient(currentColor, currentColor) center / 2px 100% no-repeat;
	}
	:where(details[open]) .collection-filters__summary::after {
		background-size: 100% 2px, 0 0;
	}
	.collection-filters__summary + :global(:where(.shop-filters)) {
		padding-block-start: var(--so-space-md);
		margin-block-start: var(--so-space-xs);
		border-block-start: var(--so-border-default);
	}
	.collection-filters--layout-across :global(div:where(.shop-filters)) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		align-items: start;
	}
	.collection-filters :global(div:where(.shop-filters__sort) label),
	.collection-filters :global(legend) {
		max-width: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.collection-filters :global(input),
	.collection-filters :global(select),
	.collection-filters :global(label) {
		min-width: 0;
		max-width: 100%;
	}
	.collection-filters :global(select) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.collection-filters :global(label:where(.shop-filters__option)) {
		position: relative;
		display: grid;
		grid-template-columns: 1.25rem minmax(0, auto) fit-content(36%);
		justify-content: start;
		min-height: 44px;
		gap: var(--so-space-xs);
		cursor: pointer;
	}
	/* Keep the native control over its entire label. The square and tick follow its checked state. */
	.collection-filters :global(input:where([type='checkbox'])) {
		position: absolute;
		inset: 0;
		margin: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: pointer;
	}
	.collection-filters :global(label:where(.shop-filters__option)::before) {
		content: '';
		grid-area: 1 / 1;
		place-self: center;
		width: 1.25rem;
		height: 1.25rem;
		border: 1px solid var(--so-color-control-edge);
		border-radius: calc(var(--so-radius-sm) / 2);
		background: var(--so-color-surface);
	}
	.collection-filters :global(label:where(.shop-filters__option:has(:checked))::before) {
		background: var(--so-color-brand);
		border-color: var(--so-color-brand);
	}
	.collection-filters :global(label:where(.shop-filters__option:has(:checked))::after) {
		content: '';
		grid-area: 1 / 1;
		place-self: center;
		margin-block-start: -0.1rem;
		width: 0.38rem;
		height: 0.7rem;
		direction: ltr;
		border: solid var(--so-color-on-brand);
		border-width: 0;
		border-block-end-width: 2px;
		border-inline-end-width: 2px;
		transform: rotate(45deg);
		pointer-events: none;
	}
	.collection-filters :global(label:where(.shop-filters__option:has(:focus-visible))::before) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	.collection-filters :global(label:where(.shop-filters__option:has(:disabled))) {
		opacity: 0.72;
	}
	.collection-filters :global(span:where(.shop-filters__count)) {
		color: inherit;
		unicode-bidi: isolate;
	}
	.collection-filters :global(input:where(:disabled)) {
		cursor: default;
	}
	.collection-filters :global(button:where(.so-btn--text)) {
		min-height: 44px;
		grid-column: 1 / -1;
	}
	@media (forced-colors: active) {
		.collection-filters :global(label:where(.shop-filters__option:has(:checked))::before) {
			background: CanvasText;
			border-color: CanvasText;
			forced-color-adjust: none;
		}
		.collection-filters :global(label:where(.shop-filters__option:has(:checked))::after) {
			border-color: Canvas;
			forced-color-adjust: none;
		}
	}
</style>
