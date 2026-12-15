<script>
	/**
	 * A ruled table with optional level marks. Narrow pages can read it as entries.
	 * A pair of answers can face each other on two sheets. A fee schedule can show
	 * the relative sizes of the charges in bands, followed by the written totals.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Three portfolios, three levels of risk',
		headingLevel = 'h2',
		lead = 'These examples show how three portfolios differ in their mix of shares and bonds.',
		caption = '',
		table,
		rowHeaders = true,
		totals = false,
		levelColumn = 'Risk',
		levelWords = 'Lower, Medium, Higher',
		note = 'These are illustrations. The value of investments can fall as well as rise.',
		variant_tone = 'default',
		variant_narrow = 'rows',
		variant_measure = 'full',
		variant_density = 'default',
		firstAnswer = true,
		noteLabel = '',
		emptyText = '',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const columns = $derived(Array.isArray(table?.columns) ? table.columns : []);
	const rowList = $derived(Array.isArray(table?.rows) ? table.rows : []);
	const populated = $derived(columns.length > 0 && rowList.length > 0);
	const empty = $derived(!hasIntro && !populated && !has(emptyText) && !has(note) && !so_editing);
	const asRows = $derived(variant_narrow === 'rows' || variant_narrow === 'brief');
	const captionFromHeading = $derived(!has(caption) && has(heading));
	const words = (cell) => Array.isArray(cell) ? cell.map((part) => part?.text ?? '').join('') : String(cell ?? '');
	const labelOf = (column) => words(column?.label);
	const spansOf = (cell) => Array.isArray(cell) ? cell : [{ text: words(cell) }];
	const isShort = (cell) => words(cell).trim().length <= 10;
	const figures = (cell) => /\p{Nd}/u.test(words(cell)) && !/\p{L}/u.test(words(cell));
	const fold = (value) => words(value).trim().toLowerCase();

	// Respect the editor's formatting. Only unformatted, unlinked values can use
	// the table helper's three emphasis combinations as hooks for the level bars.
	const steps = $derived(words(levelWords).split(/[,،，、]/).map(fold).slice(0, 3));
	const levelAt = $derived.by(() => {
		if (!has(levelColumn) || !steps.every(Boolean) || new Set(steps).size !== steps.length) return 0;
		const matches = columns.filter((column) => fold(column.label) === fold(levelColumn));
		if (matches.length !== 1) return 0;
		const column = matches[0];
		if (rowList.some((row) => spansOf(row.cells?.[column.id]).some((part) => part.link || part.strong || part.em))) return 0;
		return columns.indexOf(column) + 1;
	});
	const stepOf = (cell, at) => at === levelAt ? steps.indexOf(fold(cell)) + 1 : 0;
	const shown = $derived.by(() => {
		if (!levelAt) return table;
		const id = columns[levelAt - 1].id;
		return {
			...table,
			rows: rowList.map((row) => {
				const text = words(row.cells?.[id]).trim();
				const step = stepOf(text, levelAt);
				if (!step || row.groupColumnId) return row;
				return { ...row, cells: { ...row.cells, [id]: [{ text, em: step !== 2, strong: step > 1 }] } };
			})
		};
	});

	// A row with another cell filled in is data, even if a group heading was left on it.
	const groupOf = (row) => row.groupColumnId && columns.some((column) => column.id === row.groupColumnId)
		&& !columns.some((column) => column.id !== row.groupColumnId && words(row.cells?.[column.id]).trim());
	const segments = $derived.by(() => {
		const runs = [{ key: 'start', head: null, rows: [] }];
		rowList.forEach((row, r) => {
			if (groupOf(row)) runs.push({ key: `group-${row.id}`, head: row.cells?.[row.groupColumnId] ?? [], rows: [] });
			else runs.at(-1).rows.push({ row, r });
		});
		return runs;
	});
	const totalsFrom = $derived(totals ? rowList.findLastIndex(groupOf) : -1);
	const facing = $derived(variant_measure === 'facing' && columns.length === 3 && populated && segments.length === 1);
	const amountColumn = $derived(columns.length > 1 && columns.at(-1)?.align === 'end' && levelAt !== columns.length ? columns.at(-1) : null);
	const pairColumns = $derived(amountColumn ? columns.slice(1, -1) : columns.slice(1));

	// Only scale comparable, positive amounts. A range, a credit or a mix of
	// currencies stays a table. Accept both decimal conventions and Arabic digits.
	const money = (cell) => {
		const value = words(cell).trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
			.replaceAll('٬', ',').replaceAll('٫', '.');
		const match = /^(\p{Sc}|[A-Z]{3})?\s*(\d[\d.,\s]*)\s*(\p{Sc}|[A-Z]{3})?$/u.exec(value);
		if (!match || (match[1] && match[3])) return null;
		const digits = match[2].trim();
		if (!/^(?:\d+|\d{1,3}([.,\s])\d{3}(?:\1\d{3})*)(?:[.,]\d{1,2})?$/.test(digits)) return null;
		if (/([.,])\d{3}\1\d{1,2}$/.test(digits)) return null;
		const amount = Number(digits.replace(/[.,\s](?=\d{3}(\D|$))/g, '').replace(',', '.'));
		return Number.isFinite(amount) && amount > 0 ? { amount, unit: match[1] ?? match[3] ?? '' } : null;
	};
	const parts = $derived(variant_measure === 'steps' && amountColumn
		? segments.slice(0, totalsFrom >= 0 ? -1 : undefined).flatMap((run) => run.rows.map(({ row }) => money(row.cells?.[amountColumn.id])))
		: []);
	const stepped = $derived(
		parts.length > 0 && parts.every((part) => part && part.unit === parts[0].unit)
			&& !segments.some((run) => run.head && !run.rows.length)
	);
	const peak = $derived(stepped ? Math.max(...parts.map((part) => part.amount)) : 0);
	const shareOf = (row) => money(row.cells?.[amountColumn.id]).amount / peak;
	const smallBands = $derived(stepped && parts.some((part) => part.amount < peak * 0.38));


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

{#snippet marked(span)}
	{#if span?.strong && span?.em}<strong><em>{span.text}</em></strong>{:else if span?.strong}<strong>{span.text}</strong>{:else if span?.em}<em>{span.text}</em>{:else}{span?.text ?? ''}{/if}
{/snippet}

{#snippet spans(cell)}
	{@const runs = linkRuns(spansOf(cell))}
	<bdi dir={figures(cell) ? 'ltr' : 'auto'}>{#each runs as run, k (k)}{#if run.link}<SoLink link={run.link} class={runs.length === 1 ? 'data-table__link' : ''} appearance="link">{#each run.spans as span, j (j)}{@render marked(span)}{/each}</SoLink>{:else}{#each run.spans as span, j (j)}{@render marked(span)}{/each}{/if}{/each}</bdi>
{/snippet}

{#snippet entry(row, r)}
	{@const first = row.cells?.[columns[0].id]}
	{@const firstStep = stepOf(first, 1)}
	{@const amount = amountColumn ? row.cells?.[amountColumn.id] : undefined}
	{@const level = levelAt > 1 ? columns[levelAt - 1] : null}
	{@const marker = level && stepOf(row.cells?.[level.id], levelAt)}
	{@const beside = variant_narrow === 'brief' && marker && !words(amount).trim()}
	{@const pairs = pairColumns.filter((column) => !(beside && column === level) && words(row.cells?.[column.id]).trim())}
	<li class={['data-table__entry', totalsFrom >= 0 && r > totalsFrom && 'data-table__entry--total']}>
		{#if words(first).trim() || words(amount).trim() || beside}
			<div class="data-table__entry-head">
				<p class={['data-table__entry-title', firstStep && 'data-table__level', firstStep && `data-table__level--${firstStep}`, so_o?.entryTitle]}>
					{#if !rowHeaders}<span class="so-visually-hidden">{labelOf(columns[0])} </span>{/if}{@render spans(first)}
				</p>
				{#if amountColumn && words(amount).trim()}
					<p class={['data-table__entry-amount', so_o?.entryAmount]}>
						<span class="so-visually-hidden">{labelOf(amountColumn)} </span>{@render spans(amount)}
					</p>
				{:else if beside}
					<p class={['data-table__entry-amount', 'data-table__level', `data-table__level--${marker}`]}>
						<span class="so-visually-hidden">{labelOf(level)} </span>{@render spans(row.cells[level.id])}
					</p>
				{/if}
			</div>
		{/if}
		{#if pairs.length}
			<dl class="data-table__pairs">
				{#each pairs as column (column.id)}
					{@const cell = row.cells[column.id]}
					{@const step = stepOf(cell, columns.indexOf(column) + 1)}
					<div class="data-table__pair">
						<dt class="data-table__key">{labelOf(column)}</dt>
						<dd class={['data-table__value', step && 'data-table__level', step && `data-table__level--${step}`]}>{@render spans(cell)}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</li>
{/snippet}

<section
	class={[
		'data-table',
		!empty && 'so-section',
		variant_density === 'compact' && 'data-table--compact',
		firstAnswer && 'data-table--emphasis',
		smallBands && 'data-table--small-bands',
		`data-table--tone-${variant_tone}`,
		`data-table--narrow-${asRows && populated ? 'rows' : 'scroll'}`,
		`data-table--measure-${(variant_measure === 'facing' && !facing) || (variant_measure === 'steps' && !stepped) ? 'full' : variant_measure}`,
		variant_narrow === 'brief' && 'data-table--brief',
		captionFromHeading && 'data-table--caption-from-heading',
		totalsFrom >= 0 && 'data-table--totals',
		levelAt > 0 && `data-table--level-${levelAt}`,
		so_o?.root,
		className
	]}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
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
		{#if populated || so_editing || has(emptyText) || has(note)}
			<div class={['data-table__body', so_o?.body]}>
				{#if !populated && !so_editing}
					{#if has(emptyText)}
						<p data-so-text={so_text?.('emptyText')} class={['data-table__empty', so_o?.message]}>{emptyText}</p>
					{/if}
				{:else if !facing && !stepped}
					<div class="data-table__table">
						<SoTable
							table={shown}
							caption={captionFromHeading ? heading.trim() : caption}
							label={has(heading) ? heading.trim() : ''}
							{rowHeaders}
							class="data-table__scroll"
							tableClass={so_o?.table}
							groupHeadClass={so_o?.groupHead}
							columnHeadClass={so_o?.columnHead}
							rowHeadClass={so_o?.rowHead}
							cellClass={so_o?.cell}
						/>
					</div>
				{/if}
				{#if facing}
					<div class="data-table__facing">
						{#if has(caption)}<p data-so-text={so_text?.('caption')} class="data-table__rows-caption">{caption}</p>{/if}
						<!-- The sheets' titles: each value's own term says the same to a screen reader, so they are drawn only. -->
						<div class="data-table__sides" aria-hidden="true">
							<p class="data-table__side">{labelOf(columns[1])}</p>
							<p class="data-table__side data-table__side--deep">{labelOf(columns[2])}</p>
						</div>
						<ul class="data-table__matches" role="list">
							{#each rowList as row (row.id)}
								<li class="data-table__match">
									<p class={['data-table__match-name', so_o?.point]}>{@render spans(row.cells?.[columns[0].id])}</p>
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
						{#if has(caption)}<p data-so-text={so_text?.('caption')} class="data-table__rows-caption">{caption}</p>{/if}
						{#each segments as segment, s (segment.key)}
							{#if segment.rows.length}
								{@const sums = totalsFrom >= 0 && s === segments.length - 1}
								{#if segment.head !== null}<p class="data-table__band-head">{@render spans(segment.head)}</p>{/if}
								<ul class={sums ? 'data-table__sums' : 'data-table__steps'} role="list" aria-label={words(segment.head) || undefined}>
									{#each segment.rows as { row } (row.id)}
										<li class={sums ? 'data-table__sum' : 'data-table__step'} style:--step-share={sums ? undefined : shareOf(row)}>
											<p class={['data-table__step-title', so_o?.bandTitle]}>{@render spans(row.cells?.[columns[0].id])}</p>
											{#each pairColumns as column (column.id)}
												{@const cell = row.cells?.[column.id]}
												{#if words(cell).trim()}<p class={['data-table__step-detail', !sums && words(cell).trim().length < 8 && /\p{Nd}/u.test(words(cell)) && 'data-table__step-detail--figure']}><span class="so-visually-hidden">{labelOf(column)} </span>{@render spans(cell)}</p>{/if}
											{/each}
											<p class={['data-table__step-amount', so_o?.bandAmount]}><span class="so-visually-hidden">{labelOf(amountColumn)} </span>{@render spans(row.cells?.[amountColumn.id])}</p>
										</li>
									{/each}
								</ul>
							{/if}
						{/each}
					</div>
				{:else if populated && (asRows || columns.length > 5)}
					<div class="data-table__rows">
						{#if has(caption)}<p data-so-text={so_text?.('caption')} class="data-table__rows-caption">{caption}</p>{/if}
						<ul class="data-table__entries" role="list">
							{#each segments as segment (segment.key)}
								{#if segment.head === null}
									{#each segment.rows as item (item.row.id)}{@render entry(item.row, item.r)}{/each}
								{:else}
									<li class="data-table__segment">
										<p class="data-table__group">{@render spans(segment.head)}</p>
										<ul class={['data-table__entries', 'data-table__entries--grouped']} role="list" aria-label={words(segment.head) || undefined}>
											{#each segment.rows as item (item.row.id)}{@render entry(item.row, item.r)}{/each}
										</ul>
									</li>
								{/if}
							{/each}
						</ul>
					</div>
				{/if}
				{#if has(note)}
					<div class="data-table__foot">
						{#if has(noteLabel)}
							<p data-so-text={so_text?.('noteLabel')} class={['data-table__label', so_o?.noteLabel]}>{noteLabel}</p>
						{/if}
						<p data-so-text={so_text?.('note')} class={['data-table__note', so_o?.note]}>{note}</p>
					</div>
				{/if}
			</div>
		{/if}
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
		overflow-wrap: anywhere;
		container: data / inline-size;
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
		--data-intro: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.data-table__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.data-table__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	:where(.data-table__body) :global(.data-table__link) {
		display: inline-block;
		align-content: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(.data-table__answer, .data-table__step) :global(.so-link) {
		color: inherit;
	}

	.data-table__body {
		container: entries / inline-size;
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
	/* Keep the runtime's forty per cent limit for pinned names. Any prose
	   beside them must fit into the space the pinned column leaves. */
	@container entries (width < 42rem) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes */
		:where(.data-table--narrow-scroll .data-table__body) :global(.so-table__scroll td.so-table__cell:where(:not(:first-child):not(:nth-child(2):last-child))) {
			min-inline-size: min(10em, 56cqi);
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
	@container entries (min-width: 45rem) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-inline-size: 11.5rem;
		}
	}
	@container entries (min-width: 62rem) {
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--measure-full .data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-inline-size: min(20rem, 28cqi);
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
	:where(.data-table--level-1) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(1):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-2) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(2):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-3) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(3):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-4) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(4):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-5) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(5):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-6) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(6):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-7) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(7):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-8) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(8):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-9) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(9):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-10) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(10):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-11) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(11):has(> :is(em, strong))) :is(em, strong)),
	:where(.data-table--level-12) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(12):has(> :is(em, strong))) :is(em, strong)) {
		font-style: inherit;
		font-weight: inherit;
	}
	:where(.data-table--level-1) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(1):has(> :is(em, strong)))::before),
	:where(.data-table--level-2) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(2):has(> :is(em, strong)))::before),
	:where(.data-table--level-3) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(3):has(> :is(em, strong)))::before),
	:where(.data-table--level-4) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(4):has(> :is(em, strong)))::before),
	:where(.data-table--level-5) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(5):has(> :is(em, strong)))::before),
	:where(.data-table--level-6) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(6):has(> :is(em, strong)))::before),
	:where(.data-table--level-7) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(7):has(> :is(em, strong)))::before),
	:where(.data-table--level-8) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(8):has(> :is(em, strong)))::before),
	:where(.data-table--level-9) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(9):has(> :is(em, strong)))::before),
	:where(.data-table--level-10) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(10):has(> :is(em, strong)))::before),
	:where(.data-table--level-11) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(11):has(> :is(em, strong)))::before),
	:where(.data-table--level-12) :global(.so-table__cell:where(:not(.so-table__group-head):nth-child(12):has(> :is(em, strong)))::before) {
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
	.data-table__foot:where(:not(:first-child)) {
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-lg));
	}
	.data-table__label {
		color: var(--data-table-mark);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
	}
	.data-table__note {
		max-width: 48em;
		white-space: pre-line;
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
	@container data (min-width: 62rem) {
		.data-table__inner:where(.data-table--measure-reading .data-table__inner:has(.data-table__intro + .data-table__body)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--data-intro) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.data-table--measure-reading .data-table__intro) + .data-table__body {
			max-width: none;
		}
		/* The bill's lines have room to keep their names to a line or two. */
		/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
		:where(.data-table--measure-reading .data-table__intro + .data-table__body) :global(.so-table__scroll th.so-table__row-head) {
			min-width: min(15rem, 32cqi);
			font-size: calc(var(--so-text-h3-size) * 0.8);
		}
	}

	/* The table's own box, so the whole of it (the runtime's scrolling region included) can step aside on phones. */
	.data-table__table {
		min-width: 0;
	}
	/* The measure of the table, including a narrow column beside an introduction, decides when it becomes entries. */
	.data-table__rows {
		display: none;
	}
	@container entries (width < 42rem) {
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
		min-width: 0;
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
	.data-table__answer-words:where(.data-table--emphasis .data-table__match:first-child .data-table__answer-words) {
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
	.data-table__answer:where(.data-table--emphasis .data-table__match:first-child .data-table__answer) {
		align-items: end;
	}
	:where(.data-table--emphasis .data-table__match:first-child .data-table__answer) > .data-table__answer-words {
		text-box: trim-end cap alphabetic;
		padding-block-end: var(--so-space-xs);
	}
	@container entries (min-width: 45rem) {
		.data-table__answer--short {
			--facing-answer: 1.9;
		}
		:where(.data-table--measure-facing) {
			--facing-step: var(--so-space-xl);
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
		.data-table__answer-words:where(.data-table--emphasis .data-table__match:first-child .data-table__answer-words) {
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
		grid-template-columns: minmax(0, 1fr) fit-content(48%);
		align-items: baseline;
		gap: 0 var(--so-space-md);
		width: calc(100% * var(--step-share, 1));
		min-width: 0;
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
		gap: var(--so-space-xs);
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
	@container entries (min-width: 45rem) {
		.data-table__bands {
			gap: var(--so-space-xl);
		}
		.data-table__step {
			padding-block: var(--so-space-lg);
			padding-inline: min(12vw, max(var(--so-container-gutter), calc(50vw - var(--so-container-content) / 2))) var(--so-space-lg);
		}
		.data-table__step-detail--figure {
			font-size: min(calc(var(--so-text-display-size) * 1.5), 10cqi);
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

	/* On a narrow page a long level name has its own width in the heading line.
	   The other values read together, with their field names retained for speech. */
	:where(.data-table--brief) .data-table__pairs {
		display: block;
	}
	:where(.data-table--brief) .data-table__pair,
	:where(.data-table--brief) .data-table__value {
		display: inline;
	}
	:where(.data-table--brief) .data-table__pair:where(:not(:last-child))::after {
		content: '\2003';
	}
	:where(.data-table--brief) .data-table__key {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	/* Keep a real scale even for small shares. When there is too little room
	   inside a band, its length is drawn under the figures instead. */
	@container entries (width < 36rem) {
		.data-table__step {
			width: 100%;
			--band-line: block;
		}
	}
	:where(.data-table--small-bands) .data-table__step {
		width: 100%;
		--band-line: block;
	}
	.data-table__step::after {
		content: '';
		grid-column: 1 / -1;
		display: var(--band-line, none);
		margin-block-start: var(--so-space-md);
		height: var(--so-space-xs);
		width: calc(100% * var(--step-share));
		background-color: var(--step-mark);
	}
	:where(.data-table--compact) :global(.data-table__scroll) {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	:where(.data-table--compact) .data-table__entry {
		padding-block: var(--so-space-sm);
	}
	:where(.data-table--compact) .data-table__answer {
		padding-block: var(--so-space-sm);
	}
	@media print {
		.data-table__table:where(:has(+ .data-table__rows)) {
			display: none;
		}
		.data-table__rows {
			display: grid;
			gap: var(--so-space-sm);
		}
		.data-table__step,
		.data-table__sum,
		.data-table__entry,
		.data-table__match {
			break-inside: avoid;
		}
		.data-table__answer,
		.data-table__side,
		.data-table__step {
			border: 1px solid;
		}
		.data-table__steps {
			margin-inline: 0;
		}
	}

	/* A link on its own takes the same target on a tablet as on a phone.
	   Links within a sentence stay on the line with their surrounding words. */
	:where(.data-table__body) :global(.so-table__cell-link) {
		display: inline-block;
		align-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
	}
</style>
