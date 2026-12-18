<script>
	/**
	 * Data table: a heading, supporting text and a table, its columns and rows of cells each a line of words that may be
	 * bold, italic or linked, on a section of its own.
	 *
	 * The table is the site's runtime Table: each column's name is a header cell, so a screen reader announces it with
	 * every cell below it; with row headings on, the first column names its row the same way and stays pinned at the
	 * region's start while the values scroll past. A column aligned to the end lines its figures up on their last
	 * digit, figures alone keep their own reading order on a right-to-left page, and a table wider than the screen
	 * scrolls sideways inside its own focusable region, so the page itself never does. That region is named by the
	 * caption, else the heading. Printed, every column is on the sheet.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Workshop timetable',
		headingLevel = 'h2',
		lead = '',
		caption = 'Class times, in local time',
		table,
		rowHeaders = false,
		shortLabels = false,
		density = 'default',
		tableStyle = 'default',
		highlightLast = false,
		highlightLastColumn = false,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasRows = $derived(table?.columns?.length && table?.rows?.length);
</script>

<section
	class={[
		'so-table', 'so-section',
		`so-table--tone-${variant_tone}`,
		`so-table--layout-${variant_layout}`,
		`so-table--style-${tableStyle}`,
		`so-table--density-${density}`,
		shortLabels && rowHeaders && table?.columns?.length > 1 && 'so-table--short',
		highlightLast && 'so-table--total',
		highlightLastColumn && table?.columns?.length > 1 && 'so-table--answers',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['so-table__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['so-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasRows || so_editing}
			<div class={['so-table__body', so_o?.body]}>
				<SoTable
					{table} {caption} {rowHeaders}
					label={String(heading ?? '').trim()}
					tableClass={so_o?.table}
					columnHeadClass={so_o?.columnHead}
					rowHeadClass={so_o?.rowHead}
					groupHeadClass={so_o?.groupHead}
					cellClass={so_o?.cell}
				/>
			</div>
		{/if}
	</div>
</section>

<style>
	/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
	.so-table {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.so-table:where(.so-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.so-table:where(.so-table--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The runtime Table paints pinned row headings on the tone's own ground in its own text colour, whichever theme's
	   stylesheet the site loads and whatever colours a placement gives the section. */
	.so-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.so-table:where(.so-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.so-table:where(.so-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	.so-table:where(:not(:has(.so-table__intro, .so-table__body))) {
		display: none;
	}
	.so-table__inner {
		--table-split: 4;
		container: timetable / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.so-table--layout-reading) .so-table__inner {
		max-width: var(--so-container-reading);
	}
	:where(.so-table--layout-centered) .so-table__intro {
		align-items: center;
		text-align: center;
		margin-inline: auto;
	}
	.so-table__body {
		min-width: 0;
	}
	/* Only the table scrolls. The introduction moves above it when its
	   share or the space left to read the table would be too small. */
	@media screen and (min-width: 1024px) {
		:where(.so-table--layout-split) .so-table__inner:where(:has(> .so-table__intro + .so-table__body)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--table-split) / 12) minmax(0, 1fr);
			align-items: start;
		}
	}
	@container timetable (width < 56rem) {
		.so-table__intro,
		.so-table__body {
			grid-column: 1 / -1;
		}
	}

	.so-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.so-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.so-table--tone-inverse) .so-table__eyebrow {
		color: var(--so-color-accent);
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.so-table__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.so-table__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.so-table--tone-inverse) .so-table__lead {
		color: var(--so-color-on-inverse);
	}

	/* Keep the same spacing in the scrolling and pinned columns, including
	   the runtime's smaller inset on phones and its larger one for group titles. */
	:where(.so-table--density-compact) .so-table__body {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	:where(.so-table--density-relaxed) .so-table__body {
		--so-table-cell-padding-block: var(--so-space-lg);
		--so-table-cell-padding-inline: var(--so-space-lg);
	}

	.so-table__body :global(:is(th, td)) {
		overflow-wrap: anywhere;
	}
	/* A column's name is a small label in the link color over the same hairline as the rows, as the price list is ruled
	   (REVIEW.md D14). Its first line starts with the table, so it stands level with the opening beside it. */
	.so-table__body :global(:is(thead th)) {
		padding-block-start: 0;
		border-block-end-width: 1px;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-eyebrow-line-height);
		color: var(--so-color-brand);
	}
	/* One line across the row, whatever color each cell's words are. */
	.so-table__body :global(:is(thead th, tbody td, tbody th:where([scope='row']))) {
		border-block-end-color: color-mix(in srgb, var(--so-table-pin-text) 14%, transparent);
	}
	:where(.so-table--tone-inverse) .so-table__body :global(:is(thead th)) {
		color: var(--so-color-accent);
	}
	/* A short name heads its row in the type of a list's names; the values sit on its baseline. */
	:where(.so-table--short) .so-table__body :global(:is(tbody th:where([scope='row']))) {
		font-family: var(--so-text-h3-family);
		/* Smaller in a phone's column, down to the values' size, so a long day still fits on one line. */
		font-size: min(var(--so-text-h3-size), max(1em, 6cqi));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		/* The column widens for a whole word, such as a day, before it breaks one. */
		overflow-wrap: break-word;
	}
	:where(.so-table--short) .so-table__body :global(:is(tbody th, tbody td)) {
		vertical-align: baseline;
	}
	:where(.so-table--answers) .so-table__body :global(:where(tbody td:not(:last-child))) {
		color: var(--so-color-muted);
	}
	:where(.so-table--answers.so-table--tone-inverse) .so-table__body :global(:where(tbody td:not(:last-child))) {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	:where(.so-table--style-grid) .so-table__body :global(:where(th + th, td + td, th + td)) {
		border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/* Tint the entire row, leaving the pinned cell's opaque backing in place.
	   Restart the rhythm at each group, skipping its heading. */
	:where(.so-table--style-striped) .so-table__body :global(:where(tbody tr:nth-child(even of :has(td, th[scope="row"])) > *)) {
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 5%, transparent);
	}
	:where(.so-table--total) .so-table__body :global(:where(tbody:last-child tr:last-child > :is(td, th[scope="row"]))) {
		font-weight: var(--so-text-button-weight);
		border-block-start: 2px solid currentColor;
	}

	/* A few letters or a number can give their space to the values. Follow the
	   runtime's 40% limit at high zoom so the pinned cell never covers them.
	   Keep normal column widths for wide tables. */
	@media screen {
		@scope (.so-table--short) {
			:scope :global(:where([role="region"])) {
				scroll-padding-inline-start: min(4.25em, 40%);
			}
			:scope :global(:where(tr > th[scope="row"], tr > th[scope="col"]:first-child)) {
				width: min(4.25em, 40cqi);
				min-width: min(4.25em, 40cqi);
				padding-inline-end: min(0.4em, 2cqi);
			}
			/* Three columns or fewer fit a phone, so nothing scrolls under the row headings and they need no edge. */
			:scope :global(:where(tr:has(> :last-child:nth-child(-n+3)) > th:first-child)) {
				border-inline-end: 0;
			}
			:scope :global(:where(tr:has(> :last-child:nth-child(-n+3)) > :not(:first-child))) {
				min-width: min(5.5em, 60cqi);
				padding-inline: min(var(--so-table-cell-padding-inline, 1em), 2cqi);
			}
		}
	}

	/* Keep all twelve columns on a narrow print page, including their insets. */
	@media print {
		/* On narrow paper let even a twelve-column row fit its largest letters.
		   Preserve the reader’s type size on wider sheets. */
		.so-table__body :global(:where(table:has(thead th:nth-child(9)))) {
			font-size: min(1em, max(0.5em, 5cqi));
		}
		.so-table__body :global(:is(th, td)) {
			padding-inline: min(0.5em, 0.75vw);
		}
	}
</style>
