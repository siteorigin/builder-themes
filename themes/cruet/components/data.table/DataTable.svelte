<script>
	/**
	 * Hours and facts as a ruled table: an eyebrow, a heading and supporting copy, then a table property drawn by the
	 * site's runtime Table. Column heads are small caps over a masthead rule, rows sit on dotted hairlines, row
	 * headings (a day, a dish, a package) are set in the display face and every figure is tabular, so times and prices line
	 * up. A "Closed" is a value like any other and is set like one.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Opening hours',
		heading = 'When we are open',
		headingLevel = 'h2',
		lead = '',
		caption = '',
		table,
		rowHeaders = true,
		emptyText = '',
		variant_layout = 'default',
		variant_density = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const populated = $derived(!!table?.rows?.length);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if populated || has(emptyText) || so_editing}
<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--layout-${variant_layout}`, `data-table--density-${variant_density}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['data-table__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['data-table__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if populated || (so_editing && !has(emptyText))}
			<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
		{:else}
			<p data-so-text={so_text?.('emptyText')} class={['data-table__empty', so_o?.empty]}>{emptyText}</p>
		{/if}
	</div>
</section>
{/if}

<style>
	/* design-lint-allow-component selector-weight: a runtime part (the table, the map frame) carries its own scoping class, so its rules weigh two; these rules restyle it from the section and need the same weight to lead it. */
	.data-table {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.data-table) {
		--table-rule: color-mix(in srgb, currentColor 38%, transparent);
		--table-quiet: var(--so-color-muted);
		--table-label: var(--so-color-brand);
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		--so-table-pin-fill: var(--so-color-background);
	}
	:where(.data-table--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		--table-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--table-label: var(--so-color-accent);
		--so-table-pin-fill: var(--so-color-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}

	.data-table__inner {
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-reading, 700px) + var(--so-space-2xl) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.data-table--layout-wide, .data-table--layout-aside) .data-table__inner {
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
	}
	.data-table__empty {
		max-inline-size: var(--so-container-reading);
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px dotted var(--table-rule);
	}
	.data-table__intro {
		display: grid;
		justify-items: start;
		margin-block-end: var(--so-space-xl);
	}
	@media (min-width: 60rem) {
		:where(.data-table--layout-aside) .data-table__inner:where(:has(.data-table__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.data-table--layout-aside) .data-table__intro {
			margin-block-end: 0;
		}
	}
	.data-table__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--table-label);
	}
	.data-table__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.data-table__heading:where(:has(+ .data-table__lead)) {
		margin-block-end: var(--so-space-sm);
	}
	.data-table__lead {
		margin: 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--table-quiet);
		text-wrap: balance;
	}

	/*
	 * The table itself is the runtime's; these rules set its type and rules from the section. They are written a step
	 * heavier than the runtime's own (which carries its scoping class), so the section's design leads and a part's
	 * styles set in the Inspector still lead it.
	 */
	.data-table__inner :global(.so-table__table) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.data-table__inner :global(.so-table__caption) {
		padding-block-end: var(--so-space-sm);
		font-weight: var(--so-text-body-weight);
		color: var(--table-quiet);
	}
	.data-table__inner :global(.so-table__column-head) {
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid var(--table-rule);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--table-quiet);
	}
	.data-table__inner :global(.so-table__cell:where(td, .so-table__row-head)) {
		border-block-end: 1px dotted var(--table-rule);
	}
	.data-table__inner :global(.so-table__cell:where(:first-child)) {
		padding-inline-start: 0;
	}
	.data-table__inner :global(.so-table__row-head) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}

	/* Group headings, for instance Lunch and Dinner, span the table and stay with their rows. */
	.data-table__inner :global(.so-table__group-head) {
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		color: inherit;
		border-block-end: 1px solid currentColor;
	}
	/* Keep even a long caption in view while the columns scroll beneath it. */
	@media screen {
		:where(.data-table__inner) :global(.so-table__scroll:where(:has(caption))) {
			container-type: inline-size;
			contain-intrinsic-inline-size: 24em;
		}
		:where(.data-table__inner) :global(.so-table__caption) {
			position: sticky;
			inset-inline-start: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
	}
	/* Keep a short link tappable even when there are other words in the same cell. */
	@media screen and (max-width: 767.98px), screen and (pointer: coarse) {
		:where(.data-table__inner) :global(.so-table__cell a) {
			display: inline-block;
			min-inline-size: min(44px, 100%);
			min-block-size: 44px;
			max-inline-size: 100%;
			overflow-wrap: anywhere;
			align-content: center;
			vertical-align: middle;
		}
	}
</style>
