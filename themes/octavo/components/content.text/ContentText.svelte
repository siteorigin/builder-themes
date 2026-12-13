<script>
	/**
	 * Text section, Octavo: the long-form typesetting component.
	 * The one strong move: the heading hangs in a start rail beside a serif reading column held to the theme's
	 * reading width (about 70 characters at the body size), and everything inside the column is set like a page of a
	 * book: sans subheadings, one ruled pull quote, a hairline table that scrolls inside itself, quiet code and
	 * captioned figures. Below desktop (or in the Stacked layout) the heading sits above the text.
	 * As a conversation, a paragraph that opens with a name in bold and a line break is somebody speaking: the first
	 * voice asks quietly and the second answers at the size of a headline, each name in the margin beside its words.
	 * As Lines, a few linked sentences run together as one very large paragraph, each opening the page it comes from.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'From the notebook',
		heading = 'What the bus shelter taught the town',
		headingLevel = 'h2',
		body = [],
		opening = 'plain',
		endMark = false,
		noteLabel = '',
		note = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_ink = 'first',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const headed = $derived(has(eyebrow) || has(heading));
	const written = $derived(has(body));
	const special = $derived(variant_layout === 'conversation' || variant_layout === 'lines');
	// Keep names, linked openings and joined scripts intact. The initial remains in its paragraph.
	const paragraph = $derived(typeof body?.[0] === 'string'
		? [{ text: body[0] }]
		: body?.[0]?.type === 'p' ? body[0].spans : null);
	const first = $derived(paragraph?.find((span) => has(span.text)));
	const drop = $derived(!special && opening === 'initial' && !first?.link &&
		paragraph?.map((span) => span.text).join('').trim().length >= 24 &&
		/^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(first?.text?.trim() ?? ''));
</script>

{#if headed || written || has(note) || so_editing}
	<section
		class={[
			'text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`,
			(variant_layout === 'letter' || variant_layout === 'conversation') && `text--ink-${variant_ink} text--spacing-none`,
			headed && written && 'text--paired',
			written && has(note) && 'text--annotated',
			!special && opening === 'lead' && 'text--lead',
			drop && 'text--initial',
			endMark && 'text--signed',
			so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['text__inner', variant_layout === 'letter' && 'so-surface', so_o?.container]}>
			{#if headed}
				<div class={['text__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if written}
				<div class={['text__content', so_o?.content]}>
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
				</div>
			{/if}
			{#if has(note)}
				<div class={['text__margin', so_o?.margin]}>
					{#if has(noteLabel)}<p data-so-text={so_text?.('noteLabel')} class={['text__label', so_o?.noteLabel]}>{noteLabel}</p>{/if}
					<SoRichText data-so-text={so_text?.('note')} value={note} class={['text__note', so_o?.note]} />
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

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

	/* The section is the container its split answers to, measured inside the page's gutters, as every headed band's is. */
	.text {
		overflow-wrap: anywhere;
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.text__inner {
		--text-split: 3;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail's words: a kicker over a plain sans heading, both from the start edge, under the rail's ink rule. */
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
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
		--text-reading-size: 100;
		--text-letter-inset: 9;
		--text-name-share: 3;
		--text-answer-scale: 100;
		--text-lines-scale: 100;
		min-inline-size: 0;
	}

	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail and the text from the next column line. The Container's split is how many of
	 * twelve columns the rail takes (three by default, the seam the story lists, questions, schedules and forms start on),
	 * scaled to the site's own column count. The text's first line sits level with the kicker under the rail's rule.
	 */
	@container (min-width: 56rem) {
		:where(.text--layout-default.text--paired) .text__inner {
			--text-columns: max(2, var(--so-grid-columns));
			--text-rail: round(max(1, min(var(--text-columns) - 1, var(--text-columns) * var(--text-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--text-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.text--layout-default.text--paired) .text__intro {
			grid-column: 1 / span var(--text-rail);
		}
		:where(.text--layout-default.text--paired) .text__content {
			grid-column: calc(var(--text-rail) + 1) / -1;
		}
		:where(.text--layout-default.text--paired .text__intro + .text__content) {
			padding-block-start: calc(var(--so-space-sm) + 1px);
		}
	}

	/* The text: serif, held to the reading width (and to 40 em, so a site with smaller type keeps its measure), from the start edge. */
	:where(.text__content) :global(.text__body) {
		max-inline-size: min(100%, var(--so-container-reading), 40em);
		font-family: var(--so-text-body-family);
		font-size: calc(var(--so-text-body-size) * var(--text-reading-size) / 100);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* Beside a heading the text is a short passage, not a reading page: a measure of about seventy characters. */
	:where(.text--layout-default.text--paired .text__content) :global(.text__body) {
		max-inline-size: min(100%, 32em);
	}

	/*
	 * Typeset passage: the words themselves are the picture. The heading steps down to a running line over the text, and
	 * the text is set near the second heading's size across ten columns, each new paragraph indented as in a book.
	 */
	.text__intro:where(.text--layout-passage .text__intro) {
		flex-flow: row wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	:where(.text--layout-passage) .text__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.text--layout-passage .text__content) :global(.text__body) {
		max-inline-size: 31em;
		font-size: calc(var(--so-text-lead-size) * 1.22);
		line-height: 1.38;
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	@container (min-width: 48rem) {
		:where(.text--layout-passage .text__content) :global(.text__body) {
			font-size: calc(var(--so-text-lead-size) * 1.48);
		}
	}
	:where(.text--layout-passage .text__content) :global(.text__body > p + p) {
		margin-block-start: 0;
		text-indent: 1.6em;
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
	:where(.text--tone-inverse, .text--layout-conversation) :global(.so-rich__figure figcaption) {
		color: inherit;
	}

	/*
	 * Letter: one sheet on a field of cover ink, its foot running off the section so it reads as paper laid on the page.
	 * The sheet is always the page's paper and ink, whatever the section's tone; the heading opens it at the display size.
	 */
	.text:where(.text--ink-first) {
		--text-field: var(--so-color-cover, var(--so-color-brand));
		--text-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.text:where(.text--ink-second) {
		--text-field: var(--so-color-cover-2, var(--so-color-inverse));
		--text-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.text:where(.text--ink-third) {
		--text-field: var(--so-color-cover-3, var(--so-color-accent));
		--text-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.text:where(.text--layout-letter) {
		padding-block: var(--so-space-xl) 0;
		background-color: var(--text-field);
	}
	.text__inner:where(.text--layout-letter .text__inner) {
		row-gap: var(--so-space-xl);
		max-inline-size: 60rem;
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-2xl);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.text--layout-letter) .text__intro {
		gap: var(--so-space-sm);
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.text--layout-letter) .text__heading {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.06), max(var(--so-text-h3-size), 10.5cqi));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	:where(.text--layout-letter .text__content) :global(.text__body) {
		max-inline-size: 33em;
		font-size: calc(var(--so-text-lead-size) * 1.04);
		line-height: 1.6;
	}
	@container (min-width: 48rem) {
		.text__inner:where(.text--layout-letter .text__inner) {
			padding: var(--so-space-2xl) clamp(var(--so-space-xl), 8cqi, 7rem) var(--so-space-section);
		}
		/* The text starts a step in from the heading, as a letter's does under its salutation. */
		:where(.text--layout-letter) .text__content {
			padding-inline-start: clamp(0px, calc(var(--text-letter-inset) * 1cqi), 8rem);
		}
	}

	:where(.text--layout-letter .text__content) :global(.text__body p) {
		text-wrap: pretty;
	}

	/*
	 * Conversation: two voices on a field of cover ink. The question is read, the answer is heard, so the second voice is
	 * set at the size of a headline. On a wide section each name stands on the first line of its words, in a margin that
	 * ends on the site's own column line; on a narrow one it stands above them.
	 */
	.text:where(.text--layout-conversation) {
		background-color: var(--text-field);
		color: var(--text-on-field);
		--so-surface-ink: var(--text-on-field);
		--so-surface-ink-text: var(--text-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--text-on-field) 86%, var(--text-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.text__intro:where(.text--layout-conversation .text__intro) {
		flex-flow: row wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: var(--so-space-md);
	}
	:where(.text--layout-conversation) .text__eyebrow {
		order: 1;
	}
	:where(.text--layout-conversation) .text__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.text--layout-conversation .text__content) :global(.text__body) {
		max-inline-size: 100%;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.text--layout-conversation .text__content) :global(.text__body > p) {
		max-inline-size: 34em;
		margin-block: 0;
	}
	:where(.text--layout-conversation .text__content) :global(.text__body > p + p) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.text--layout-conversation .text__content) :global(.text__body > p > strong:where(:first-child:has(+ br))) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: normal;
	}
	:where(.text--layout-conversation .text__content) :global(.text__body > p + p:where(:nth-child(even of :has(> strong:first-child + br)))) {
		max-inline-size: none;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-display-family);
		font-size: clamp(1em, calc(1.72em * var(--text-answer-scale) / 100), 11cqi);
		line-height: 1.08;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	@container (min-width: 36rem) {
		:where(.text--layout-conversation .text__content) :global(.text__body > p + p:where(:nth-child(even of :has(> strong:first-child + br)))) {
			font-size: calc(2.5em * var(--text-answer-scale) / 100);
		}
	}
	@container (min-width: 56rem) {
		:where(.text--layout-conversation) .text__content {
			--text-margin: calc((min(100cqi, var(--so-container-content)) + var(--so-grid-gutter)) * var(--text-name-share) / 12);
		}
		:where(.text--layout-conversation .text__content) :global(.text__body > p) {
			max-inline-size: calc(var(--text-margin) + 34em);
			padding-inline-start: var(--text-margin);
		}
		:where(.text--layout-conversation .text__content) :global(.text__body > p + p:where(:nth-child(even of :has(> strong:first-child + br)))) {
			font-size: calc(3.3em * var(--text-answer-scale) / 100);
			line-height: 1.04;
		}
		:where(.text--layout-conversation .text__content) :global(.text__body > p > strong:where(:first-child:has(+ br))) {
			display: inline-block;
			inline-size: var(--text-margin);
			margin-inline-start: calc(var(--text-margin) * -1);
		}
		:where(.text--layout-conversation .text__content) :global(.text__body > p > strong:where(:first-child) + br) {
			display: none;
		}
	}

	/*
	 * Lines: sentences run together as one paragraph across the page, at the size of a headline. Neighbours take turns in
	 * the text's ink and the accent's, so each reads as one link however its lines break; a thin rule under every one says
	 * it is a link without its colour, and thickens under the pointer.
	 */
	.text__intro:where(.text--layout-lines .text__intro) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.text--layout-lines) .text__heading {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.text--layout-lines .text__content) :global(.text__body) {
		max-inline-size: 100%;
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-body-size), calc(min(var(--so-text-display-size) * 1.75, 9.4cqi) * var(--text-lines-scale) / 100));
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	@container (min-width: 48rem) {
		:where(.text--layout-lines .text__content) :global(.text__body) {
			font-size: calc(min(var(--so-text-display-size) * 1.75, 6.6cqi) * var(--text-lines-scale) / 100);
			line-height: 1.04;
		}
	}
	:where(.text--layout-lines .text__content) :global(.text__body a) {
		color: inherit;
		text-decoration: underline 0.03em color-mix(in srgb, currentColor 55%, transparent);
		text-underline-offset: 0.1em;
	}
	:where(.text--layout-lines .text__content) :global(.text__body a:where(:nth-of-type(even))) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	@media (hover: hover) {
		:where(.text--layout-lines .text__content) :global(.text__body a:where(:hover)) {
			text-decoration: underline 0.08em currentColor;
		}
	}

	/* Essay: one reading measure, with the sources or a correction in the outer margin.
	   In the document the note always follows the text, including in a narrow column. */
	:where(.text--layout-essay) .text__inner {
		max-inline-size: var(--so-container-reading);
	}
	:where(.text--layout-essay) .text__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.text--layout-essay .text__content) :global(.text__body > p) {
		text-wrap: pretty;
	}
	.text__margin {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		max-inline-size: 32rem;
		min-inline-size: 0;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.text__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.text__margin) :global(.text__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	@container (min-width: 56rem) {
		:where(.text--layout-essay.text--annotated) .text__inner {
			display: grid;
			align-items: start;
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			max-inline-size: min(var(--so-container-content), calc(1.5 * var(--so-container-reading) + var(--so-space-2xl)));
		}
		:where(.text--layout-essay) .text__intro {
			grid-column: 1 / -1;
		}
		:where(.text--layout-default.text--paired) .text__margin {
			grid-column: calc(var(--text-rail) + 1) / -1;
		}
	}

	:where(.text--layout-default:not(.text--paired)) .text__inner {
		max-inline-size: var(--so-container-reading);
	}

	/* A large opening stays in the body face. The drop cap uses the browser’s own
	   line metrics, so even a one-word paragraph cannot run into the next one. */
	:where(.text--lead .text__content) :global(.text__body > p:where(:first-child)) {
		font-size: 1.21em;
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	:where(.text--initial .text__content) :global(.text__body > p:where(:first-child))::first-letter {
		-webkit-initial-letter: 2;
		initial-letter: 2;
		margin-inline-end: 0.08em;
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.text--signed .text__content) :global(.text__body > p:where(:last-child))::after {
		content: '';
		display: inline-block;
		inline-size: 0.48em;
		block-size: 0.48em;
		margin-inline-start: 0.4em;
		background-color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.text--signed .text__content) :global(.text__body:where(:not(:has(> p:last-child))))::after {
		content: '';
		display: block;
		inline-size: 0.48em;
		block-size: 0.48em;
		margin-block-start: var(--so-space-md);
		background-color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.text--layout-conversation .text__content) :global(.text__body > p > strong:where(:first-child:has(+ br))) {
		padding-inline-end: var(--so-space-xs);
		vertical-align: top;
	}
</style>
