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
		caption = 'Room sizes and example rates for two guests',
		table,
		rowHeaders = true,
		note = '',
		variant_layout = 'rail',
		variant_density = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const showTable = $derived(has(table?.columns) && (has(table?.rows) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// Browsers can stop scrolling when only the first letters of a focused link show.
	// Keep the whole link and its focus outline clear of the pinned row heading.
	function reveal(event) {
		const region = event.currentTarget;
		if (region.scrollWidth <= region.clientWidth || !event.target.closest('td')) return;
		const head = region.querySelector('th[scope="row"]');
		const pinned = head && getComputedStyle(head).position === 'sticky' ? head.getBoundingClientRect().width : 0;
		const rtl = getComputedStyle(region).direction === 'rtl';
		const box = region.getBoundingClientRect();
		const link = event.target.getBoundingClientRect();
		const left = box.left + (rtl ? 0 : pinned) + 5;
		const right = box.right - (rtl ? pinned : 0) - 5;
		if (link.left < left) region.scrollLeft += link.left - left;
		else if (link.right > right) region.scrollLeft += link.right - right;
	}
</script>

{#if showTable || hasIntro || so_editing}
	<section
		class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, `data-table--density-${variant_density}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['data-table__wrap', so_o?.wrap]}>
			<div class={['data-table__inner', variant_layout === 'rail' && hasIntro && showTable && 'data-table__inner--rail', so_o?.container]}>
				{#if hasIntro}
					<div class={['data-table__rail', so_o?.rail]}>
						<div class={['data-table__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['data-table__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					</div>
				{/if}
				{#if showTable}
					<div class={['data-table__sheet', so_o?.sheet]}>
						<SoTable {table} {caption} onfocusin={reveal} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={['data-table__label', so_o?.columnHead]} groupHeadClass={so_o?.groupHead} rowHeadClass={['data-table__name', so_o?.rowHead]} cellClass={['data-table__cell', so_o?.cell]} />
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['data-table__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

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
		overflow-wrap: anywhere;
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

	.data-table:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.data-table:where(.data-table--density-roomy) {
		--so-table-cell-padding-block: var(--so-space-lg);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.data-table__wrap {
		container-type: inline-size;
		inline-size: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__inner {
		--data-table-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	.data-table__rail {
		min-width: 0;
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.data-table__note {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--data-table-muted);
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

	@media screen {
		@container (min-width: 56rem) {
			.data-table__inner:where(.data-table__inner--rail) {
				display: grid;
				grid-template-columns: repeat(12, minmax(0, 1fr));
				column-gap: var(--so-grid-gutter);
				align-items: start;
			}
			.data-table__inner:where(.data-table__inner--rail) > :where(.data-table__rail) {
				grid-column: 1 / span var(--data-table-split);
			}
			.data-table__inner:where(.data-table__inner--rail) > :where(.data-table__sheet) {
				grid-column: calc(var(--data-table-split) + 1) / -1;
			}
		}
	}
	/* Keep the table's name within its visible width as wide rows move beneath it. */
	@media screen {
		:where(.data-table__sheet) :global(.so-table__scroll) {
			container-type: inline-size;
		}
		:where(.data-table__sheet) :global(.so-table__caption) {
			position: sticky;
			inset-inline-start: 0;
			max-inline-size: 100cqi;
			overflow-wrap: anywhere;
		}
	}
</style>
