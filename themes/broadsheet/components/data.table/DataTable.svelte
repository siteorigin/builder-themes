<script>
	/**
	 * Broadsheet's plain newspaper table: the kicker and heading on one start edge, the caption over the table in the
	 * label face, column names in small capitals over a full-ink line, then the rows parted by hairlines, every figure in
	 * tabular Libre Franklin so a column of them lines up (REVIEW.md D38). A row with only its first cell filled can also serve as a
	 * group's label: it takes extra space above it and the small capitals. A last row set in bold is the table's total: a
	 * full-ink line over it parts it from the group above. After a space the supporting text closes the table as its
	 * source line, in small italic print.
	 *
	 * The table is the site's runtime Table: each column's name is a header cell, so a screen reader announces it with
	 * every cell below it; with row headings on, the first column names its row the same way and stays pinned at the
	 * region's start while the values scroll past. A column aligned to the end lines its figures up on their last digit,
	 * and a table wider than the screen scrolls sideways inside its own focusable region, named by the caption, else
	 * the heading. An arrow at the end of the caption indicates columns beyond the visible area.
	 */
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'What goes into an issue',
		headingLevel = 'h2',
		lead = 'Source: the contents pages of issues 12 to 14. A piece that runs in two parts is counted once.',
		caption = 'Pieces in each issue, by department',
		table,
		rowHeaders = true,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_stress = 'none',
		variant_density = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	const headingText = $derived(text(heading).trim());
	/** How many columns the table has, so a narrow table keeps a narrow measure instead of spreading across the page. */
	const columns = $derived(Array.isArray(table?.columns) ? table.columns.length : 0);

	// Numeric cells stay together unless a single value would crowd out a mobile table’s pinned column.
	const wideValues = $derived(table?.columns?.slice(1).some(({ id, label }) => {
		const long = (v) => /\S{14}/u.test(v);
		return long(label) || table.rows?.some(({ cells }) => {
			const value = cells?.[id];
			return long(Array.isArray(value) ? value.map((span) => span.text).join('') : value);
		});
	}));
	const margin = $derived(variant_layout === 'margin' && (has(eyebrow) || headingText || has(lead)));

	const uid = $props.id();
	const moreId = `${uid}-more`;
	const words = visitorText();
	const textLang = visitorTextLang();
	// The Table runtime shades each edge that still has columns past it. Give the same information in words
	// when the region takes focus. Scroll offsets count down from zero on right-to-left pages.
	let scrolls = $state(false);
	let atEnd = $state(false);
	function watchScroll(region) {
		const check = () => {
			const left = region.scrollWidth - region.clientWidth;
			scrolls = left > 1;
			atEnd = left - Math.abs(region.scrollLeft) <= 1;
		};
		const observer = new ResizeObserver(check);
		observer.observe(region);
		if (region.firstElementChild) observer.observe(region.firstElementChild);
		region.addEventListener('scroll', check, { passive: true });
		check();
		return () => {
			observer.disconnect();
			region.removeEventListener('scroll', check);
		};
	}
</script>

