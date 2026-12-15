<script>
	/** A job sheet with scoped headings, a pinned first column when it names the rows, and a scrollable region for wide tables. */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Service areas',
		heading = 'Where and when we visit',
		headingLevel = 'h2',
		lead = '',
		caption = 'Weekday service area',
		table,
		so_editing,
		fitSmall = true,
		printGroups = true,
		rowHeaders = true,
		scrollHint = 'Scroll to see more columns',
		variant_density = 'default',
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

	// A phone can scroll a long row. Paper needs shorter tables and a copy of the row names on each.
	const paper = $derived.by(() => {
		if (!printGroups || columns <= 6 || !table?.rows?.length) return [];
		const pinned = rowHeaders ? table.columns.slice(0, 1) : [];
		const values = table.columns.slice(pinned.length);
		const width = 6 - pinned.length;
		const count = Math.ceil(values.length / width);
		return Array.from({ length: count }, (_, i) => {
			const from = Math.round(i * values.length / count);
			const to = Math.round((i + 1) * values.length / count);
			const fields = [...pinned, ...values.slice(from, to)];
			const rows = table.rows.map((row) => {
				// A group heading may come from a column on another sheet. Carry its words across.
				const key = row.groupColumnId;
				if (!key || !row.cells?.[key] || fields.some((field) => field.id === key)) return row;
				return { ...row, groupColumnId: fields[0].id, cells: { ...row.cells, [fields[0].id]: row.cells[key] } };
			});
			return { columns: fields, rows };
		});
	});
</script>

{#if (columns && table?.rows?.length) || so_editing}
<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, variant_density === 'compact' && 'data-table--compact', so_o?.root, className]}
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
		<div class={['data-table__sheet', fitSmall && columns <= 3 ? 'data-table__sheet--fits' : 'data-table__sheet--wide']}>
			{#if columns > 3 && has(scrollHint)}<p data-so-text={so_text?.('scrollHint')} class={['data-table__hint', so_o?.scrollHint]}>{scrollHint}</p>{/if}
			<SoTable class={paper.length ? 'data-table__screen' : ''} {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={['data-table__head', so_o?.columnHead]} rowHeadClass={['data-table__rowhead', so_o?.rowHead]} groupHeadClass={['data-table__group', so_o?.groupHead]} cellClass={['data-table__cell', so_o?.cell]} />
			{#if paper.length}
				<div class="data-table__paper">
					{#each paper as sheet, index (index)}
						<SoTable table={sheet} caption={caption ? `${caption} (${index + 1}/${paper.length})` : `${index + 1}/${paper.length}`} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={['data-table__head', so_o?.columnHead]} rowHeadClass={['data-table__rowhead', so_o?.rowHead]} groupHeadClass={['data-table__group', so_o?.groupHead]} cellClass={['data-table__cell', so_o?.cell]} />
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's data table: the runtime table (which scrolls sideways in a focusable region, pins the first column when it
	 * names the rows, and prints in full) restyled as a squared, ruled sheet: a heavy rule and small uppercase column
	 * heads, hairlines between rows, figures in tabular numerals.
	 */
	:where(.data-table--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); --so-table-pin-fill: var(--so-color-background); --so-table-pin-text: var(--so-color-text); }
	:where(.data-table--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); --so-table-pin-fill: var(--so-color-surface-alt); --so-table-pin-text: var(--so-color-text); }
	:where(.data-table--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --so-table-pin-fill: var(--so-color-inverse); --so-table-pin-text: var(--so-color-on-inverse); --data-table-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.data-table { align-content: center; container: data / inline-size; overflow-wrap: anywhere; padding-block: var(--so-space-section); }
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
	.data-table__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
		white-space: normal; overflow-wrap: anywhere;
	}
	:where(.data-table__inner) :global(.data-table__rowhead) { font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
	:where(.data-table__inner) :global(.data-table__cell) { border-block-end-color: var(--data-table-rule, var(--so-color-border)); }
	.data-table__sheet { display: grid; container-type: inline-size; gap: var(--so-space-sm); min-width: 0; }
	.data-table__hint { display: none; align-items: center; gap: var(--so-space-xs); font-size: var(--so-text-small-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-small-line-height); }
	.data-table__hint::after { content: ''; width: 2.5rem; height: 0.6rem; background: currentColor; clip-path: polygon(0 40%, 78% 40%, 78% 0, 100% 50%, 78% 100%, 78% 60%, 0 60%); }
	.data-table__hint:where(:dir(rtl))::after { scale: -1 1; }
	/* On a phone a sheet of up to three columns is read whole, its columns sharing the width. A wider one keeps the first
	 * column in place, cuts the next ones where the scroll starts, and says above itself that there is more to the side. */
	:where(.data-table__sheet) :global(.data-table__group) { font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); }
	@media screen {
		/* Keep the caption in view while the job columns scroll under the row headings. */
		:where(.data-table__sheet) :global(.so-table__caption) { position: sticky; inset-inline-start: 0; max-inline-size: 100cqi; overflow-wrap: anywhere; }
		:where(.data-table__sheet) :global(.so-table__scroll--pinned) { scroll-padding-inline-start: min(8em, 40%); }
		:where(.data-table__sheet) :global(.so-table__cell a) {
			display: inline-block;
			max-inline-size: 100%;
			min-inline-size: min(44px, 100%);
			min-block-size: 44px;
			align-content: center;
			overflow-wrap: anywhere;
		}
		@container data (max-width: 38rem) {
			.data-table__inner { --so-table-cell-padding-inline: var(--so-space-xs); --so-table-cell-padding-block: var(--so-space-sm); }
			/* The runtime's own minimum cell widths arrive later in the cascade. */
			:where(.data-table__sheet--fits) :global(.so-table__cell) { min-width: 0 !important; overflow-wrap: anywhere; }
			:where(.data-table__sheet--fits) :global(.so-table__table) { width: 100%; table-layout: fixed; }
			:where(.data-table__sheet--fits) :global(.data-table__head) { letter-spacing: 0; }
			:where(.data-table__sheet--wide) :global(:is(.data-table__cell, .data-table__head)) { min-width: 42cqi !important; }
			.data-table__hint { display: flex; }
		}
	}
	:where(.data-table--compact) .data-table__inner { --so-table-cell-padding-block: var(--so-space-xs); --so-table-cell-padding-inline: var(--so-space-xs); }
	@media (forced-colors: active) { .data-table__eyebrow::before { background: Highlight; } }
	.data-table__paper { display: none; }
	@media print {
		:where(.data-table__sheet) :global(.data-table__screen) { display: none; }
		.data-table__paper { display: block; }
		:where(.data-table__paper) :global(.so-table__scroll) { break-inside: avoid; margin-block-end: var(--so-space-lg); }
		:where(.data-table__sheet) :global(.so-table__table:where(:has(th:nth-child(10)))) { table-layout: fixed; }
		:where(.data-table__sheet) :global(:where(.so-table__table:has(th:nth-child(5))) .so-table__cell) { font-size: var(--so-text-small-size); padding-inline: var(--so-space-2xs); }
		:where(.data-table__sheet) :global(:where(.so-table__table:has(th:nth-child(10))) .so-table__cell) { font-size: 0.8em; padding-inline: 0.125em; }
		:where(.data-table) :global(.so-table__cell) { white-space: normal; overflow-wrap: anywhere; }
	}
</style>
