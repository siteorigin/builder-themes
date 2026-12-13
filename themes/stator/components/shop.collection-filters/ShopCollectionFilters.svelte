<script>
	/** The surrounding grid owns both the current view and the store's counts. */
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
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.collection-filters {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.collection-filters :global(.shop-filters > button) {
		min-height: 2.75rem;
	}
	/* Filters: mono group legends hung from hairlines, a sort select, 44px choice rows with a drawn checkbox. */
	.collection-filters :global(.shop-filters) {
		gap: var(--so-space-lg);
		width: 100%;
	}
	.collection-filters :global(.shop-filters__sort),
	.collection-filters :global(.shop-filters__group) {
		gap: var(--so-space-2xs);
	}
	.collection-filters :global(.shop-filters__sort > label),
	.collection-filters :global(.shop-filters__legend),
	.collection-filters :global(.shop-filters__price label) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* Floated so the legend is an ordinary block: the group's rule hangs above it, not through it. */
	.collection-filters :global(.shop-filters__legend) {
		float: inline-start;
		box-sizing: border-box;
		width: 100%;
		margin-block-end: var(--so-space-2xs);
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-border-default);
	}
	.collection-filters :global(.shop-filters__price input),
	.collection-filters :global(.shop-filters__sort select) {
		min-width: 0;
		max-width: 100%;
		font-size: var(--so-text-body-size);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(.shop-filters__price label) {
		flex: 1 1 6rem;
		min-width: 0;
	}
	.collection-filters :global(.shop-filters__price input) { width: 100%; }
	.collection-filters :global(.shop-filters__price input:focus-visible),
	.collection-filters :global(.shop-filters__sort select:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.collection-filters :global(.shop-filters__option) {
		position: relative;
		gap: var(--so-space-sm);
		min-height: 2.75rem;
		cursor: pointer;
	}
	.collection-filters :global(.shop-filters__option input) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.collection-filters :global(.shop-filters__option::before) {
		content: '';
		flex: none;
		box-sizing: border-box;
		width: 1.125rem;
		height: 1.125rem;
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
	}
	.collection-filters :global(.shop-filters__option:has(input:checked)::before) {
		border-color: var(--so-color-brand);
		background: var(--so-color-brand);
	}
	.collection-filters :global(.shop-filters__option:has(input:checked)::after) {
		content: '';
		position: absolute;
		inset-inline-start: 0.4375rem;
		inset-block-start: 50%;
		width: 0.3125rem;
		height: 0.5625rem;
		border: 0 solid var(--so-color-on-brand);
		border-inline-end-width: 2px;
		border-block-end-width: 2px;
		transform: translateY(-65%) rotate(45deg);
	}
	/* The check mark keeps its direction when the label moves to the right. */
	.collection-filters :global(.shop-filters__option:dir(rtl):has(input:checked)::after) {
		transform: translateY(-65%) scaleX(-1) rotate(-45deg);
	}
	.collection-filters :global(.shop-filters__option:has(input:focus-visible)::before) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.collection-filters :global(.shop-filters__option:has(input:disabled)) {
		opacity: 0.72;
		cursor: default;
	}
	.collection-filters :global(.shop-filters__option > span:first-of-type) {
		flex: 1;
		min-width: 0;
	}
	.collection-filters :global(.shop-filters__count) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-variant-numeric: tabular-nums;
	}
	.collection-filters :global(.shop-filters__wrong) {
		color: var(--so-color-error);
		font-size: var(--so-text-small-size);
	}
	/* On a dark band the quiet text is a softer shade of the band's own text; the controls keep their light surfaces. */
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__sort > label),
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__legend),
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__price label),
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__count),
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__option > span) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__legend) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where(:global([class*='--tone-inverse'])) .collection-filters :global(.shop-filters__wrong) {
		color: var(--so-color-error-on-inverse);
	}
	@media (forced-colors: active) {
		.collection-filters :global(.shop-filters__option::before),
		.collection-filters :global(.shop-filters__option:has(input:checked)::after) { display: none; }
		.collection-filters :global(.shop-filters__option input) {
			position: static;
			width: 1.125rem;
			height: 1.125rem;
			opacity: 1;
		}
	}
</style>
