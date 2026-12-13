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
	 *   its figures under it, and the whole column lights up under the pointer.
	 * - Marked grid: which has what. A cell of bold words alone is drawn as a solid disc, its words still read aloud; an
	 *   empty cell stays empty, so the pattern is the answer. Italics in a row's heading are its second name, under it.
	 *   In a narrow slot the column names stand on end.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Care by fabric',
		headingLevel = 'h2',
		lead = '',
		caption = 'Washing and drying',
		table,
		rowHeaders = false,
		units = 'none',
		cmLabel = 'Centimetres',
		inLabel = 'Inches',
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

	const uid = $props.id();
	const source = $derived(units === 'cm' ? text(cmLabel).trim() || 'cm' : text(inLabel).trim() || 'in');
	const alternate = $derived(units === 'cm' ? text(inLabel).trim() || 'in' : text(cmLabel).trim() || 'cm');
	const sheetName = $derived(text(caption).trim() || headingText);
	const measured = $derived(variant_layout === 'run' && (units === 'cm' || units === 'in'));
	const converted = $derived(measured && !empty ? convert() : null);

	// Leave enough room for each number and its decimal point before the sheet starts to scroll.
	function figures(data) {
		let width = 2;
		for (const row of data?.rows || []) {
			for (const column of (data.columns || []).slice(1)) {
				const value = text(row.cells?.[column.id]?.[0]?.text).trim();
				if (/^\d+(?:\.\d+)?$/.test(value)) width = Math.max(width, value.length);
			}
		}
		return Math.min(width, 12);
	}

	// The first column names each measurement. Convert the others as a set, or leave the entire
	// sheet in the author's units. A link, a range or mixed spans must never acquire a false unit.
	function convert() {
		if (!names.length || source === alternate) return null;
		const rows = [];
		let count = 0;
		for (const row of table.rows) {
			if (row.groupColumnId) return null;
			const cells = { ...row.cells };
			for (const column of table.columns.slice(1)) {
				const value = cells[column.id];
				if (value == null || (Array.isArray(value) && !value.length)) continue;
				if (!Array.isArray(value) || value.length !== 1) return null;
				const span = value[0];
				if (span?.link) return null;
				const number = text(span?.text).trim();
				if (!number) continue;
				if (!/^\d+(?:\.\d+)?$/.test(number)) return null;
				const result = Number(number) * (units === 'cm' ? 1 / 2.54 : 2.54);
				// Round the alternate sheet once, from the original. Never round a measurement to zero.
				const tenths = Math.round(result * 10);
				if (!Number.isSafeInteger(tenths) || (tenths === 0 && Number(number) !== 0)) return null;
				cells[column.id] = [{ ...span, text: String(tenths / 10) }];
				count++;
			}
			rows.push({ ...row, cells });
		}
		return count ? { ...table, rows } : null;
	}
</script>

