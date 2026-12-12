<script>
	/**
	 * A readable table: an eyebrow, a heading and supporting copy, then a table property drawn by the site's runtime
	 * Table, with an optional caption and the first column naming each row. Comfortable cells, hairline rules between
	 * rows and a quiet header, so a timetable or a list of fees reads like a printed sheet.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Session times and lengths',
		headingLevel = 'h2',
		lead = '',
		caption = '',
		table,
		rowHeaders = true,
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
		<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
	</div>
</section>

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.data-table:where(.data-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.data-table__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.data-table__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.data-table__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) .data-table__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
	.data-table {
		min-width: 0;
		max-width: 100%;
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		--so-table-pin-text: var(--so-color-text);
	}
	.data-table:where(.data-table--tone-inverse) {
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	.data-table__inner {
		min-width: 0;
	}
	/* A quiet header: the muted tone, a hairline beneath it in place of the heavy rule. */
	:where(.data-table__inner) :global(.so-table__column-head) {
		color: var(--so-color-muted);
		font-weight: var(--so-text-eyebrow-weight);
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	:where(.data-table--tone-inverse .data-table__inner) :global(.so-table__column-head) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.data-table__inner) :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A link inside a cell: its hit area reaches 44px without changing how the text sets. */
	:where(.data-table__inner) :global(.so-table__cell a) {
		padding: var(--so-space-sm);
		margin: calc(var(--so-space-sm) * -1);
	}
	/* The first column names the row: wide enough from a tablet up that a short name keeps to one line. */
	@media (min-width: 768px) {
		:where(.data-table__inner) :global(.so-table__row-head) {
			min-width: 13rem;
		}
	}
</style>
