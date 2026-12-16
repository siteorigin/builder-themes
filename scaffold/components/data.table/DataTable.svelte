<script>
	/**
	 * Data table, plain: an eyebrow, a heading and supporting copy, then a table property drawn by the site's runtime
	 * Table, with an optional caption and the first column naming each row. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = '',
		heading = 'A table with named columns',
		headingLevel = 'h2',
		lead = '',
		caption = 'What the table lists',
		table,
		rowHeaders = false,
		shortLabels = false,
		density = 'default',
		tableStyle = 'default',
		highlightLast = false,
		highlightLastColumn = false,
		variant_layout = 'default',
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
	class={[
		'data-table', 'so-section',
		`data-table--tone-${variant_tone}`,
		`data-table--layout-${variant_layout}`,
		`data-table--style-${tableStyle}`,
		`data-table--density-${density}`,
		shortLabels && rowHeaders && table?.columns?.length > 1 && 'data-table--short',
		highlightLast && 'data-table--total',
		highlightLastColumn && table?.columns?.length > 1 && 'data-table--answers',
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
		<div class={['data-table__body', so_o?.body]}>
			<SoTable
				{table} {caption} {rowHeaders}
				label={String(heading ?? '').trim()}
				tableClass={so_o?.table}
				columnHeadClass={so_o?.columnHead}
				rowHeadClass={so_o?.rowHead}
				groupHeadClass={so_o?.groupHead}
				cellClass={so_o?.cell}
			/>
		</div>
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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

	:where(.data-table__inner) {
		--table-split: 4;
	}
	@media (min-width: 768px) {
		:where(.data-table--layout-split .data-table__inner) {
			display: flex;
		}
		:where(.data-table__inner > .data-table__intro) {
			flex: var(--table-split) 1 0;
			min-width: 0;
		}
		:where(.data-table__inner > .data-table__body) {
			flex: calc(12 - var(--table-split)) 1 0;
			min-width: 0;
		}
	}
</style>
