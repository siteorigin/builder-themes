<script>
	/**
	 * Data table: named columns and rows of plain text.
	 *
	 * Each column's name is a header cell, so a screen reader announces it with every cell below it. With
	 * row headings on, the first column names its row the same way. A table wider than the screen scrolls
	 * sideways inside its own focusable region, so the page itself never does.
	 */
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Workshop timetable',
		lead = '',
		caption = 'Weekly workshops',
		table = { columns: [], rows: [] },
		rowHeaders = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const isEntry = (v) => !!v && typeof v === 'object';
	const columns = $derived((Array.isArray(table?.columns) ? table.columns : []).filter(isEntry));
	const rows = $derived((Array.isArray(table?.rows) ? table.rows : []).filter(isEntry));
	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	const cell = (row, column) => (isEntry(row.cells) ? text(row.cells[column.id]) : '');
	// The scrolling region is named by the caption, else the heading, so it is never an unnamed stop.
	const captionText = $derived(text(caption).trim());
	const headingText = $derived(text(heading).trim());
	const words = visitorText();
	const regionLabel = $derived(captionText ? undefined : headingText || words().tableRegion);
</script>

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<div class="so-table__inner">
		{#if eyebrow || headingText || lead}
			<div class="so-table__intro">
				{#if eyebrow}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				{#if headingText}<h2 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h2>{/if}
				{#if lead}<p data-so-text={so_text?.('lead')} class="so-table__lead">{lead}</p>{/if}
			</div>
		{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="so-table__scroll" role="region" tabindex="0" aria-labelledby={captionText ? uid + '-caption' : undefined} aria-label={regionLabel}>
			<table class="so-table__table">
				{#if captionText}<caption class="so-table__caption" id={uid + '-caption'}>{captionText}</caption>{/if}
				<thead>
					<tr>
						{#each columns as column}
							<th class="so-table__cell so-table__column-head" scope="col">{text(column.label)}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row}
						<tr>
							{#each columns as column, i}
								{#if rowHeaders && i === 0}
									<th class="so-table__cell so-table__row-head" scope="row">{cell(row, column)}</th>
								{:else}
									<td class="so-table__cell">{cell(row, column)}</td>
								{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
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
	}
	.so-table:where(.so-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.so-table:where(.so-table--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-table__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	.so-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 760px;
	}
	.so-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		line-height: var(--so-text-eyebrow-line-height);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.so-table--tone-inverse) .so-table__eyebrow {
		color: var(--so-color-accent);
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
		text-transform: var(--so-text-h2-transform, none);
	}
	.so-table__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.so-table--tone-inverse) .so-table__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* The table scrolls inside this box, which never grows wider than the section. */
	.so-table__scroll {
		max-width: 100%;
		min-width: 0;
		overflow-x: auto;
		overscroll-behavior-inline: contain;
	}
	.so-table__table {
		width: 100%;
		border-collapse: collapse;
	}
	.so-table__caption {
		caption-side: top;
		padding-block-end: var(--so-space-sm);
		text-align: start;
		font-weight: 600;
	}
	.so-table__cell {
		/* Columns keep a readable width and the table scrolls, rather than wrapping each word onto its own line. */
		min-width: 8em;
		padding-block: 0.8em;
		padding-inline: 1em;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		text-align: start;
		vertical-align: top;
		overflow-wrap: normal;
	}
	.so-table__cell:where(:first-child) {
		padding-inline-start: 0;
	}
	.so-table__row-head {
		font-weight: 600;
	}
	.so-table__column-head {
		border-block-end: 2px solid currentColor;
		font-size: 0.92em;
		font-weight: 600;
	}
</style>