<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--layout-${variant_layout}`, `data-table--stress-${variant_stress}`, `data-table--density-${variant_density}`, margin && 'data-table--rail', wideValues && 'data-table--wide-values', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--data-table-columns={columns === 4 ? 5 : columns || undefined}
>
	<div class={['data-table__inner', so_o?.container]}>
		{#if has(eyebrow) || headingText}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['data-table__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if headingText}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		<div class="data-table__body">
			<div class={['data-table__frame', scrolls && !atEnd && 'data-table__frame--more', !scrolls && 'data-table__frame--fits', scrolls && !has(caption) && 'data-table__frame--bare']}>
				{#if scrolls}<span id={moreId} class="so-visually-hidden" lang={textLang('tableScroll')}>{words().tableScroll}</span>{/if}
				<span class="data-table__more" aria-hidden="true"><SoIcon name="arrow-right" class="data-table__more-icon" /></span>
				<SoTable {table} {caption} label={headingText} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} class="data-table__region" aria-describedby={scrolls ? moreId : undefined} {@attach watchScroll} />
			</div>
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__source', so_o?.lead]}>{lead}</p>{/if}
		</div>
	</div>
</section>

<style>
	/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
	.data-table {
		align-content: center;
		min-width: 0;
		max-width: 100%;
		container: data-table / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* The runtime Table's cells: even rows, a gutter between columns. */
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-lg);
		/* Pinned row headings sit on the tone's own ground in its own ink, whichever theme's stylesheet the site loads. */
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.data-table:where(.data-table--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	/* On a phone the columns sit closer, so a compact table of four fits the screen. */
	@media (max-width: 767.98px) {
		.data-table {
			--so-table-cell-padding-inline: var(--so-space-xs);
		}
	}

	.data-table:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.data-table__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.data-table__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.data-table__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	/* The table keeps a measure for its columns (room for the row names, then a figure's width and its gutters for each
	 * column after), never wider than the page. Four columns take the measure of five, so two tables that follow one
	 * another keep the same edges. */
	.data-table__body {
		min-width: 0;
		max-width: min(100%, calc(18rem + (var(--data-table-columns, 5) - 1) * 9rem));
	}
	/* From tablet width the opening centres on the masthead's axis and the table stands under it as one bounded block;
	 * the figures and the source line keep the block's start edge. A phone keeps one start edge. */
	@media (min-width: 768px) {
		.data-table__intro {
			display: grid;
			justify-items: center;
			text-align: center;
		}
		.data-table__body {
			justify-self: center;
			width: 100%;
		}
	}

	/* The runtime Table's parts. Its caption is the table's title in the label face. */
	:where(.data-table__body) :global(.so-table__caption) {
		padding-block-end: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	/* Every cell in tabular Libre Franklin, a row's name as plain as its figures, under a hairline. The rows below that
	 * differ (the first, a group's label, the total, the last) swap the line and the face through the cell's own custom
	 * properties. */
	/* design-lint-allow selector-weight: the runtime Table rules off every cell at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
	:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell) {
		border-block-start: var(--data-table-line, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		border-block-end: var(--data-table-end-line, 0);
		font-family: var(--data-table-cell-family, var(--so-text-small-family));
		font-size: var(--data-table-cell-size, var(--so-text-small-size));
		line-height: var(--data-table-cell-line-height, var(--so-text-small-line-height));
		font-weight: var(--data-table-cell-weight, var(--so-text-small-weight));
		letter-spacing: var(--data-table-cell-tracking, var(--so-text-small-tracking));
		text-transform: var(--data-table-cell-transform, var(--so-text-small-transform, none));
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* The last column ends where the lines do. */
	/* design-lint-allow selector-weight: the runtime Table pads its cells at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
	:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:last-child:not(:first-child))) {
		padding-inline-end: 0;
	}
	/* The column names in small capitals over a full-ink line. */
	/* design-lint-allow selector-weight: the runtime Table sets its column names' size, weight and heavy rule at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
	:where(.data-table__body) :global(.so-table__column-head.so-table__column-head.so-table__column-head) {
		padding-block-end: var(--so-space-sm);
		border-block-start: 0;
		border-block-end: 1px solid currentColor;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		vertical-align: bottom;
	}
	/* The table closes on a hairline, unless it closes on its total. */
	:where(.data-table__body) :global(:where(tbody > tr:last-child) > .so-table__cell) {
		--data-table-end-line: 1px solid color-mix(in srgb, var(--so-table-pin-text) 20%, transparent);
	}
	/* The total: a last row whose first and last cells are in bold, under a full-ink line. */
	:where(.data-table__body) :global(:where(tbody > tr:last-child:has(> :first-child strong):has(> :last-child strong)) > .so-table__cell) {
		--data-table-line: 1px solid currentColor;
		--data-table-end-line: 0;
	}
	/* A group's label: a row with only its first cell filled takes extra space above it and the small capitals, with no
	 * line between it and its first row. */
	:where(.data-table__body) :global(:where(tbody > tr:is(.so-table__group-row, :has(> :nth-child(2)):not(:has(> :not(:first-child):not(:empty))))) > .so-table__cell) {
		--so-table-cell-padding-block: var(--so-space-xl) var(--so-space-2xs);
		--data-table-cell-weight: var(--so-text-eyebrow-weight);
		--data-table-cell-family: var(--so-text-eyebrow-family);
		--data-table-cell-size: var(--so-text-eyebrow-size);
		--data-table-cell-line-height: var(--so-text-eyebrow-line-height);
		--data-table-cell-tracking: var(--so-text-eyebrow-tracking);
		--data-table-cell-transform: var(--so-text-eyebrow-transform, none);
		vertical-align: bottom;
	}
	:where(.data-table__body) :global(:where(tbody > tr:first-child:has(> :nth-child(2)):not(:has(> :not(:first-child):not(:empty)))) > .so-table__cell) {
		--so-table-cell-padding-block: var(--so-space-lg) var(--so-space-2xs);
	}
	:where(.data-table__body) :global(:where(tbody > tr:has(> :nth-child(2)):not(:has(> :not(:first-child):not(:empty))) + tr) > .so-table__cell) {
		--data-table-line: 0;
	}
	/* Last column stressed: the newest figures in the headline face, a size that is read before the rest of the row. */
	:where(.data-table--stress-last .data-table__body) :global(:where(tbody > tr) > .so-table__cell:where(:last-child:not(:first-child))) {
		--data-table-cell-family: var(--so-text-h3-family);
		--data-table-cell-size: var(--so-text-story-size, var(--so-text-h3-size));
		--data-table-cell-line-height: 1.1;
		--data-table-cell-weight: var(--so-text-h3-weight);
		--data-table-cell-tracking: var(--so-text-h3-tracking);
		--data-table-line: 1px solid color-mix(in srgb, var(--so-table-pin-text) 20%, transparent);
		color: var(--so-color-brand);
		white-space: nowrap;
	}
	/* Every cell of a row stands on the large figure's baseline, and the column is as wide as its figures. */
	:where(.data-table--stress-last .data-table__body) :global(:where(tbody > tr) > .so-table__cell) {
		vertical-align: baseline;
	}
	@media (min-width: 768px) {
		:where(.data-table--stress-last .data-table__body) :global(:where(tr) > .so-table__cell:where(:last-child:not(:first-child))) {
			width: 11rem;
		}
	}
	:where(.data-table--stress-last.data-table--tone-inverse .data-table__body) :global(:where(tbody > tr) > .so-table__cell:where(:last-child:not(:first-child))) {
		color: var(--so-color-accent);
	}
	/* Keep a figure and its unit whole while there is room for them beside a pinned row heading. */
	/* design-lint-allow selector-weight: the runtime Table lets any cell break anywhere at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
	:where(.data-table__body) :global(:where(tbody > tr) > .so-table__cell.so-table__cell.so-table__cell--end) {
		white-space: nowrap;
		overflow-wrap: normal;
	}
	/* A native group heading spans all the columns. Its own start padding must be one length. */
	:where(.data-table__body) :global(.so-table__group-head) {
		--so-table-cell-padding-block: var(--so-space-md);
	}
	:where(.data-table__body) :global(:where(.so-table__group-row + tr) > .so-table__cell) {
		--data-table-line: 0;
	}
	/* First row stressed: the row the table is about, its name and its figures in the headline face; the rest stay small.
	 * A group's label is not such a row and keeps its small capitals. */
	:where(.data-table--stress-first .data-table__body) :global(:where(tbody > tr:nth-child(1 of :has(> :not(:first-child):not(:empty)))) > .so-table__cell) {
		--so-table-cell-padding-block: var(--so-space-md);
		--data-table-cell-family: var(--so-text-h3-family);
		--data-table-cell-size: var(--so-text-story-size, var(--so-text-h3-size));
		--data-table-cell-line-height: 1.1;
		--data-table-cell-weight: var(--so-text-h3-weight);
		--data-table-cell-tracking: var(--so-text-h3-tracking);
		vertical-align: baseline;
		color: var(--so-color-brand);
	}
	/* The large figures set the columns. Keep the headings above them wide enough for short words. */
	/* design-lint-allow selector-weight: reset the runtime’s 8em minimum on columns of figures. */
	:where(.data-table--stress-first .data-table__body) :global(:where(tr) > .so-table__cell.so-table__cell.so-table__cell:where(:not(:first-child))) {
		min-width: 0;
		overflow-wrap: normal;
	}
	/* Beside its notes on a small desktop the table has the least room for its columns, so they stand closer. */
	@media (min-width: 1024px) and (max-width: 1279.98px) {
		.data-table:where(.data-table--layout-margin.data-table--stress-first) {
			--so-table-cell-padding-inline: var(--so-space-sm);
		}
	}
	/* On the narrowest phones a large column steps down too. */
	@media (max-width: 379.98px) {
		:where(.data-table--stress-last .data-table__body) :global(:where(tbody > tr) > .so-table__cell:where(:last-child:not(:first-child))) {
			--data-table-cell-size: var(--so-text-body-size);
		}
	}
	/* On the narrowest phones the large row steps down, so four short figures stay on the screen. */
	@media (max-width: 379.98px) {
		:where(.data-table--stress-first .data-table__body) :global(:where(tbody > tr:nth-child(1 of :has(> :not(:first-child):not(:empty)))) > .so-table__cell) {
			--data-table-cell-size: var(--so-text-body-size);
		}
	}
	:where(.data-table--stress-first.data-table--tone-inverse .data-table__body) :global(:where(tbody > tr:nth-child(1 of :has(> :not(:first-child):not(:empty)))) > .so-table__cell) {
		color: var(--so-color-accent);
	}
	/* The first row stands under the column names' own line. */
	:where(.data-table__body) :global(:where(tbody > tr:first-child) > .so-table__cell) {
		--data-table-line: 0;
	}
	/* A long name can wrap inside the pinned column. Leave room beside it for the values, even at large type. */
	@media (min-width: 768px) {
		/* design-lint-allow selector-weight: the Table runtime sets its pinned cells’ widths at its own class and scope. Only their measure changes. */
		:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:first-child:not(.so-table__group-head))) {
			width: auto;
			max-width: 40cqi;
			overflow-wrap: anywhere;
		}
	}

	/* On a phone a short heading can wrap between words. Leave up to two fifths for the names. */
	@media (max-width: 767.98px) {
		/* design-lint-allow selector-weight: the runtime Table gives every column a least width at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
		:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:not(:first-child))) {
			min-width: 0;
			overflow-wrap: normal;
		}
		/* design-lint-allow selector-weight: as above, for the pinned row headings' fixed share */
		:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:first-child:not(.so-table__group-head))) {
			width: min(8.5rem, 40cqi);
			min-width: min(8.5em, 40cqi);
			max-width: 40cqi;
			overflow-wrap: anywhere;
		}
		:where(.data-table__body) :global(.so-table__cell--end) {
			--so-table-cell-padding-inline: var(--so-space-2xs);
		}
	}
	/* The region can be much narrower than the window in a sidebar or at high text zoom. */
	@container (max-width: 17rem) {
		/* design-lint-allow selector-weight: only the table’s own least width and line wrapping in a very narrow column. */
		:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:not(:first-child))) {
			white-space: normal;
			min-width: min(5em, 55cqi);
			max-width: 58cqi;
			overflow-wrap: anywhere;
		}
	}
	/* A value wider than the space beside the pinned labels still has to be readable. Long identifiers and
	   extended amounts can break here. Short figures and the words in ordinary column headings stay whole. */
	/* design-lint-allow selector-weight: the Table runtime sets overflow-wrap and the minimum cell width. This only narrows oversized data. */
	:where(.data-table--wide-values .data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell:where(:not(:first-child))) {
		white-space: normal;
		min-width: min(9em, 55cqi);
		max-width: 58cqi;
		overflow-wrap: anywhere;
	}
	/* The pinned row headings' divider draws only while the values actually scroll beneath them, at every width. */
	/* design-lint-allow selector-weight: the runtime Table edges its pinned row headings at its own class and scope (two classes, and it loads after the section's styles); allow the component’s defaults to take precedence while leaving placement overrides intact */
	:where(.data-table__frame--fits) :global(.so-table__cell.so-table__cell.so-table__cell:where(:first-child:not(.so-table__group-head))) {
		border-inline-end: 0;
	}
	/* The caption stays on screen at the region's start while a wide table scrolls beneath it. */
	:where(.data-table__body) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		max-inline-size: 100cqi;
	}
	:where(.data-table__body) :global(.so-table__cell-link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-inline-size: 100%;
	}
	/* The arrow sits beside the caption, or above the headings on a table with no caption. */
	.data-table__frame {
		position: relative;
		min-width: 0;
		container-type: inline-size;
	}
	.data-table__frame:where(.data-table__frame--bare) {
		padding-block-start: calc(1.25rem + var(--so-space-2xs));
	}
	.data-table__more {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		z-index: 2;
		display: flex;
		padding-inline-start: var(--so-space-2xs);
		pointer-events: none;
		visibility: hidden;
		color: var(--so-color-brand);
		background-color: var(--so-table-pin-fill);
	}
	.data-table__more:where(.data-table__frame--more > *) {
		visibility: visible;
	}
	:where(.data-table--tone-inverse) .data-table__more {
		color: var(--so-color-accent);
	}
	:where(.data-table__more) :global(.data-table__more-icon) {
		inline-size: 1.25rem;
		block-size: 1.25rem;
	}
	:where(.data-table__more) :global(.data-table__more-icon:where(:dir(rtl))) {
		scale: -1 1;
	}
	/* The caption keeps clear of the arrow. */
	:where(.data-table__body) :global(:where(.data-table__frame) .so-table__caption) {
		padding-inline-end: var(--so-space-xl);
	}
	@media print {
		/* Keep even the last amount and a pinned row heading within the printed sheet. */
		/* design-lint-allow selector-weight: match the runtime cells and undo screen-only sizing for print. */
		:where(.data-table__body) :global(.so-table__cell.so-table__cell.so-table__cell) {
			inline-size: auto;
			min-inline-size: 0;
			max-inline-size: none;
			overflow-wrap: anywhere;
			white-space: normal;
			padding-inline: min(0.5em, 12cqi / var(--so-table-columns, 3));
		}
		.data-table__frame {
			padding-block-start: 0;
		}
		.data-table__more {
			display: none;
		}
	}

	/* The source line closes the table after a space, as small italic print on its start edge, as wide as the table it
	   notes (REVIEW.md D4). */
	.data-table__source {
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.data-table--tone-inverse) .data-table__source {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* Notes in the margin, from desktop: the heading and the source stand in a narrow start column, the table takes the
	 * rest of the page beside them, so a run of tables keeps one pair of edges and its sources are read beside the
	 * figures they vouch for. */
	@container data-table (min-width: 56rem) {
		.data-table__inner:where(.data-table--rail *) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-md);
			align-items: start;
		}
		.data-table__intro:where(.data-table--rail *) {
			grid-area: 1 / 1;
			justify-items: start;
			text-align: start;
		}
		.data-table__body:where(.data-table--rail *) {
			display: contents;
		}
		.data-table__frame:where(.data-table--rail *) {
			grid-area: 1 / 2 / span 2;
			min-width: 0;
		}
		.data-table__source:where(.data-table--rail *) {
			grid-area: 2 / 1;
			margin-block-start: 0;
		}
		.data-table__source:where(.data-table--rail .data-table__inner:not(:has(.data-table__intro)) *) {
			grid-row: 1;
		}
	}
</style>
