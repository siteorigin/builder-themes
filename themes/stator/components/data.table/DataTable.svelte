<script>
	/**
	 * Data table: an eyebrow, a heading and supporting copy, then a table property drawn by the site's runtime Table,
	 * ruled rather than boxed: a strong rule above the mono column heads, hairlines between rows, figures tabular. The
	 * runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Specifications',
		heading = 'Limits by plan',
		headingLevel = 'h2',
		lead = 'What each Taskline plan allows, in one table. Figures are illustrative.',
		caption = 'Workspace limits by plan',
		table,
		rowHeaders = true,
		emptyMessage = '',
		so_editing = undefined,
		note = [],
		variant_density = 'default',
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
		{#if so_editing || table?.rows?.length}
			<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} class="data-table__region" tableClass={['data-table__grid', so_o?.table]} columnHeadClass={['data-table__head', so_o?.columnHead]} rowHeadClass={['data-table__row-head', so_o?.rowHead]} groupHeadClass={so_o?.groupHead} cellClass={['data-table__cell', so_o?.cell]} />
			{#if has(note)}
				<SoRichText data-so-text={so_text?.('note')} value={note} class={['data-table__note', so_o?.note]} />
			{/if}
		{:else if has(emptyMessage)}
			<p data-so-text={so_text?.('emptyMessage')} class={['data-table__empty', so_o?.emptyMessage]}>{emptyMessage}</p>
		{/if}
	</div>
</section>

<style>
	:where(.data-table--tone-default) {
		--data-table-muted: var(--so-color-muted);
		--data-table-line: var(--so-color-border);
		--data-table-rule: var(--so-color-text);
		--data-table-label: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		--data-table-muted: var(--so-color-muted);
		--data-table-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--data-table-rule: var(--so-color-text);
		--data-table-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		--data-table-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--data-table-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--data-table-rule: var(--so-color-on-inverse);
		--data-table-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		/* The runtime Table's cell padding, a little roomier than its default. */
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-lg);
	}
	.data-table:where(.data-table--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.data-table__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--data-table-label);
	}
	.data-table__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.data-table__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.data-table__inner) :global(.data-table__note) {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		color: var(--data-table-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.data-table__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-muted);
	}

	/*
	 * The runtime Table draws the elements, so these reach them through the classes this component gives its parts. Its
	 * own rules weigh a class and its scope, so these weigh one step more, the least that wins (a site owner's own styles
	 * on a part still win over these).
	 */
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.data-table__inner :global(.data-table__region) {
		border-block-start: 1px solid var(--data-table-rule);
		padding-block-start: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.data-table__inner :global(.data-table__head) {
		border-block-end: 1px solid var(--data-table-line);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--data-table-muted);
		vertical-align: bottom;
		border-inline-end-color: transparent;
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.data-table__inner :global(.data-table__cell) {
		border-block-end-color: var(--data-table-line);
	}
	/* design-lint-allow selector-weight: the runtime Table's own rules weigh two classes; this is the least that wins */
	.data-table__inner :global(.data-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
		border-block-end-color: var(--data-table-line);
		border-inline-end-color: transparent;
	}
</style>
