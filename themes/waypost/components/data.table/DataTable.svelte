<script>
	/**
	 * Data table, drawn as a ruled specification sheet: the intro sits in a start rail from desktop up, beside a wide
	 * table whose first column is the strong one (the room, the unit, the tour), set in the display face, with small
	 * caps column labels over one firm rule and hairlines between rows. Figures use tabular numerals, so a column of
	 * them lines up. Below desktop the intro stacks above the table.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region
	 * (named by the caption, else the heading), pins the row headings while the other columns scroll, and prints every
	 * column. Only the table's paint and type are set here, from the section's rules; the cells' padding stays the
	 * runtime's own variables and the parts' controls, so a site owner's padding always wins.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Compare the rooms',
		headingLevel = 'h2',
		lead = '',
		caption = 'Rooms at Alder House. Rates are illustrative.',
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
	<div class={['data-table__inner', hasIntro && 'data-table__inner--rail', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="data-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(table?.columns)}
			<div class="data-table__sheet">
				<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={['data-table__label', so_o?.columnHead]} rowHeadClass={['data-table__name', so_o?.rowHead]} cellClass={['data-table__cell', so_o?.cell]} />
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens; the runtime Table paints its pinned row headings on the same
	   ground, in the same ink, whichever theme's stylesheet the site loads. */
	.data-table {
		--data-table-muted: var(--so-color-muted);
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.data-table:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
		background-color: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--data-table-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44rem;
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
		text-wrap: balance;
	}
	.data-table__lead {
		max-width: 36rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-muted);
	}

	.data-table__sheet {
		min-width: 0;
	}

	/*
	 * The table's own look, set through the classes the parts hand the runtime Table, so each rule weighs one class.
	 * Only paint and type are set: the padding is the runtime's variables above, which a part's controls still
	 * override. Where the runtime sets the same property itself (a column label's size and weight, the baseline the
	 * cells align on), the rule is marked important so the table reads as one voice.
	 */
	:where(.data-table__inner) :global(.so-table__caption) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--data-table-muted);
	}
	/* Figures: each digit the same width, so a column of them lines up whichever way it is aligned. */
	:where(.data-table__inner) :global(.data-table__cell) {
		font-variant-numeric: tabular-nums;
		line-height: var(--so-text-body-line-height);
		vertical-align: baseline !important;
	}
	/* The column labels: small caps in the muted ink, over the runtime's one firm rule. */
	:where(.data-table__inner) :global(.data-table__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size) !important;
		font-weight: var(--so-text-eyebrow-weight) !important;
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--data-table-muted);
		vertical-align: bottom !important;
	}
	/* The row names, in the first column: the display face. */
	:where(.data-table__inner) :global(.data-table__name) {
		font-family: var(--so-text-h3-family);
		font-size: 1.2em;
		line-height: 1.25;
		font-weight: var(--so-text-h3-weight) !important;
		letter-spacing: var(--so-text-h3-tracking);
		vertical-align: baseline !important;
	}

	@media (min-width: 1024px) {
		.data-table__inner:where(.data-table__inner--rail) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.data-table__inner:where(.data-table__inner--rail) > :where(.data-table__intro) {
			grid-column: 1 / span 4;
		}
		.data-table__inner:where(.data-table__inner--rail) > :where(.data-table__sheet) {
			grid-column: 5 / -1;
		}
	}
</style>
