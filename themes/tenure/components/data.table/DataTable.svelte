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
	 * then each other column's name above its value (the level with its bars), the caption and note kept. Only one of the
	 * two is shown at a time, so a screen reader meets the table once.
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
		levelColumn = 'Risk',
		levelWords = 'Lower, Medium, Higher',
		note = 'The value of investments can fall as well as rise, and you may get back less than you put in. The ranges are a guide, not a promise.',
		variant_tone = 'default',
		variant_narrow = 'scroll',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const asRows = $derived(variant_narrow === 'rows');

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
	const words = (cell) => (Array.isArray(cell) ? cell.map((span) => (typeof span?.text === 'string' ? span.text : '')).join('') : typeof cell === 'string' ? cell : '');
	/** A cell's spans, for the phone's rows: a plain string or number reads as its words. */
	const spansOf = (cell) => (Array.isArray(cell) ? cell : typeof cell === 'string' || typeof cell === 'number' ? [{ text: String(cell) }] : []);
	const labelOf = (column) => (typeof column?.label === 'string' ? column.label : words(column?.label));
	/** A level cell's step, counted from one, or 0 when the cell holds another word. */
	const stepOf = (cell, at) => (at === levelAt ? steps.indexOf(fold(words(cell).trim())) + 1 : 0);
	const rowList = $derived(Array.isArray(table?.rows) ? table.rows : []);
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

<section
	class={[
		'data-table',
		'so-section',
		`data-table--tone-${variant_tone}`,
		`data-table--narrow-${variant_narrow}`,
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
			<div class="data-table__table">
				<SoTable
					table={shown}
					{caption}
					label={has(heading) ? heading.trim() : ''}
					{rowHeaders}
					class="data-table__scroll"
					columnHeadClass={so_o?.columnHead}
					rowHeadClass={so_o?.rowHead}
					cellClass={so_o?.cell}
				/>
			</div>
			{#if asRows && columns.length && rowList.length}
				<div class="data-table__rows">
					{#if has(caption)}<p class="data-table__rows-caption">{caption}</p>{/if}
					<ul class="data-table__entries">
						{#each rowList as row (row.id)}
							{#if row?.groupColumnId}
								<li class="data-table__group">{words(row.cells?.[row.groupColumnId])}</li>
							{:else}
								<li class="data-table__entry">
									<p class="data-table__entry-title">{@render spans(row.cells?.[columns[0].id])}</p>
									<dl class="data-table__pairs">
										{#each columns.slice(1) as column, c (column.id)}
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
									</dl>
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
	:where(.data-table--tone-muted) {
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

	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.data-table__body) :global(.so-table__scroll th.so-table__row-head) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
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
	.data-table__group {
		padding-block: var(--so-space-md) var(--so-space-xs);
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
</style>
