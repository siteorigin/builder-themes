<script>
	/**
	 * Data table as ruled rows: a table property drawn by the site's runtime Table, so every cell keeps its column header
	 * (`scope`), a wide table scrolls inside its own focusable region and every column prints. The look is a hairline under
	 * a quiet header and under every row, with square corners and no fills. The runtime's own rules weigh a class and its
	 * scoping class, so the few the look changes are written one step heavier, each with its reason.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'Print sizes and prices',
		headingLevel = 'h2',
		lead = '',
		caption = 'Archival prints, signed and numbered',
		table,
		rowHeaders = true,
		variant_tone = 'default',
		variant_density = 'default',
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
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--density-${variant_density}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} tableClass={so_o?.table} groupHeadClass={so_o?.groupHead} columnHeadClass={['data-table__head', so_o?.columnHead]} rowHeadClass={['data-table__row-head', so_o?.rowHead]} cellClass={['data-table__cell', so_o?.cell]} />
	</div>
</section>

<style>
	.data-table {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--data-table-rule: var(--so-color-border);
		--data-table-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.data-table:where(.data-table--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--data-table-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--data-table-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table__inner {
		container: figures / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.data-table__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--data-table-muted);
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
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-muted);
	}
	@container figures (width >= 40rem) {
		.data-table__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.data-table__eyebrow,
		.data-table__heading {
			grid-column: 1 / 8;
		}
		.data-table__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	/* The runtime Table paints its pinned row headings on the tone's own ground, in the tone's own text colour. */
	.data-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.data-table:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}
	.data-table:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	:where(.data-table--density-compact) :global(.so-table__table) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* The caption, the header row and every row on one hairline each: the header in small medium type, the rows in body
	   type, figures in columns on tabular numerals. */
	:where(.data-table) :global(.so-table__caption) {
		padding-block-end: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--data-table-muted);
	}
	/* design-lint-allow selector-weight: the runtime Table's cell rules weigh a class and the scoping class, so these weigh the same and load later */
	:global(.data-table__cell.data-table__cell) {
		border-block-end-color: var(--data-table-rule);
		font-variant-numeric: tabular-nums;
	}
	/* design-lint-allow selector-weight: as above, for the column heading's heavier edge and weight */
	:global(.data-table__head.data-table__head) {
		border-block-end: 1px solid currentColor;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--data-table-muted);
	}
	/* design-lint-allow selector-weight: as above, for the row heading's weight */
	:global(.data-table__row-head.data-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
		border-block-end-color: var(--data-table-rule);
	}

	/* Measure the caption against the visible region even when the table itself scrolls. */
	@media screen {
		:where(.data-table) :global(.so-table__scroll) {
			container: table-window / inline-size;
		}
		:where(.data-table) :global(.so-table__caption) {
			position: sticky;
			inset-inline: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
		:where(.data-table) :global(.so-table__cell-link) {
			display: inline-block;
			min-inline-size: 44px;
			min-block-size: 44px;
			align-content: center;
		}
		/* Give the pinned names the same type as the column headings in a narrow rail. */
		@container table-window (width < 16rem) {
			.data-table :global(:where(.so-table__row-head)) {
				font-size: var(--so-text-small-size);
				line-height: var(--so-text-small-line-height);
			}
		}
	}
</style>
