<script>
	/**
	 * One ruled table on a light board. The caption and row names stay visible as a wide table scrolls.
	 * The runtime handles header associations, groups, links, number direction and print layout.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'This week at the hall',
		headingLevel = 'h2',
		lead = '',
		caption = '',
		table,
		rowHeaders = true,
		emptyText = 'No entries yet.',
		variant_treatment = 'ruled',
		variant_tone = 'default',
		variant_layout = 'stacked',
		variant_density = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// Browsers can leave a partly visible link clipped on focus, especially in right-to-left tables.
	// The region’s scroll padding reserves the pinned heading’s share of the row.
	function revealLink(event) {
		const link = event.target.closest('a:focus-visible');
		if (link && event.currentTarget.scrollWidth > event.currentTarget.clientWidth) {
			link.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
		}
	}
</script>

<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--treatment-${variant_treatment}`, `data-table--layout-${variant_layout}`, `data-table--density-${variant_density}`, so_o?.root, className]}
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
		<div class={['data-table__panel', 'so-surface', so_o?.panel]}>
			<SoTable
				{table}
				{caption}
				label={heading}
				{rowHeaders}
				onfocusin={revealLink}
				data-columns={table?.columns?.length}
				tableClass={so_o?.table}
				columnHeadClass={so_o?.columnHead}
				groupHeadClass={so_o?.groupHead}
				rowHeadClass={so_o?.rowHead}
				cellClass={so_o?.cell}
			/>
			{#if !table?.rows?.length && has(emptyText)}
				<p data-so-text={so_text?.('emptyText')} class={['data-table__empty', so_o?.emptyText]}>{emptyText}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the table and its scrolling region carry the runtime’s scoped rules. */
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.data-table:where(.data-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.data-table__inner {
		--data-table-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.data-table--tone-inverse) .data-table__eyebrow {
		color: var(--so-color-accent);
	}
	.data-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.data-table__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) .data-table__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	:where(.data-table--layout-centered) .data-table__inner {
		align-items: center;
	}
	:where(.data-table--layout-centered) .data-table__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.data-table--layout-beside) .data-table__inner:where(:has(.data-table__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.data-table--layout-beside) .data-table__intro {
			flex: var(--data-table-share) 1 0;
		}
		:where(.data-table--layout-beside .data-table__inner:has(.data-table__intro)) .data-table__panel {
			flex: calc(12 - var(--data-table-share)) 1 0;
		}
	}

	.data-table__panel {
		--so-table-pin-fill: var(--so-color-surface);
		--so-table-pin-text: var(--so-color-text);
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		width: 100%;
		max-width: 100%;
		min-width: 0;
		overflow: clip;
		overflow-wrap: anywhere;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.data-table--density-compact) .data-table__panel {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.data-table__empty {
		padding: var(--so-space-md);
		color: var(--so-color-muted);
	}

	/* Measure within the slot. Match keyboard scroll clearance to the wider pinned heading. */
	.data-table__panel :global(.so-table__scroll) {
		container-type: inline-size;
	}
	.data-table__panel :global(.so-table__scroll--pinned) {
		scroll-padding-inline-start: min(12em, 40%);
	}
	.data-table__panel :global(.so-table__scroll:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -3px;
	}
	.data-table__panel :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		max-width: 100cqi;
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: var(--so-border-default);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.data-table__panel :global(.so-table__cell) {
		border-block-end: var(--so-border-default);
		font-variant-numeric: tabular-nums;
	}
	.data-table__panel :global(tbody:last-child tr:last-child .so-table__cell) {
		border-block-end: 0;
	}
	.data-table__panel :global(.so-table__cell:first-child) {
		padding-inline-start: min(var(--so-table-cell-padding-inline), 4cqi);
	}
	.data-table__panel :global(.so-table__scroll--pinned .so-table__cell:first-child:not(.so-table__group-head)) {
		width: min(12em, 40cqi);
		min-width: min(12em, 40cqi);
	}
	/* On a three-column timetable, leave room to read day and time together on a phone. */
	.data-table__panel :global(.so-table__scroll[data-columns='3'] .so-table__cell) {
		min-width: min(8em, max(5.5em, 32cqi));
		padding-inline: min(var(--so-table-cell-padding-inline), 2cqi);
	}
	.data-table__panel :global(.so-table__scroll--pinned[data-columns='3']) {
		scroll-padding-inline-start: min(12em, 33%);
	}
	.data-table__panel :global(.so-table__scroll--pinned[data-columns='3'] .so-table__cell:first-child:not(.so-table__group-head)) {
		width: min(12em, 33cqi);
		min-width: min(12em, 33cqi);
	}
	.data-table__panel :global(.so-table__column-head) {
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-text) 30%, transparent);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.data-table__panel :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.data-table__panel :global(.so-table__group-head) {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
		background: var(--so-color-surface-alt);
	}
	.data-table__panel :global(.so-table__group-text) {
		max-inline-size: calc(100cqi - 2 * var(--so-table-cell-padding-inline));
	}
	.data-table:where(.data-table--treatment-brand) :global(.so-table__column-head) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.data-table:where(.data-table--treatment-striped) :global(tbody tr:nth-child(even of :not(.so-table__group-row))) :global(.so-table__cell) {
		background: var(--so-color-surface-alt);
	}
	/* Keep a whole-cell link clear of the pinned column. A link in a sentence stays inline. */
	.data-table__panel :global(.so-table__cell-link) {
		display: inline-block;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		align-content: center;
		overflow-wrap: anywhere;
		margin-block: min(0px, (1lh - 44px) / 2);
	}
	.data-table__panel :global(.so-link:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 1px;
	}

	@media print {
		:where(.data-table--layout-beside) .data-table__inner {
			display: block;
		}
		.data-table__intro {
			margin-block-end: var(--so-space-md);
		}
		.data-table__panel :global(.so-table__caption) {
			position: static;
			max-width: none;
		}
		/* Even the widest timetable must fit the paper. Long headings can wrap inside equal columns. */
		.data-table__panel :global(.so-table__table:has(th:nth-child(12))) {
			table-layout: fixed;
		}
		.data-table__panel :global(.so-table__table:has(th:nth-child(12)) .so-table__cell) {
			padding-inline: 0.1em;
			overflow-wrap: anywhere;
		}
		.data-table__panel {
			overflow: visible;
		}
		.data-table__panel :global(.so-table__scroll) {
			container-type: normal;
		}
		.data-table__panel :global(.so-table__scroll[data-columns='3'] .so-table__cell) {
			min-width: 0;
		}
		.data-table__panel :global(.so-table__scroll--pinned[data-columns] .so-table__cell:first-child:not(.so-table__group-head)) {
			width: auto;
			min-width: 0;
		}
		.data-table__panel :global(.so-table__cell-link) {
			min-width: 0;
			min-height: 0;
			margin: 0;
		}
	}
</style>
