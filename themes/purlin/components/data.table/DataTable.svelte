<script>
	/**
	 * Data table, plain: an eyebrow, a heading and supporting copy, then a table property drawn by the site's runtime
	 * Table, with an optional caption and the first column naming each row. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Service areas',
		heading = 'Where and when we visit',
		headingLevel = 'h2',
		lead = '',
		caption = 'Service areas and visiting days',
		table,
		rowHeaders = true,
		scrollHint = 'Swipe to see every column',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const columns = $derived(table?.columns?.length ?? 0);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['data-table__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="data-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['data-table__sheet', columns > 3 ? 'data-table__sheet--wide' : 'data-table__sheet--fits']}>
			{#if columns > 3 && has(scrollHint)}<p data-so-text={so_text?.('scrollHint')} class={['data-table__hint', so_o?.scrollHint]}>{scrollHint}</p>{/if}
			<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={['data-table__head', so_o?.columnHead]} rowHeadClass={['data-table__rowhead', so_o?.rowHead]} cellClass={['data-table__cell', so_o?.cell]} />
		</div>
	</div>
</section>

<style>
	/*
	 * Purlin's data table: the runtime table (which scrolls sideways in a focusable region, pins the first column when it
	 * names the rows, and prints in full) restyled as a squared, ruled sheet: a heavy rule and small uppercase column
	 * heads, hairlines between rows, figures in tabular numerals.
	 */
	:where(.data-table--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); --so-table-pin-fill: var(--so-color-background); --so-table-pin-text: var(--so-color-text); }
	:where(.data-table--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); --so-table-pin-fill: var(--so-color-surface-alt); --so-table-pin-text: var(--so-color-text); }
	:where(.data-table--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --so-table-pin-fill: var(--so-color-inverse); --so-table-pin-text: var(--so-color-on-inverse); --data-table-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.data-table { align-content: center; padding-block: var(--so-space-section); }
	.data-table__inner {
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.data-table__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.data-table__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.data-table__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.data-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.data-table__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-quiet, var(--so-color-muted));
	}

	/* The caption names the table under the section's heading: a quiet line of small text, not a second title. */
	:where(.data-table__inner) :global(.so-table__caption) {
		padding-block-end: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: start;
		color: var(--data-table-quiet, var(--so-color-muted));
	}
	:where(.data-table__inner) :global(.data-table__head) {
		border-block-end: 2px solid currentColor;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--data-table-quiet, var(--so-color-muted));
		white-space: nowrap;
	}
	:where(.data-table__inner) :global(.data-table__rowhead) { font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
	:where(.data-table__inner) :global(.data-table__cell) { border-block-end-color: var(--data-table-rule, var(--so-color-border)); }
	/* A link that fills its cell keeps a fingertip's reach without moving the row. */
	:where(.data-table__inner) :global(.so-table__cell-link) { display: inline-block; padding-block: var(--so-space-sm); margin-block: calc(-1 * var(--so-space-sm)); }
	.data-table__sheet { display: grid; gap: var(--so-space-sm); min-width: 0; }
	.data-table__hint { display: none; align-items: center; gap: var(--so-space-xs); font-size: var(--so-text-small-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-small-line-height); }
	.data-table__hint::after { content: ''; width: 2.5rem; height: 0.6rem; background: currentColor; clip-path: polygon(0 40%, 78% 40%, 78% 0, 100% 50%, 78% 100%, 78% 60%, 0 60%); }
	.data-table__hint:where(:dir(rtl))::after { scale: -1 1; }
	/* On a phone a sheet of up to three columns is read whole, its columns sharing the width. A wider one keeps the first
	 * column in place, cuts the next ones where the scroll starts, and says above itself that there is more to the side. */
	@media (max-width: 599.98px) {
		.data-table__inner { --so-table-cell-padding-inline: var(--so-space-xs); --so-table-cell-padding-block: var(--so-space-sm); }
		:where(.data-table__inner) :global(.data-table__head) { white-space: normal; }
		/* The runtime's own least width for a cell comes later at the same weight, so these two are marked important. */
		:where(.data-table__sheet--fits) :global(:is(.data-table__cell, .data-table__head, .data-table__rowhead)) { min-width: 0 !important; width: auto; overflow-wrap: break-word !important; font-size: var(--so-text-small-size); line-height: 1.4; hyphens: auto; }
		:where(.data-table__sheet--fits) :global(.data-table__head) { font-size: calc(var(--so-text-eyebrow-size) * 0.9); letter-spacing: 0; }
		:where(.data-table__sheet--wide) :global(:is(.data-table__cell, .data-table__head)) { min-width: 42cqi !important; }
		.data-table__hint { display: flex; }
	}
	@media (forced-colors: active) { .data-table__eyebrow::before { background: Highlight; } }
</style>
