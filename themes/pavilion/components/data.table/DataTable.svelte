<script>
	/**
	 * A ruled table: an intro, then a table property drawn by the site's runtime Table inside one panel (a white
	 * surface on a hairline), with an optional caption and the first column naming each row. On a phone the table
	 * scrolls sideways inside the panel, the first column (or the row headings) kept in view.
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
		<div class={['data-table__panel', 'so-surface', so_o?.panel]}>
			<SoTable {table} {caption} label={has(heading) ? heading.trim() : ''} {rowHeaders} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
		</div>
	</div>
</section>

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.data-table {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
		color: var(--so-color-muted);
	}
	:where(.data-table--tone-inverse) .data-table__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/*
	 * The panel: a white surface on one hairline, with the table inside it. The table scrolls sideways within the
	 * panel's padding, and its pinned first column is painted on the panel's own ground.
	 */
	.data-table__panel {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		--so-table-pin-fill: var(--so-color-surface);
		--so-table-pin-text: var(--so-color-text);
		min-width: 0;
		padding: var(--so-space-md) var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	@media (max-width: 599.98px) {
		.data-table__panel {
			padding-inline: var(--so-space-md);
		}
	}
	/* A link in a cell is a tap target a finger can find: 44px tall, the row keeping its own height. */
	:where(.data-table__panel) :global(a) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
	}
</style>
