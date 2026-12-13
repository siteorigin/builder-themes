<script>
	/**
	 * A ruled table: an eyebrow, a serif heading and a sentence, then the table under a one-pixel ink rule with a hairline
	 * under each row, its figures in tabular numerals and its row headings in the serif, and a notes line beneath for
	 * the disclaimer a table of investments or fees needs.
	 *
	 * One column can show a level: name it (its heading, as written) and the words for one, two and three steps
	 * ("Lower, Medium, Higher"), and each cell holding one of those words draws that many filled bars before it. The
	 * word stays, so the bars are never the only signal; a cell with another word shows only its word. The runtime Table
	 * draws the table (scopes, a scrolling region named by the caption or heading, print); the level is marked on the
	 * cell's own words (one step emphasised, two strong, three both), which this component sets back to plain type.
	 *
	 * On phones a table scrolls sideways, or, with "Rows", each row becomes a ruled entry: its first cell as the title,
	 * then each other column's name above its value (the level with its bars), the caption and note kept. When the last
	 * column is aligned to the end (an amount), its value stands at the end of the title's line, as on a printed bill. Only one of the
	 * two is shown at a time, so a screen reader meets the table once.
	 *
	 * A charge made in parts can be drawn as steps: each part a band across the page, as long as its amount is beside the
	 * largest, with its rate very large; the totals follow under them.
	 *
	 * A comparison of two (a name and two columns) can be drawn as two facing sheets, a pale one and a taller deep one,
	 * the same point answered on each, the first answer in display type since it is the one that decides. The sheets
	 * stay side by side on a phone, with each point's name over its pair.
	 *
	 * A short table (a worked example of a fee, a few rows and an amount) can keep to the reading width, so each amount
	 * sits a glance from its row's name rather than across the page. A group heading ("In all") stands over the rows
	 * after it on an ink rule, like the column headings, so a bill's totals read apart from its lines. With no caption,
	 * the heading names the table for a screen reader.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Three portfolios, three levels of risk',
		headingLevel = 'h2',
		lead = 'Each is a long-term mix of shares and bonds. We recommend one only once we understand your plans and how you would feel if its value fell.',
		caption = '',
		table,
		rowHeaders = true,
		totals = false,
		levelColumn = 'Risk',
		levelWords = 'Lower, Medium, Higher',
		note = 'The value of investments can fall as well as rise, and you may get back less than you put in. The ranges are a guide, not a promise.',
		variant_tone = 'default',
		variant_narrow = 'scroll',
		variant_measure = 'full',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const asRows = $derived((variant_narrow === 'rows' || variant_narrow === 'brief'));
	/** A word or two, which the facing sheets can set very large. */
	const isShort = (cell) => Array.isArray(cell) && cell.map((part) => part?.text ?? '').join('').trim().length <= 10;
	/** Two facing sheets: only for a comparison of two, so a table of any other shape stays a table. */
	const facing = $derived(variant_measure === 'facing' && columns.length === 3 && rowList.length > 0 && !rowList.some((row) => row?.groupColumnId));
	/** The table's name for a screen reader: its caption, else the section's heading (then not shown twice). */
	const captionFromHeading = $derived(!has(caption) && has(heading));

	const fold = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : '');
	const steps = $derived(
		(typeof levelWords === 'string' ? levelWords : '')
			.split(',')
			.map(fold)
			.filter(Boolean)
			.slice(0, 3)
	);
	const columns = $derived(Array.isArray(table?.columns) ? table.columns : []);
	/** The level column's place, counted from one; levels are drawn in the first eight columns. */
	const levelAt = $derived(has(levelColumn) && steps.length ? columns.findIndex((column) => fold(column?.label) === fold(levelColumn)) + 1 : 0);
	const words = (cell) => (Array.isArray(cell) ? cell.map((span) => (typeof span?.text === 'string' ? span.text : '')).join('') : typeof cell === 'string' || typeof cell === 'number' ? String(cell) : '');
	/** The steps: only where the last column holds amounts. */
	const stepped = $derived(variant_measure === 'steps' && amountColumn !== null && rowList.length > 0);
	/** An amount's number, whichever of "," and "." its thousands are parted by; 0 for one written in words. */
	const numberOf = (cell) => {
		const found = words(cell).match(/\d[\d.,\s]*/)?.[0].replace(/\s/g, '').replace(/[.,]$/, '') ?? '';
		return Number(found.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0;
	};
	/** A part's length beside the longest part; every part is full length when any amount is written in words. */
	const parts = $derived(stepped ? segments.slice(0, totalsFrom >= 0 ? -1 : undefined).flatMap((run) => run.rows.map(({ row }) => numberOf(row.cells?.[amountColumn.id]))) : []);
	const shareOf = (row) => (parts.every((amount) => amount > 0) ? numberOf(row.cells?.[amountColumn.id]) / Math.max(...parts) : 1);
	/** A cell's spans, for the phone's rows: a plain string or number reads as its words. */
	const spansOf = (cell) => (Array.isArray(cell) ? cell : typeof cell === 'string' || typeof cell === 'number' ? [{ text: String(cell) }] : []);
	const labelOf = (column) => (typeof column?.label === 'string' ? column.label : words(column?.label));
	/** A level cell's step, counted from one, or 0 when the cell holds another word. */
	const stepOf = (cell, at) => (at === levelAt ? steps.indexOf(fold(words(cell).trim())) + 1 : 0);
	const rowList = $derived(Array.isArray(table?.rows) ? table.rows : []);
	/** An amount column (the last, aligned to the end) is read on the title's line in the phone's rows. */
	const amountColumn = $derived(columns.length > 1 && columns.at(-1)?.align === 'end' && levelAt !== columns.length ? columns.at(-1) : null);
	const pairColumns = $derived(amountColumn ? columns.slice(1, -1) : columns.slice(1));
	/** The phone's rows in runs: those before any group heading, then each group's heading with its own rows, a list named by it. */
	const segments = $derived.by(() => {
		const runs = [{ key: 'rows', head: null, rows: [] }];
		rowList.forEach((row, r) => {
			if (row?.groupColumnId) runs.push({ key: row.id, head: words(row.cells?.[row.groupColumnId]), rows: [] });
			else runs.at(-1).rows.push({ row, r });
		});
		return runs;
	});
	/** With "totals", the rows under the last group heading ("In all") are the bill's totals: their amounts stand out. */
	const totalsFrom = $derived(totals ? rowList.findLastIndex((row) => row?.groupColumnId) : -1);
	/** The table as given, with each level cell's word marked by its step. */
	const shown = $derived.by(() => {
		if (levelAt < 1 || levelAt > 8 || !Array.isArray(table?.rows)) return table;
		const id = columns[levelAt - 1].id;
		return {
			...table,
			rows: table.rows.map((row) => {
				const text = words(row?.cells?.[id]).trim();
				const step = steps.indexOf(fold(text));
				if (step < 0) return row;
				return { ...row, cells: { ...row.cells, [id]: [{ text, em: step !== 1, strong: step > 0 }] } };
			})
		};
	});
	// A cell's spans in runs, as the table draws them: the words of one link stay one link, however they are marked.
	const sameLink = (a, b) => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);
	const linkRuns = (list) => {
		const out = [];
		list.forEach((span, i) => {
			const last = out.at(-1);
			if (last?.link && (sameLink(last.link, span?.link) || (!span?.link && !String(span?.text ?? '').trim() && sameLink(last.link, list[i + 1]?.link)))) last.spans.push(span);
			else out.push({ link: span?.link, spans: [span] });
		});
		return out;
	};
