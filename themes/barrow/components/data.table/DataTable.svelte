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
	 *
	 * Two layouts make the table the page's own picture:
	 * - Large column headings: what is being chosen between (sizes, methods) stands across the page as its largest type,
	 *   its figures under it, and the whole column lights up under the pointer or a tap.
	 * - Marked grid: which has what. A cell of bold words alone is drawn as a solid disc, its words still read aloud; an
	 *   empty cell stays empty, so the pattern is the answer. Italics in a row's heading are its second name, under it.
	 *   On a phone the column names stand on end, so eight fit across.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'A table with named columns',
		headingLevel = 'h2',
		lead = '',
		caption = 'What the table lists',
		table,
		rowHeaders = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	const headingText = $derived(text(heading).trim());
	// The large layouts size themselves by what they hold: how many columns share the width, and the longest word over one.
	const names = $derived((Array.isArray(table?.columns) ? table.columns : []).slice(1).map((c) => text(c?.label)));
	const longest = $derived(Math.max(2, ...names.flatMap((name) => name.split(/[\s\u00ad-]+/).map((word) => [...word].length))));
	const empty = $derived(!Array.isArray(table?.rows) || table.rows.length === 0);
</script>

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, `so-table--layout-${variant_layout}`, empty && 'so-table--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-table__inner', so_o?.container]}>
		{#if eyebrow || headingText || lead}
			<div class={['so-table__intro', so_o?.intro]}>
				{#if eyebrow}<p data-so-text={so_text?.('eyebrow')} class="so-table__eyebrow">{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if headingText}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if lead}<p data-so-text={so_text?.('lead')} class={['so-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="so-table__region" style:--sheet-columns={Math.max(1, names.length)} style:--sheet-longest={longest}>
			<SoTable {table} {caption} label={headingText} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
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
	.so-table:where(.so-table--tone-campaign) {
		--so-table-pin-fill: var(--so-color-campaign, var(--so-color-surface-alt));
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	:where(.so-table--tone-campaign) .so-table__lead {
		color: inherit;
	}
	.so-table:where(.so-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	/* The Container part: how large the column headings stand and how wide the first column is, in the two large layouts,
	   100 being as drawn. */
	.so-table__inner {
		--sheet-head: 100;
		--sheet-first: 100;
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
		gap: var(--so-space-xs);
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
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		.so-table__lead {
			margin-block-start: var(--so-space-md);
		}
	}
	:where(.so-table--tone-inverse) .so-table__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Barrow's tables are reference sheets a shopper reads across (a size chart, a brew ratio): held to a reading
	   width under their heading, so a row's figures sit close to its name instead of spread across the page. */
	.so-table__inner {
		display: grid;
		grid-template-columns: minmax(0, 52rem);
		container-type: inline-size;
	}
	/* A caption is read before the columns are scrolled: it wraps to the width that shows and stays at the start. */
	:where(.so-table__inner) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		max-inline-size: 100cqi;
	}
	/* A table with no rows yet is left off the published page; its heading and text stay. */
	.so-table__region {
		min-inline-size: 0;
	}
	:global(:where(html:not([data-so-editing]))) .so-table__region:where(.so-table--empty *) {
		display: none;
	}
	/* Five columns or more is a comparison read across the page, not a reference sheet: it takes the section's content
	   width before it scrolls, and its heading keeps its own reading measure. */
	/* A word is never cut to fit its column: the columns share the width by their longest words. */
	.so-table__region :global(:is(th, td)) {
		overflow-wrap: break-word;
	}
	.so-table__inner:where(:has(:global(.so-table__column-head:nth-child(5)))) {
		grid-template-columns: minmax(0, 1fr);
	}
	/* On a phone a sheet of four columns or fewer fits the screen: smaller, closer, its words wrapping whole, so the last
	   column (a care note, a time) is read without scrolling. A wider comparison still scrolls. */
	@media screen and (max-width: 767.98px) {
		.so-table__region {
			--so-table-cell-padding-block: 0.6rem;
			--so-table-cell-padding-inline: 0.35rem;
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.so-table__region :global(:is(th, td):where(table:not(:has(th:nth-child(5))) *)) {
			width: auto;
			min-width: 0;
			overflow-wrap: break-word;
		}
	}

	/* ---- Large column headings, and the Marked grid ---- */
	.so-table__inner:where(.so-table--layout-run *, .so-table--layout-marks *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.so-table__intro:where(.so-table--layout-run *, .so-table--layout-marks *) {
		max-width: none;
	}
	.so-table__lead:where(.so-table--layout-run *, .so-table--layout-marks *) {
		max-width: 34em;
	}
	.so-table__heading:where(.so-table--layout-run *, .so-table--layout-marks *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	/* The caption names the table for a screen reader; here the heading over it already does for the eye. */
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *) :global(caption) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *) :global(table) {
		table-layout: fixed;
	}
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *) :global(:is(th, td)) {
		width: auto;
		min-width: 0;
		padding-inline: 0 0.3em;
		overflow-wrap: break-word;
		vertical-align: baseline;
	}
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *) :global(:is(th, td):where(:first-child)) {
		max-width: none;
		border-inline-end: 0;
	}
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *) :global(:is(th, td):where(:first-child)::after) {
		content: none;
	}

	/* The headings take their size from the width each column has, so five sizes fill a phone as they fill a desktop. */
	.so-table__region:where(.so-table--layout-run *) {
		--sheet-size: calc(min((100cqi - 17cqi * var(--sheet-first) / 100) / (var(--sheet-columns) * var(--sheet-longest) * 0.88), 9rem) * var(--sheet-head) / 100);
		--so-table-cell-padding-block: 0.65em;
		font-size: clamp(calc(var(--so-text-body-size) * 1.06), 2.2cqi, calc(var(--so-text-body-size) * 1.75));
		line-height: 1.2;
	}
	.so-table__region:where(.so-table--layout-run *) :global(:is(th, td)) {
		text-align: start;
		padding-inline-start: 0.35em;
		font-variant-numeric: tabular-nums;
	}
	.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:first-child)) {
		width: calc(17% * var(--sheet-first) / 100);
		padding-inline: 0;
		font-size: clamp(calc(var(--so-text-body-size) * 0.82), 1.5cqi, calc(var(--so-text-body-size) * 1.25));
		font-weight: 400;
	}
	.so-table__region:where(.so-table--layout-run *) :global(th:where(thead *)) {
		font-weight: 400;
		padding-block: 0 0.12em;
		border-block-end-width: 1px;
		line-height: 1;
	}
	.so-table__region:where(.so-table--layout-run *) :global(th:where(thead *):where(:not(:first-child))) {
		padding-inline: 0.05em 0;
		font-family: var(--so-text-display-family);
		font-size: var(--sheet-size);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: normal;
	}
	.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:not(:first-child))) {
		transition: background-color 160ms ease, color 160ms ease;
	}
	/* The pointer lights up the whole column it is in: one size, read down. */
	@media (hover: hover) {
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(2):hover))) :global(:is(th, td):where(:nth-child(2))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(3):hover))) :global(:is(th, td):where(:nth-child(3))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(4):hover))) :global(:is(th, td):where(:nth-child(4))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(5):hover))) :global(:is(th, td):where(:nth-child(5))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(6):hover))) :global(:is(th, td):where(:nth-child(6))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(7):hover))) :global(:is(th, td):where(:nth-child(7))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(8):hover))) :global(:is(th, td):where(:nth-child(8))),
		.so-table__region:where(.so-table--layout-run *):where(:has(:global(:is(th, td):nth-child(9):hover))) :global(:is(th, td):where(:nth-child(9))) {
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:not(:first-child))) {
			transition: none;
		}
	}

	@media screen and (max-width: 767.98px) {
		.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:first-child)) {
			/* Never narrower than a word of seven letters or so. */
			width: max(calc(20cqi * var(--sheet-first) / 100), 4.4em);
		}
	}

	/* The marks: one size of disc in every cell, on the middle line of its row. */
	.so-table__region:where(.so-table--layout-marks *) {
		--sheet-mark: clamp(0.875rem, 2.8cqi, 2.125rem);
		--so-table-cell-padding-block: 0.7em;
		font-size: clamp(calc(var(--so-text-body-size) * 1), 1.9cqi, calc(var(--so-text-body-size) * 1.5));
		line-height: 1.2;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td)) {
		vertical-align: middle;
		text-align: center;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td):where(:first-child)) {
		width: calc(27% * var(--sheet-first) / 100);
		text-align: start;
		font-weight: 400;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(em:where(tbody th *)) {
		display: block;
		font-size: max(calc(var(--so-text-body-size) * 0.82), 0.62em);
		font-style: normal;
		opacity: 0.78;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *)) {
		padding-block-end: var(--so-space-sm);
		border-block-end-width: 1px;
		font-size: calc(clamp(calc(var(--so-text-body-size) * 0.88), 1.15cqi, calc(var(--so-text-body-size) * 1.06)) * var(--sheet-head) / 100);
		font-weight: 400;
		vertical-align: bottom;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(strong:where(td > :only-child)) {
		display: inline-block;
		inline-size: var(--sheet-mark);
		block-size: var(--sheet-mark);
		overflow: hidden;
		border-radius: 50%;
		background: currentColor;
		text-indent: 200%;
		white-space: nowrap;
		vertical-align: middle;
	}
	@media screen and (max-width: 1023.98px) {
		.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td):where(:first-child)) {
			width: calc(40% * var(--sheet-first) / 100);
			padding-inline-end: 0.5em;
		}
		/* Each name lies along its line, then is turned about its own start to stand on the middle of its column. */
		.so-table__region:where(.so-table--layout-marks *) {
			--sheet-column: calc((100cqi - 40cqi * var(--sheet-first) / 100) / var(--sheet-columns));
		}
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *)) {
			border-block-end: 0;
		}
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *):where(:not(:first-child))) {
			height: 9em;
			padding: 0;
			line-height: 1.2;
			text-align: start;
			white-space: nowrap;
			transform: translateX(calc(var(--sheet-column) / 2 + 0.6em)) rotate(-90deg) translateX(0.5em);
			transform-origin: 0 100%;
		}
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *):where(:not(:first-child)):where(:dir(rtl))) {
			transform: translateX(calc(var(--sheet-column) / -2 - 0.6em)) rotate(90deg) translateX(-0.5em);
			transform-origin: 100% 100%;
		}
		.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td):where(tbody:first-of-type > tr:first-child > *)) {
			border-block-start: 1px solid currentColor;
		}
	}
	@media screen and (forced-colors: active) {
		.so-table__region:where(.so-table--layout-marks *) :global(strong:where(td > :only-child)) {
			background: CanvasText;
			forced-color-adjust: none;
		}
	}
</style>