{#snippet sheet(data, unit)}
	{@const title = [sheetName, unit].filter(Boolean).join(' · ')}
	<SoTable table={data} caption={unit ? title : caption} label={headingText} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
{/snippet}

<section class={['so-table', 'so-section', `so-table--tone-${variant_tone}`, `so-table--layout-${variant_layout}`, empty && 'so-table--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-table__inner', so_o?.container]}>
		{#if has(eyebrow) || headingText || has(lead)}
			<div class={['so-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['so-table__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if headingText}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['so-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="so-table__region" style:--sheet-columns={Math.max(1, names.length)} style:--sheet-longest={longest}>
			{#if converted}
				<!-- Two ordinary radio buttons switch sheets even before hydration or without JavaScript. -->
				<fieldset class={['so-table__units', so_o?.units]}>
					<legend class="so-visually-hidden">{sheetName || source + ' / ' + alternate}</legend>
					<label class="so-table__unit">
						<input class="so-table__choice" type="radio" name={uid + '-units'} value="original" checked />
						{source}
					</label>
					<label class="so-table__unit">
						<input class="so-table__choice so-table__change" type="radio" name={uid + '-units'} value="converted" />
						{alternate}
					</label>
				</fieldset>
			{:else if measured && !empty}
				<p class="so-table__unit-name">{source}</p>
			{/if}
			<div class="so-table__original" style:--sheet-figures={variant_layout === 'run' ? figures(table) : 2}>{@render sheet(table, measured ? source : '')}</div>
			{#if converted}
				<div class="so-table__converted" style:--sheet-figures={figures(converted)}>{@render sheet(converted, alternate)}</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
	.so-table {
		min-width: 0;
		overflow-wrap: anywhere;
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
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	.so-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 47.5rem;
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
		max-width: 38rem;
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
		opacity: 0.84;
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
	/* A fully cleared sheet still has a home in the editor. */
	:global(:where(html:not([data-so-editing]))) .so-table:where(.so-table--empty:not(:has(.so-table__intro))) {
		display: none;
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
	@container (width < 48rem) {
		.so-table__region {
			--so-table-cell-padding-block: var(--so-space-xs);
			--so-table-cell-padding-inline: var(--so-space-2xs);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.so-table__region :global(:is(th, td):where(table:not(:has(th:nth-child(5))) *)) {
			width: auto;
			min-width: 0;
			overflow-wrap: break-word;
		}
	}

	.so-table__units {
		display: flex;
		flex-wrap: wrap;
		min-inline-size: 0;
		width: 100%;
		max-width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		gap: var(--so-space-xs);
	}
	.so-table__units,
	.so-table__unit-name {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
	}
	.so-table__unit {
		position: relative;
		min-width: min(5.5rem, 100%);
		max-width: 100%;
		min-height: 46px;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-button);
		align-content: center;
		text-align: center;
	}
	.so-table__choice {
		position: absolute;
		inset: 0;
		margin: 0;
		width: 100%;
		height: 100%;
		cursor: pointer;
		opacity: 0;
	}
	.so-table__unit:where(:has(:checked)) {
		background: var(--so-color-text);
		color: var(--so-color-background);
		border-color: transparent;
	}
	:where(.so-table--tone-inverse) .so-table__unit:where(:has(:checked)) {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	@media (hover: hover) {
		.so-table__unit:where(:hover) {
			border-color: currentColor;
		}
	}
	.so-table__unit:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	:where(.so-table--tone-inverse) .so-table__unit:where(:has(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		.so-table__unit:where(:has(:checked)) {
			border: 3px solid Highlight;
			text-decoration: underline;
		}
	}
	.so-table__original:where(.so-table__region:has(.so-table__change:checked) *),
	.so-table__converted:where(.so-table__region:not(:has(.so-table__change:checked)) *) {
		display: none;
	}
	@media print {
		.so-table__unit:where(:not(:has(:checked))) {
			display: none;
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
	.so-table__region:where(.so-table--layout-run *, .so-table--layout-marks *):where(.so-table__inner:has(.so-table__intro) *) :global(caption) {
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
		padding-inline: 0 var(--so-space-2xs);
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

	/* Reserve a legible measure for every size. Extra columns scroll inside the runtime region. */
	@media screen {
		.so-table__region:where(.so-table--layout-run *) :global(table) {
			min-width: calc(4em + var(--sheet-columns) * max(2.4em, 0.7em + var(--sheet-figures) * 1ch));
		}
		.so-table__region:where(.so-table--layout-marks *) :global(table) {
			min-width: calc(7rem + var(--sheet-columns) * 1.55rem);
		}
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
		padding-inline-start: var(--so-space-2xs);
		font-variant-numeric: tabular-nums;
	}
	.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:first-child)) {
		width: min(calc(17% * var(--sheet-first) / 100), 10em);
		padding-inline: 0;
		font-size: clamp(calc(var(--so-text-body-size) * 0.82), 1.5cqi, calc(var(--so-text-body-size) * 1.25));
		font-weight: var(--so-text-body-weight);
	}
	.so-table__region:where(.so-table--layout-run *) :global(th:where(thead *)) {
		font-weight: var(--so-text-body-weight);
		padding-block: 0 var(--so-space-xs);
		border-block-end-width: 1px;
		line-height: 1.28;
	}
	.so-table__region:where(.so-table--layout-run *) :global(th:where(thead *):where(:not(:first-child))) {
		padding-inline: 0;
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-small-size), var(--sheet-size));
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: anywhere;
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

	@container (width < 48rem) {
		.so-table__region:where(.so-table--layout-run *) :global(:is(th, td):where(:first-child)) {
			/* Never narrower than a word of seven letters or so. */
			width: clamp(4.4em, calc(20cqi * var(--sheet-first) / 100), 9em);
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
		padding-inline: 0;
		text-align: center;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td):where(:first-child)) {
		width: calc(27% * var(--sheet-first) / 100);
		text-align: start;
		font-weight: var(--so-text-body-weight);
	}
	.so-table__region:where(.so-table--layout-marks *) :global(em:where(tbody th *)) {
		display: block;
		font-size: max(calc(var(--so-text-body-size) * 0.82), 0.62em);
		font-style: normal;
		opacity: 0.78;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *)) {
		padding-block-end: var(--so-space-xs);
		border-block-end-width: 1px;
		font-size: calc(clamp(calc(var(--so-text-body-size) * 0.88), 1.15cqi, calc(var(--so-text-body-size) * 1.06)) * var(--sheet-head) / 100);
		font-weight: var(--so-text-body-weight);
		vertical-align: bottom;
	}
	.so-table__region:where(.so-table--layout-marks *) :global(strong:where(td > :only-child)) {
		display: inline-block;
		inline-size: var(--sheet-mark);
		block-size: var(--sheet-mark);
		overflow: hidden;
		border-radius: var(--so-radius-pill);
		background: currentColor;
		text-indent: 200%;
		white-space: nowrap;
		vertical-align: middle;
	}
	@container (width < 64rem) {
		.so-table__region:where(.so-table--layout-marks *) :global(:is(th, td):where(:first-child)) {
			width: calc(40% * var(--sheet-first) / 100);
			padding-inline-end: var(--so-space-xs);
		}
		/* Vertical text sizes the row naturally, even when a name needs a second line. */
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *)) {
			border-block-end: 0;
		}
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *):where(:not(:first-child))) {
			writing-mode: vertical-rl;
			rotate: 180deg;
			max-inline-size: 18em;
			padding: var(--so-space-xs) 0;
			line-height: 1.2;
			text-align: start;
			vertical-align: middle;
		}
		.so-table__region:where(.so-table--layout-marks *) :global(th:where(thead *):where(:not(:first-child)):where(:dir(rtl))) {
			rotate: none;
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