</script>

{#snippet marked(span)}{#if span?.strong && span?.em}<strong><em>{span.text}</em></strong>{:else if span?.strong}<strong>{span.text}</strong>{:else if span?.em}<em>{span.text}</em>{:else}{span?.text ?? ''}{/if}{/snippet}
{#snippet spans(cell)}{#each linkRuns(spansOf(cell)) as run, k (k)}{#if run.link}<SoLink link={run.link} appearance="link">{#each run.spans as span, j (j)}{@render marked(span)}{/each}</SoLink>{:else}{#each run.spans as span, j (j)}{@render marked(span)}{/each}{/if}{/each}{/snippet}

{#snippet entry(row, r)}
	{@const amount = amountColumn ? row.cells?.[amountColumn.id] : undefined}
	<li class={['data-table__entry', totalsFrom >= 0 && r > totalsFrom && 'data-table__entry--total']}>
		<div class="data-table__entry-head">
			<p class="data-table__entry-title">{#if !rowHeaders}<span class="so-visually-hidden">{labelOf(columns[0])}: </span>{/if}{@render spans(row.cells?.[columns[0].id])}</p>
			{#if amountColumn && words(amount).trim()}
				<p class="data-table__entry-amount"><span class="so-visually-hidden">{labelOf(amountColumn)}: </span>{@render spans(amount)}</p>
			{/if}
		</div>
		{#if pairColumns.length}<dl class="data-table__pairs">
			{#each pairColumns as column, c (column.id)}
				{@const cell = row.cells?.[column.id]}
				{@const step = stepOf(cell, c + 2)}
				{#if words(cell).trim()}
					<div class="data-table__pair">
						<dt class="data-table__key">{labelOf(column)}</dt>
						{#if step > 0}<dd class={['data-table__value', 'data-table__level', `data-table__level--${step}`]}>{words(cell).trim()}</dd>
						{:else}<dd class="data-table__value">{@render spans(cell)}</dd>{/if}
					</div>
				{/if}
			{/each}
		</dl>{/if}
	</li>
{/snippet}

<section
	class={[
		'data-table',
		'so-section',
		`data-table--tone-${variant_tone}`,
		`data-table--narrow-${asRows && columns.length && rowList.length ? 'rows' : 'scroll'}`,
		`data-table--measure-${(variant_measure === 'facing' && !facing) || (variant_measure === 'steps' && !stepped) ? 'full' : variant_measure}`,
		variant_narrow === 'brief' && 'data-table--brief',
		captionFromHeading && 'data-table--caption-from-heading',
		totalsFrom >= 0 && 'data-table--totals',
		levelAt > 0 && levelAt <= 8 && `data-table--level-${levelAt}`,
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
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
		<div class="data-table__body">
			{#if !facing && !stepped}<div class="data-table__table">
				<SoTable
					table={shown}
					caption={captionFromHeading ? heading.trim() : caption}
					label={has(heading) ? heading.trim() : ''}
					{rowHeaders}
					class="data-table__scroll"
					columnHeadClass={so_o?.columnHead}
					rowHeadClass={so_o?.rowHead}
					cellClass={so_o?.cell}
				/>
			</div>{/if}
			{#if facing}
				<div class="data-table__facing">
					{#if has(caption)}<p class="data-table__rows-caption">{caption}</p>{/if}
					<!-- The sheets' titles: each value's own term says the same to a screen reader, so they are drawn only. -->
					<div class="data-table__sides" aria-hidden="true">
						<p class="data-table__side">{labelOf(columns[1])}</p>
						<p class="data-table__side data-table__side--deep">{labelOf(columns[2])}</p>
					</div>
					<ul class="data-table__matches" role="list">
						{#each rowList as row (row.id)}
							<li class="data-table__match">
								<p class="data-table__match-name">{@render spans(row.cells?.[columns[0].id])}</p>
								<dl class="data-table__match-pair">
									{#each columns.slice(1) as column, c (column.id)}
										<div class={['data-table__answer', c === 1 && 'data-table__answer--deep', c === 1 && isShort(row.cells?.[column.id]) && 'data-table__answer--short']}>
											<dt class="so-visually-hidden">{labelOf(column)}</dt>
											<dd class="data-table__answer-words">{@render spans(row.cells?.[column.id])}</dd>
										</div>
									{/each}
								</dl>
							</li>
						{/each}
					</ul>
				</div>
			{:else if stepped}
				<div class="data-table__bands">
					{#if has(caption)}<p class="data-table__rows-caption">{caption}</p>{/if}
					{#each segments as segment, s (segment.key)}
						{#if segment.rows.length}
							{@const sums = totalsFrom >= 0 && s === segments.length - 1}
							{#if segment.head !== null}<p class={sums ? 'so-visually-hidden' : 'data-table__band-head'}>{segment.head}</p>{/if}
							<ul class={sums ? 'data-table__sums' : 'data-table__steps'} role="list" aria-label={segment.head ?? undefined}>
								{#each segment.rows as { row } (row.id)}
									<li class={sums ? 'data-table__sum' : 'data-table__step'} style:--step-share={sums ? undefined : shareOf(row)}>
										<p class="data-table__step-title">{@render spans(row.cells?.[columns[0].id])}</p>
										{#each pairColumns as column (column.id)}
											{@const cell = row.cells?.[column.id]}
											{#if words(cell).trim()}<p class={['data-table__step-detail', !sums && words(cell).trim().length < 8 && 'data-table__step-detail--figure']}><span class="so-visually-hidden">{labelOf(column)}: </span>{@render spans(cell)}</p>{/if}
										{/each}
										<p class="data-table__step-amount"><span class="so-visually-hidden">{labelOf(amountColumn)}: </span>{@render spans(row.cells?.[amountColumn.id])}</p>
									</li>
								{/each}
							</ul>
						{/if}
					{/each}
				</div>
			{:else if asRows && columns.length && rowList.length}
				<div class="data-table__rows">
					{#if has(caption)}<p class="data-table__rows-caption">{caption}</p>{/if}
					<ul class="data-table__entries" role="list">
						{#each segments as segment (segment.key)}
							{#if segment.head === null}
								{#each segment.rows as item (item.row.id)}{@render entry(item.row, item.r)}{/each}
							{:else}
								<li class="data-table__segment">
									<p class="data-table__group">{segment.head}</p>
									<ul class={['data-table__entries', 'data-table__entries--grouped']} role="list" aria-label={segment.head}>
										{#each segment.rows as item (item.row.id)}{@render entry(item.row, item.r)}{/each}
									</ul>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['data-table__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	:where(.data-table) {
		--data-table-rule: var(--so-color-border);
		--data-table-edge: var(--so-color-text);
		--data-table-mark: var(--so-color-brand);
		--data-table-quiet: var(--so-color-muted);
		--data-table-towards: right;
	}
	:where(.data-table:dir(rtl)) {
		--data-table-towards: left;
	}
	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.data-table--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.data-table--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		--data-table-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		--data-table-rule: color-mix(in srgb, currentColor 22%, transparent);
		--data-table-edge: currentColor;
		--data-table-mark: var(--so-color-accent);
		--data-table-quiet: color-mix(in srgb, currentColor 80%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.data-table__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--data-table-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.data-table__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.data-table__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.data-table__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* The table: an ink rule under its column headings, a hairline under each row, figures in tabular numerals. */
	:where(.data-table__body) :global(.data-table__scroll) {
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
	}
	/*
	 * The runtime Table's own rules weigh two classes (its stylesheet is scoped), so these name the region's class and
	 * the cell's element too. None of them sets padding, the only control the cell parts offer.
	 */
	/* A table scrolling on a phone keeps its prose columns readable (never a strip a word wide) and its caption on screen. */
	@media (max-width: 639.98px) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--narrow-scroll .data-table__body) :global(.so-table__scroll td.so-table__cell) {
			min-inline-size: 10em;
		}
		/* A name and its amount fit a phone as they are: the name has what the amount leaves. */
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--narrow-scroll .data-table__body) :global(.so-table__scroll th.so-table__row-head:where(:has(+ td:last-child))) {
			inline-size: 72%;
			max-inline-size: none;
		}
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--narrow-scroll .data-table__body) :global(.so-table__scroll th.so-table__row-head + td.so-table__cell:where(:last-child)) {
			min-inline-size: 0;
		}
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--narrow-scroll .data-table__body) :global(.so-table__scroll caption.so-table__caption) {
			max-inline-size: 80vw;
		}
	}
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll caption.so-table__caption) {
		color: var(--data-table-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
	}
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll :is(td, th).so-table__cell) {
		border-block-end: 1px solid var(--data-table-rule);
		border-inline-end-color: var(--data-table-rule);
	}
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll th.so-table__column-head) {
		border-block-end: 1px solid var(--data-table-edge);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		vertical-align: bottom;
	}

	/* A group heading ("In all") stands on an ink rule, like the column headings, so the rows under it read apart. */
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll th.so-table__group-head) {
		padding-block-start: var(--so-space-lg);
		padding-inline-start: 0;
		border-block-end-color: var(--data-table-edge);
		color: var(--data-table-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The totals: under the last group heading, each row's end-aligned amount in the heavier weight, so the sum is found first. */
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table--totals .data-table__body) :global(.so-table__scroll tbody:last-child td.so-table__cell--end) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.data-table__entry--total) .data-table__entry-amount {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A caption taken from the heading names the table for a screen reader without saying it twice on the page. */
	:where(.data-table--caption-from-heading) :global(.so-table__caption) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll th.so-table__row-head) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* From tablets up the column of names keeps room for a short name on one line, and a long one on two. */
	@media (min-width: 768px) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-inline-size: 11.5rem;
		}
	}
	@media (min-width: 1024px) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--measure-full .data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-inline-size: 20rem;
		}
	}

	/*
	 * The level column: the word marked by its step, set back to plain type, with that many filled bars before it (one
	 * class per column the level can be in, since a selector cannot count from a value).
	 */
	:where(.data-table__body) :global(.so-table__cell) {
		--data-table-bar-2: color-mix(in srgb, currentColor 18%, transparent);
		--data-table-bar-3: color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.data-table__body) :global(.so-table__cell:where(:has(> strong))) {
		--data-table-bar-2: var(--data-table-mark);
	}
	:where(.data-table__body) :global(.so-table__cell:where(:has(> strong > em))) {
		--data-table-bar-3: var(--data-table-mark);
	}
	:where(.data-table--level-1) :global(.so-table__cell:where(:nth-child(1):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-2) :global(.so-table__cell:where(:nth-child(2):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-3) :global(.so-table__cell:where(:nth-child(3):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-4) :global(.so-table__cell:where(:nth-child(4):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-5) :global(.so-table__cell:where(:nth-child(5):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-6) :global(.so-table__cell:where(:nth-child(6):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-7) :global(.so-table__cell:where(:nth-child(7):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-8) :global(.so-table__cell:where(:nth-child(8):has(> :is(em, strong))) :is(em, strong)) {
		font-style: inherit;
		font-weight: inherit;
	}
	:where(.data-table--level-1) :global(.so-table__cell:where(:nth-child(1):has(> :is(em, strong)))::before),
	:where(.data-table--level-2) :global(.so-table__cell:where(:nth-child(2):has(> :is(em, strong)))::before),
	:where(.data-table--level-3) :global(.so-table__cell:where(:nth-child(3):has(> :is(em, strong)))::before),
	:where(.data-table--level-4) :global(.so-table__cell:where(:nth-child(4):has(> :is(em, strong)))::before),
	:where(.data-table--level-5) :global(.so-table__cell:where(:nth-child(5):has(> :is(em, strong)))::before),
	:where(.data-table--level-6) :global(.so-table__cell:where(:nth-child(6):has(> :is(em, strong)))::before),
	:where(.data-table--level-7) :global(.so-table__cell:where(:nth-child(7):has(> :is(em, strong)))::before),
	:where(.data-table--level-8) :global(.so-table__cell:where(:nth-child(8):has(> :is(em, strong)))::before) {
		content: '';
		display: inline-block;
		inline-size: 1.25rem;
		block-size: 0.75rem;
		margin-inline-end: var(--so-space-xs);
		background: linear-gradient(
			to var(--data-table-towards),
			var(--data-table-mark) 0 28%,
			transparent 28% 36%,
			var(--data-table-bar-2) 36% 64%,
			transparent 64% 72%,
			var(--data-table-bar-3) 72% 100%
		);
		vertical-align: -0.05em;
	}

	/* The note is the table's disclaimer: in the ink, right under the table's last rule, which it qualifies. */
	.data-table__note {
		max-width: 48em;
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-lg));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The reading width: a short table keeps each amount a glance from its row's name. */
	:where(.data-table--measure-reading) .data-table__body {
		max-width: var(--so-container-reading);
	}
	/* Wide screens: what the example shows at the start, the bill itself beside it, so the pair fills the page. */
	@media (min-width: 1024px) {
		.data-table__inner:where(.data-table--measure-reading .data-table__inner:has(.data-table__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: start;
		}
		:where(.data-table--measure-reading .data-table__intro) + .data-table__body {
			max-width: none;
		}
		/* The bill's lines have room to keep their names to a line or two. */
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--measure-reading .data-table__intro + .data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-width: clamp(10.5rem, 28vw - 7.4rem, 15rem);
			font-size: calc(var(--so-text-h3-size) * 0.8);
		}
	}

	/* The table's own box, so the whole of it (the runtime's scrolling region included) can step aside on phones. */
	.data-table__table {
		min-width: 0;
	}
	/* Rows, on phones: one ruled entry per row, the table hidden; from 640px the table, the entries hidden. */
	.data-table__rows {
		display: none;
	}
	@media (max-width: 639.98px) {
		:where(.data-table--narrow-rows) .data-table__rows {
			display: grid;
			gap: var(--so-space-sm);
		}
		:where(.data-table--narrow-rows) .data-table__table {
			display: none;
		}
	}
	.data-table__rows-caption {
		color: var(--data-table-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.data-table__entries {
		border-block-start: 1px solid var(--data-table-edge);
	}
	/* A group's own rows hang under its heading's rule, so they need none of their own. */
	.data-table__entries--grouped {
		border-block-start: 0;
	}
	.data-table__group {
		padding-block: var(--so-space-lg) var(--so-space-xs);
		border-block-end: 1px solid var(--data-table-edge);
		color: var(--data-table-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.data-table__entry {
		display: grid;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--data-table-rule);
	}
	/* The title's line: the row's name at the start, its amount (when the table has one) at the end. */
	.data-table__entry-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	.data-table__entry-amount {
		flex-shrink: 0;
		max-width: 50%;
		text-align: end;
		font-variant-numeric: tabular-nums;
	}
	.data-table__entry-title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.data-table__pairs {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.data-table__pair {
		display: grid;
		gap: 2px;
	}
	.data-table__key {
		color: var(--data-table-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.data-table__value {
		margin: 0;
		text-wrap: pretty;
	}
	/* The level, as in the table: the word after that many filled bars. */
	.data-table__level {
		--data-table-bar-2: color-mix(in srgb, currentColor 18%, transparent);
		--data-table-bar-3: color-mix(in srgb, currentColor 18%, transparent);
	}
	.data-table__level:where(.data-table__level--2, .data-table__level--3) {
		--data-table-bar-2: var(--data-table-mark);
	}
	.data-table__level:where(.data-table__level--3) {
		--data-table-bar-3: var(--data-table-mark);
	}
	.data-table__level::before {
		content: '';
		display: inline-block;
		inline-size: 1.25rem;
		block-size: 0.75rem;
		margin-inline-end: var(--so-space-xs);
		background: linear-gradient(
			to var(--data-table-towards),
			var(--data-table-mark) 0 28%,
			transparent 28% 36%,
			var(--data-table-bar-2) 36% 64%,
			transparent 64% 72%,
			var(--data-table-bar-3) 72% 100%
		);
		vertical-align: -0.05em;
	}

	/* Facing: a pale sheet and a taller deep one, side by side at every width, each point answered on both. */
	:where(.data-table--measure-facing) {
		--facing-pale: var(--so-color-surface-alt);
		--facing-pale-ink: var(--so-color-text);
		--facing-deep: var(--so-color-brand);
		--facing-deep-ink: var(--so-color-on-brand);
		--facing-step: var(--so-space-lg);
	}
	:where(.data-table--measure-facing.data-table--tone-muted) {
		--facing-pale: var(--so-color-background);
	}
	:where(.data-table--measure-facing.data-table--tone-inverse) {
		--facing-pale: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
		--facing-pale-ink: var(--so-color-on-inverse);
		--facing-deep: var(--so-color-on-inverse);
		--facing-deep-ink: var(--so-color-inverse);
	}
	.data-table__facing {
		display: grid;
		gap: var(--so-space-md);
	}
	.data-table__sides,
	.data-table__match-pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		margin: 0;
	}
	.data-table__side {
		margin-block-start: var(--facing-step);
		padding: var(--so-space-md);
		background-color: var(--facing-pale);
		color: var(--facing-pale-ink);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.data-table__side:where(.data-table__side--deep) {
		margin-block-start: 0;
		padding-block-start: calc(var(--so-space-md) + var(--facing-step));
		background-color: var(--facing-deep);
		color: var(--facing-deep-ink);
	}
	.data-table__match-name {
		padding-block: var(--so-space-md) var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.data-table__answer {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		min-width: 0;
		padding: var(--so-space-md);
		background-color: var(--facing-pale);
		color: var(--facing-pale-ink);
	}
	.data-table__answer:where(.data-table__answer--deep) {
		background-color: var(--facing-deep);
		color: var(--facing-deep-ink);
	}
	.data-table__answer-words {
		margin: 0;
		text-wrap: balance;
		hyphens: auto;
		overflow-wrap: anywhere;
	}
	/* The answer that decides, in display type. */
	.data-table__answer-words:where(.data-table__match:first-child .data-table__answer-words) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-h2-size) * var(--facing-answer, 0.9));
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	/* A word or two can be very large; a longer answer keeps the pale sheet's size. */
	.data-table__answer--short {
		--facing-answer: 1.5;
	}
	/* Two sizes of type on one line: each box ends at its letters' foot, so they share a baseline. */
	.data-table__answer:where(.data-table__match:first-child .data-table__answer) {
		align-items: end;
	}
	:where(.data-table__match:first-child .data-table__answer) > .data-table__answer-words {
		text-box: trim-end cap alphabetic;
		padding-block-end: var(--so-space-xs);
	}
	@media (min-width: 768px) {
		.data-table__answer--short {
			--facing-answer: 1.9;
		}
		:where(.data-table--measure-facing) {
			--facing-step: var(--so-space-2xl);
			--facing-columns: minmax(0, 4fr) minmax(0, 5fr);
		}
		.data-table__facing {
			gap: 0;
		}
		.data-table__sides {
			grid-template-columns: var(--facing-columns);
			margin-inline-start: 25%;
		}
		.data-table__side {
			padding: var(--so-space-lg) var(--so-space-xl);
			font-size: calc(var(--so-text-h3-size) * 1.15);
		}
		.data-table__side:where(.data-table__side--deep) {
			padding-block-start: calc(var(--so-space-lg) + var(--facing-step));
		}
		/* From tablets up the rows meet, so the answers make two whole sheets and the names stand beside them. */
		.data-table__match {
			display: grid;
			grid-template-columns: 25% minmax(0, 1fr);
		}
		.data-table__match-name {
			display: grid;
			align-content: center;
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-md);
			border-block-start: 1px solid var(--data-table-rule);
			font-size: var(--so-text-body-size);
		}
		.data-table__match-pair {
			grid-template-columns: var(--facing-columns);
		}
		.data-table__answer {
			padding: var(--so-space-md) var(--so-space-xl);
			background-image: linear-gradient(color-mix(in srgb, currentColor 24%, transparent) 0 100%);
			background-position: 50% 0;
			background-size: calc(100% - 2 * var(--so-space-xl)) 1px;
			background-repeat: no-repeat;
			font-size: calc(var(--so-text-body-size) * 1.1);
		}
		.data-table__answer-words:where(.data-table__match:first-child .data-table__answer-words) {
			padding-block: var(--so-space-lg);
			font-size: calc(var(--so-text-display-size) * var(--facing-answer, 0.9));
		}
		:where(.data-table__match:last-child) > .data-table__match-name,
		.data-table__answer:where(.data-table__match:last-child .data-table__answer) {
			padding-block-end: var(--so-space-xl);
		}
		.data-table__answer:where(.data-table__match:last-child .data-table__answer--deep) {
			margin-block-end: calc(-1 * var(--facing-step));
			padding-block-end: calc(var(--so-space-xl) + var(--facing-step));
		}
		.data-table__facing:where(:not(:only-child)) {
			margin-block-end: var(--facing-step);
		}
	}
	/* Printed without grounds, and in forced colours, each sheet keeps an edge. */
	@media (forced-colors: active) {
		.data-table__side,
		.data-table__answer {
			border: 1px solid;
		}
	}

	/* Steps: each part a band from the page's starting edge, as long as its amount is beside the largest, so a charge that
	   falls is seen to fall. The totals follow on the section's own ground. */
	.data-table:where(.data-table--measure-steps) {
		--step-ground: var(--so-color-inverse);
		--step-ink: var(--so-color-on-inverse);
		--step-mark: var(--so-color-accent);
		overflow-x: clip;
	}
	.data-table:where(.data-table--measure-steps.data-table--tone-inverse) {
		--step-ground: var(--so-color-on-inverse);
		--step-ink: var(--so-color-inverse);
		--step-mark: var(--so-color-inverse);
	}
	.data-table__bands {
		display: grid;
		gap: var(--so-space-lg);
	}
	.data-table__band-head {
		color: var(--data-table-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.data-table__steps,
	.data-table__sums {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.data-table__steps {
		gap: 1px;
		margin-inline: calc(50% - 50vw);
	}
	.data-table__step {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		gap: 0 var(--so-space-md);
		width: calc(100% * var(--step-share, 1));
		min-width: min(13rem, 100%);
		padding-block: var(--so-space-md);
		padding-inline: var(--so-container-gutter) var(--so-space-md);
		background-color: var(--step-ground);
		color: var(--step-ink);
	}
	.data-table__step-title {
		grid-column: 1 / -1;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.data-table__step-detail {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: pretty;
	}
	.data-table__step-detail--figure {
		color: var(--step-mark);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.1;
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums;
	}
	.data-table__step-amount {
		grid-column: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		text-align: end;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.data-table__sums {
		gap: var(--so-space-lg);
	}
	.data-table__sum {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
	}
	.data-table__step-amount:where(.data-table__sum .data-table__step-amount) {
		grid-column: auto;
		grid-row: 1;
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		text-align: start;
	}
	.data-table__step-title:where(.data-table__sum .data-table__step-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	@media (min-width: 768px) {
		.data-table__bands {
			gap: var(--so-space-xl);
		}
		.data-table__step {
			padding-block: var(--so-space-lg);
			padding-inline: max(var(--so-container-gutter), calc(50vw - var(--so-container-content) / 2)) var(--so-space-lg);
		}
		.data-table__step-detail--figure {
			font-size: calc(var(--so-text-display-size) * 1.5);
			line-height: 1;
		}
		.data-table__step-amount {
			font-size: var(--so-text-h2-size);
		}
		.data-table__sums {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.data-table__step-detail:where(.data-table__sum .data-table__step-detail) {
			max-width: 34em;
		}
	}
	@media (forced-colors: active) {
		.data-table__step {
			border: 1px solid;
		}
	}

	@media (max-width: 639.98px) {
		/* Brief: the values run on under the name as one line, their columns named to a screen reader only, and a level
		   stands at the end of the name's line. */
		.data-table__entry:where(.data-table--brief .data-table__entry) {
			position: relative;
		}
		.data-table__pairs:where(.data-table--brief .data-table__pairs) {
			display: block;
		}
		.data-table__pair:where(.data-table--brief .data-table__pair),
		.data-table__value:where(.data-table--brief .data-table__value) {
			display: inline;
		}
		:where(.data-table--brief .data-table__pair:not(:has(.data-table__level)) ~ .data-table__pair:not(:has(.data-table__level)))::before {
			content: ' · ';
		}
		.data-table__key:where(.data-table--brief .data-table__key) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.data-table__level:where(.data-table--brief .data-table__level) {
			position: absolute;
			inset-block-start: var(--so-space-md);
			inset-inline-end: 0;
		}
		.data-table__entry-title:where(.data-table--brief .data-table__entry:has(.data-table__level) .data-table__entry-title) {
			padding-inline-end: 7rem;
		}
	}
</style>
