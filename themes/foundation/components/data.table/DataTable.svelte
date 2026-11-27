<script>
	/**
	 * Data table: named columns and rows of plain text. Foundation theme code component.
	 *
	 * Each column's name is a header cell, so a screen reader announces it with every cell below it. With
	 * row headings on, the first column names its row the same way. A table wider than the screen scrolls
	 * sideways inside its own focusable region, so the page itself never does.
	 */
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = '',
		lead = '',
		caption = '',
		table = { columns: [], rows: [] },
		rowHeaders = false,
		variant = 'default',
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

<section class={['so-table', 'so-table--' + variant, className]}>
	<div class="so-table__inner">
		{#if eyebrow || headingText || lead}
			<div class="so-table__intro">
				{#if eyebrow}<p class="so-table__eyebrow">{eyebrow}</p>{/if}
				{#if headingText}<h2 class="so-table__heading">{heading}</h2>{/if}
				{#if lead}<p class="so-table__lead">{lead}</p>{/if}
			</div>
		{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="so-table__scroll" role="region" tabindex="0" aria-labelledby={captionText ? uid + '-caption' : undefined} aria-label={regionLabel}>
			<table class="so-table__table">
				{#if captionText}<caption id={uid + '-caption'}>{captionText}</caption>{/if}
				<thead>
					<tr>
						{#each columns as column}
							<th scope="col">{text(column.label)}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row}
						<tr>
							{#each columns as column, i}
								{#if rowHeaders && i === 0}
									<th scope="row">{cell(row, column)}</th>
								{:else}
									<td>{cell(row, column)}</td>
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
	.so-table--muted {
		background: var(--so-color-surface-alt);
	}
	.so-table--inverse {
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
	.so-table--inverse .so-table__eyebrow {
		color: var(--so-color-accent);
	}
	.so-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
	}
	.so-table__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	.so-table--inverse .so-table__lead {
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
	.so-table__table caption {
		caption-side: top;
		padding-block-end: var(--so-space-sm);
		text-align: start;
		font-weight: 600;
	}
	.so-table__table th,
	.so-table__table td {
		/* Columns keep a readable width and the table scrolls, rather than wrapping each word onto its own line. */
		min-width: 8em;
		padding: 0.8em 1em;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		text-align: start;
		vertical-align: top;
		overflow-wrap: normal;
	}
	.so-table__table th:first-child,
	.so-table__table td:first-child {
		padding-inline-start: 0;
	}
	.so-table__table th {
		font-weight: 600;
	}
	.so-table__table thead th {
		border-block-end: 2px solid currentColor;
		font-size: 0.92em;
	}
</style>
