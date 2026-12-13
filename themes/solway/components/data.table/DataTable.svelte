<script>
	/**
	 * A readable table: an eyebrow, a heading and supporting copy, then a table property drawn by the site's runtime
	 * Table, with an optional caption and the first column naming each row. Comfortable cells, hairline rules between
	 * rows and a quiet header, so a timetable or a list of fees reads like a printed sheet.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Session times and lengths',
		headingLevel = 'h2',
		lead = '',
		caption = '',
		table,
		rowHeaders = true,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_density = 'default',
		variant_rows = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Leave an empty grid in Edit only, even when its groups have names.
	const populated = $derived(table?.rows?.some((row) => !row.groupColumnId && table.columns?.some((column) =>
		row.cells?.[column.id]?.some((span) => has(span.text))
	)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// Tab can leave a partly visible link clipped at the edge of the scroll region.
	// Let the table's scroll padding reserve space for the pinned column.
	function revealLink(event) {
		const link = event.target;
		if (!link.matches('a:focus-visible')) return;
		requestAnimationFrame(() => {
			if (link.matches(':focus')) link.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' });
		});
	}
</script>

{#if populated || (headingLevel === 'h1' && has(heading)) || so_editing}
<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--layout-${variant_layout}`,
		`data-table--density-${variant_density}`, `data-table--rows-${variant_rows}`, so_o?.root, className]}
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
		{#if populated || so_editing}
			<SoTable {table} {caption} onfocusin={revealLink} label={has(heading) ? heading.trim() : ''} {rowHeaders}
				tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead}
				groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['data-table__note', so_o?.note]}>{note}</p>{/if}
		{/if}
	</div>
</section>
{/if}

<style>
	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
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
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) .data-table__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	:where(.data-table--layout-column) .data-table__inner {
		max-width: var(--so-container-reading);
	}
	.data-table__note {
		max-width: 27em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) .data-table__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.data-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.data-table:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	:where(.data-table__inner) :global(.so-table__column-head) {
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) :global(.so-table__column-head) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* The runtime owns column widths, sticky headings, touch targets and print. A
	   standalone link fills its cell. Links in sentences stay within their lines. */
	.data-table {
		min-width: 0;
		max-width: 100%;
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.data-table:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.data-table :global(th:where(.so-table__column-head)) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.data-table :global(:where(.so-table__cell)) {
		font-variant-numeric: tabular-nums;
	}
	/* The caption belongs to the region. Let it wrap at the edge of the column
	   and keep it there as day or fee columns pass beneath. */
	.data-table :global(:where(.so-table__scroll:has(.so-table__caption))) {
		container-type: inline-size;
	}
	:where(.data-table) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		width: 100cqi;
		max-width: 100cqi;
		overflow-wrap: anywhere;
	}
	.data-table :global(a:where(.so-table__cell-link)) {
		display: inline-block;
		align-content: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		max-width: 100%;
	}
	.data-table :global(:where(.so-table__scroll:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, currentColor);
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	.data-table :global(a:where(.so-table__cell-link:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	:where(.data-table--rows-banded) :global(:where(tbody tr:nth-child(even):not(.so-table__group-row))) :global(.so-table__cell) {
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 4%, transparent);
	}
	@media print {
		:where(.data-table) :global(.so-table__caption) {
			position: static;
			width: auto;
			max-width: none;
		}
	}
</style>
