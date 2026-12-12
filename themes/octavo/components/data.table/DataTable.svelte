<script>
	/**
	 * Data table, Octavo: a typeset table.
	 * The one strong move: the table is set in sans with tabular figures, one heavy rule under its header row and a
	 * hairline between every row, under a plain heading and serif deck; a table wider than its column scrolls inside
	 * itself (the runtime Table's region) and never widens the page.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Field counts',
		heading = 'How long people looked at the panel',
		headingLevel = 'h2',
		lead = 'Sample figures for a fictional field note: weekday afternoons over one winter, at one shelter. Not a study.',
		caption = 'Readers of the Mill Road panel, by time spent looking',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
			<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
		</div>
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
	:where(.data-table--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.data-table__inner {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: a kicker, a plain sans heading and a serif deck, from the start edge. */
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-inline-size: 40em;
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.data-table__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.data-table__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}

	/*
	 * The table: sans, in the metadata size, with figures in tabular widths. The runtime Table draws the rules (a heavy
	 * one under the header, a hairline under each row) and keeps its columns readable; the padding is set through its
	 * own custom properties. A table of three columns or fewer reaches the width of a broad column, no more; one of four
	 * or more takes the whole content width, so a column of sentences gets a measure to wrap in instead of slivers.
	 */
	.data-table__body {
		max-inline-size: 52rem;
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: calc(var(--so-text-body-size) * 0.85);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	.data-table__body:where(:has(:global(tr > :nth-child(4)))) {
		max-inline-size: none;
	}
	:where(.data-table__body:has(:global(tr > :nth-child(4)))) :global(td) {
		min-inline-size: 10em;
	}
</style>
