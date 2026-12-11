<script>
	/**
	 * Text section, Octavo: the long-form typesetting component.
	 * The one strong move: the heading hangs in a start rail beside a serif reading column held to the theme's
	 * reading width (about 70 characters at the body size), and everything inside the column is set like a page of a
	 * book: sans subheadings, one ruled pull quote, a hairline table that scrolls inside itself, quiet code and
	 * captioned figures. Below desktop (or in the Stacked layout) the heading sits above the text.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'From the notebook',
		heading = 'What the bus shelter taught the town',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if has(body)}
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component spacing-budget: a long-form typesetting component sets the rhythm of every kind of block rich text can hold (table, code, figure, quote), each its own */
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
	:where(.text--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.text--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.text--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.text {
		padding-block: var(--so-space-section);
	}
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The rail's words: a kicker over a plain sans heading, both from the start edge. */
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
	}
	.text__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.text__heading {
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.text__content {
		min-inline-size: 0;
	}

	/*
	 * The Container's split, from desktop up and outside the stacked layout: how many of twelve columns the heading
	 * rail takes beside the text. Each side takes its share of what the gap leaves; the reading measure sits on the
	 * text inside its column, so it holds whatever share the rail is given.
	 */
	@media (min-width: 1024px) {
		:where(.text:not(.text--layout-stacked)) .text__inner {
			flex-direction: row;
			column-gap: var(--so-space-2xl);
		}
		:where(.text:not(.text--layout-stacked)) .text__intro {
			flex: var(--text-split) 1 0;
		}
		:where(.text:not(.text--layout-stacked)) .text__content {
			flex: calc(12 - var(--text-split)) 1 0;
		}
	}

	/* The text: serif, held to the reading width (and to 40 em, so a site with smaller type keeps its measure), from the start edge. */
	:where(.text__content) :global(.text__body) {
		max-inline-size: min(100%, var(--so-container-reading), 40em);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/*
	 * Subheadings are sans, so a reader can scan. The base stylesheet styles the third and fourth levels; the second
	 * (and fifth) arrive as bare elements, so they are set here.
	 */
	:where(.text__content) :global(.text__body h2) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.text__content) :global(.text__body h5) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* The one pull style: the deck's size, upright, between two hairlines. No bar, no marks, no italics unless written. */
	:where(.text__content) :global(.text__body blockquote) {
		margin-inline: 0;
		padding-inline-start: 0;
		padding-block: var(--so-space-md);
		border-inline-start: 0;
		border-block: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		font-style: normal;
		text-wrap: pretty;
	}

	:where(.text__content) :global(.text__body hr) {
		margin-block: var(--so-space-xl);
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}

	/* Code: a quiet tint in the running text, a ruled box that scrolls inside itself as a block. */
	:where(.text__content) :global(.text__body code) {
		padding-block: 0.08em;
		padding-inline: 0.32em;
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, currentColor 8%, transparent);
		font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
		font-size: 0.86em;
		overflow-wrap: anywhere;
	}
	:where(.text__content) :global(.so-rich__code) {
		padding: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		border-radius: var(--so-radius-sm);
		line-height: 1.55;
		tab-size: 4;
		white-space: pre;
		overflow-wrap: normal;
	}
	:where(.text__content) :global(.so-rich__code code) {
		padding: 0;
		background: none;
		font-size: 0.82em;
		overflow-wrap: normal;
	}

	/* Tables: a sans header row on a rule, hairline rows, tabular figures, and a box that scrolls rather than crush. */
	:where(.text__content) :global(.so-rich__table) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.text__content) :global(.so-rich__table table) {
		inline-size: 100%;
		min-inline-size: 30em;
		border-collapse: collapse;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	:where(.text__content) :global(.so-rich__table th) {
		padding-block: var(--so-space-xs);
		padding-inline: 0 var(--so-space-md);
		border-block-end: 1px solid currentColor;
		font-weight: var(--so-text-h3-weight);
		text-align: start;
		vertical-align: bottom;
	}
	:where(.text__content) :global(.so-rich__table td) {
		padding-block: var(--so-space-sm);
		padding-inline: 0 var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		text-align: start;
		vertical-align: top;
	}

	/* Figures: the picture as wide as the column, its caption small, muted and sans beneath. */
	:where(.text__content) :global(.so-rich__figure) {
		margin-block: var(--so-space-lg);
	}
	:where(.text__content) :global(.so-rich__figure img) {
		inline-size: 100%;
		block-size: auto;
	}
	:where(.text__content) :global(.so-rich__figure figcaption) {
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) :global(.so-rich__figure figcaption) {
		color: inherit;
	}
</style>
