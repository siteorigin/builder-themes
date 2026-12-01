<script>
	/**
	 * Data table: named columns and rows of cells, each a line of words that may be bold, italic or linked.
	 *
	 * Each column's name is a header cell, so a screen reader announces it with every cell below it. With
	 * row headings on, the first column names its row the same way. A column aligned to the end lines its
	 * figures up on their last digit, every digit the same width. A table wider than the screen scrolls
	 * sideways inside its own focusable region, so the page itself never does. With row headings on, they stay
	 * pinned at the region's start while the values scroll past, so a visitor always sees which row they are reading.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Workshop timetable',
		headingLevel = 'h2',
		lead = '',
		caption = 'Weekly workshops',
		table,
		rowHeaders = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const isEntry = (v) => !!v && typeof v === 'object';
	const columns = $derived((Array.isArray(table?.columns) ? table.columns : []).filter(isEntry));
	const rows = $derived((Array.isArray(table?.rows) ? table.rows : []).filter(isEntry));
	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	// A cell's spans ({ text, strong?, em?, link? }); plain text reads as its words.
	const cell = (row, column) => {
		const v = isEntry(row.cells) ? row.cells[column.id] : undefined;
		if (Array.isArray(v)) return v.filter((s) => isEntry(s) && typeof s.text === 'string');
		const words = text(v);
		return words ? [{ text: words }] : [];
	};
	// Figures (a phone number, a time, a price: digits and no letter) take their own direction, left to right unless a
	// right-to-left mark sets it, so in a right-to-left cell their groups no longer run backwards (+961 1 555 0142 as
	// 0142 555 1 961+). The cell keeps the page's direction, so its column still lines up. Words, symbols alone (an
	// arrow between marks) and links, which order their own text, read in the page's direction.
	const figures = (words) => /\p{Nd}/u.test(words) && !/\p{L}/u.test(words);
	const plainFigures = (spans) => !spans.some((s) => s.link) && figures(spans.map((s) => s.text).join(''));
	// Where a column's header and cells sit: start (the default), center or end.
	const aligned = (column) => (column.align === 'end' ? 'so-table__cell--end' : column.align === 'center' ? 'so-table__cell--center' : undefined);
	// The scrolling region is named by the caption, else the heading, so it is never an unnamed stop.
	const captionText = $derived(text(caption).trim());
	const headingText = $derived(text(heading).trim());
	const words = visitorText();
	const regionLabel = $derived(captionText ? undefined : headingText || words().tableRegion);
	// A table of row headings alone has nothing to scroll past them, so only a wider one pins them.
	const pinned = $derived(rowHeaders && columns.length > 1);
</script>

{#snippet marked(s)}{#if s.strong && s.em}<strong><em>{s.text}</em></strong>{:else if s.strong}<strong>{s.text}</strong>{:else if s.em}<em>{s.text}</em>{:else}{s.text}{/if}{/snippet}
{#snippet spans(row, column)}{#each cell(row, column) as s, k (k)}{#if s.link}<SoLink link={s.link} appearance="link">{@render marked(s)}</SoLink>{:else}{@render marked(s)}{/if}{/each}{/snippet}
{#snippet content(row, column)}{#if plainFigures(cell(row, column))}<bdi>{@render spans(row, column)}</bdi>{:else}{@render spans(row, column)}{/if}{/snippet}

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="so-table__inner">
		{#if eyebrow || headingText || lead}
			<div class="so-table__intro">
				{#if eyebrow}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if headingText}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class="so-table__heading">{heading}</h2>
					{/if}
				{/if}
				{#if lead}<p data-so-text={so_text?.('lead')} class="so-table__lead">{lead}</p>{/if}
			</div>
		{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class={['so-table__scroll', pinned && 'so-table__scroll--pinned']} style:--so-table-columns={pinned ? columns.length : undefined} role="region" tabindex="0" aria-labelledby={captionText ? uid + '-caption' : undefined} aria-label={regionLabel}>
			<table class="so-table__table">
				{#if captionText}<caption class="so-table__caption" id={uid + '-caption'}>{captionText}</caption>{/if}
				<thead>
					<tr>
						{#each columns as column}
							<th class={['so-table__cell', 'so-table__column-head', aligned(column)]} scope="col">{#if figures(text(column.label))}<bdi>{text(column.label)}</bdi>{:else}{text(column.label)}{/if}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row}
						<tr>
							{#each columns as column, i}
								{#if rowHeaders && i === 0}
									<th class={['so-table__cell', 'so-table__row-head', aligned(column)]} scope="row">{@render content(row, column)}</th>
								{:else}
									<td class={['so-table__cell', aligned(column)]}>{@render content(row, column)}</td>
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
	.so-table__cell:where(.so-table__cell--center) {
		text-align: center;
	}
	/* Prices, times and other figures: each digit the same width, so a column of them lines up on its last digit. */
	.so-table__cell:where(.so-table__cell--end) {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}
	.so-table__row-head {
		font-weight: 600;
	}
	.so-table__column-head {
		border-block-end: 2px solid currentColor;
		font-size: 0.92em;
		font-weight: 600;
	}
	/* Printed, every column is on the sheet whatever the visitor had scrolled to: the region stops scrolling, and the
	   columns share the sheet's width, a long word breaking rather than running off its edge. Each row stays whole, and
	   the column names repeat at the top of each sheet. */
	/* With row headings on, the first column (its heading and each row's) stays at the region's start while the values
	   scroll beneath it, on a ground of its own: the section's tone, never see-through, with an edge the values pass
	   under. It takes at most two fifths of the region, a long name wrapping inside it, and every other column at most
	   three fifths, so a value scrolled to the end is never hidden beneath the headings, on a phone or at enlarged text.
	   The rules are screen only: printed, the table lays out as it always has. */
	@media screen {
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
		/* The region measures itself for the widths below, which hides the table's own width from a container that
		   sizes to its content (a horizontal stack): it asks for each column's least width instead, as before. */
		.so-table__scroll--pinned {
			container-type: inline-size;
			/* A link or other stop in a cell that Tab reaches scrolls clear of the headings, never under them. */
			scroll-padding-inline-start: min(8em, 40%);
			contain-intrinsic-inline-size: calc(var(--so-table-columns, 3) * 8em);
		}
		/* Separate borders, so the pinned cells carry their own as they stay put. */
		.so-table__scroll--pinned .so-table__table {
			border-collapse: separate;
			border-spacing: 0;
		}
		/* The padding gives way in a narrow region, and there a value longer than its column's share breaks rather than
		   sliding under the headings. A wider region has room for any value beside them, so its words stay whole. */
		.so-table__scroll--pinned .so-table__cell {
			min-width: min(8em, 60cqi);
			padding-inline: min(1em, 4cqi);
		}
		@container (max-width: 40em) {
			.so-table__scroll--pinned .so-table__cell {
				overflow-wrap: anywhere;
			}
		}
		.so-table__scroll--pinned .so-table__cell:where(:first-child) {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
			/* Tables give a column no more than its cells' least width once it scrolls, so these set it outright. */
			width: min(8em, 40cqi);
			min-width: min(8em, 40cqi);
			max-width: 40cqi;
			padding-inline: 0 min(0.75em, 3cqi);
			overflow-wrap: anywhere;
			border-inline-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
			/* The tone's colour over the page's own canvas, so a see-through theme colour never lets values show through. */
			background: linear-gradient(var(--so-table-pin-fill), var(--so-table-pin-fill)) Canvas;
			color: var(--so-table-pin-text);
		}
	}
	@media screen and (forced-colors: active) {
		.so-table__scroll--pinned .so-table__cell:where(:first-child) {
			background: Canvas;
			color: CanvasText;
			border-inline-end-color: CanvasText;
		}
	}

	@media print {
		.so-table__scroll {
			overflow: visible;
		}
		.so-table__cell {
			min-width: 0;
			padding-inline: 0.5em;
			overflow-wrap: anywhere;
		}
		.so-table__table tr {
			break-inside: avoid;
		}
	}
</style>
