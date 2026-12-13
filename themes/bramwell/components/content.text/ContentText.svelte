<script>
	/**
	 * The strong move: the long-form rail. The heading group sits in a start rail and the text hangs from one strong
	 * rule in the wide column, held to a reading measure, its first paragraph set as a lead, with a rhythm that gives
	 * subheadings, lists, quotes and links room. Stacked below desktop, the same rule under the heading.
	 *
	 * `sections` sets how the text's own sections (each heading 2 and what follows it) are laid out, by the room the text
	 * has rather than the window's: one after another, or with the headings beside the text, as ruled rows, in two
	 * columns, as numbered stages, or each opening on a large heading. The text stays one piece of writing in all of them.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'What comes out of the first meeting',
		headingLevel = 'h2',
		note = '',
		body = [],
		openingLead = true,
		pinHeading = false,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_sections = 'flow',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(note));
</script>

{#if hasIntro || has(body)}
<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, `text--sections-${variant_sections}`, openingLead && 'text--lead', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['text__intro', pinHeading && 'text__intro--pinned', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['text__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
		{#if has(body)}
			<!-- The text's column: the whole of its share, with the rule on top; the text keeps its measure inside it. -->
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the text, from desktop up. */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: var(--so-container-reading);
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.text__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.text--tone-inverse) .text__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.text__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}

	.text__note {
		max-width: 38ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) .text__note {
		color: inherit;
	}
	:where(.text__heading) + .text__note {
		margin-block-start: var(--so-space-xs);
	}

	/* The one strong rule the text hangs from. Where the text is set in sections, the Text column part also says how many
	   of twelve columns a section's heading takes, and how far numbered stages stand in from their numbers. */
	.text__content {
		--text-section-heading-share: 4;
		--text-stage-inset: 100;
		--text-measure: 30;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	:where(.text__content) :global(.text__body) {
		max-width: calc(var(--text-measure) * 1em);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* The rhythm of long text: a lead paragraph, subheadings that belong to what follows them, hairline-ruled quotes. */
	:where(.text--lead) :global(.text__body > :where(p:first-child)) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:global(.text__body > :where(h2)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:global(.text__body > :where(h3)) {
		font-size: 1.125em;
	}
	:global(.text__body > :where(blockquote)) {
		margin-top: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		border-inline-start: 1px solid currentColor;
		font-size: 1.0625em;
	}
	:global(.text__body :where(strong)) {
		font-weight: var(--so-text-h3-weight);
	}
	:global(.text__body :where(.so-rich--number)) {
		font-variant-numeric: tabular-nums;
	}

	/* From desktop the heading takes its share of twelve and the text the rest, in its own column. */
	@media (min-width: 1024px) {
		.text__inner {
			--text-columns: max(2, var(--so-grid-columns));
			--text-span: round(max(1, min(var(--text-columns) - 1, var(--text-columns) * var(--text-split) / 12)), 1);
			--text-line: calc(var(--text-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--text-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.text__intro {
			grid-column: 1 / var(--text-line);
		}
		:where(.text--layout-stacked) .text__inner {
			display: flex;
			align-items: stretch;
		}
		.text__content {
			grid-column: var(--text-line) / -1;
		}
		.text__heading {
			max-width: none;
		}
	}

	@media screen and (min-width: 1024px) and (min-height: 36rem) {
		:where(.text--layout-default) .text__intro--pinned {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
		}
	}

	.text__intro:where(:only-child) {
		grid-column: 1 / -1;
		max-width: var(--so-container-reading);
	}
	/* Prose with no rail of its own sits in the middle of the page. */
	:where(.text--sections-flow) .text__content:where(:only-child) {
		grid-column: 1 / -1;
		width: 100%;
		max-width: min(var(--so-container-reading), calc(var(--text-measure) * var(--so-text-body-size)));
		margin-inline: auto;
	}

	/* ---- How the text's sections are set. Each is one column in a narrow space, and its own form where there is room. ---- */
	.text__content:where(.text:not(.text--sections-flow) .text__content) {
		container-type: inline-size;
	}
	/* With no heading of its own the text has the whole width, and needs no rule over it. */
	.text__inner:where(.text:not(.text--sections-flow) .text__inner:not(:has(> .text__intro))) {
		display: block;
		max-width: var(--so-container-content);
	}
	.text__content:where(.text:not(.text--sections-flow) .text__content:only-child) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.text:not(.text--sections-flow)) :global(.text__body) {
		max-width: none;
	}
	:where(.text:not(.text--sections-flow)) :global(.text__body > *) {
		max-width: calc(var(--text-measure) * 1em);
	}
	:where(.text:not(.text--sections-flow)) :global(.text__body > h2) {
		margin-top: var(--so-space-2xl);
		max-width: 22em;
		text-wrap: balance;
	}
	:where(.text:not(.text--sections-flow)) :global(.text__body > h2:where(:first-child)) {
		margin-top: 0;
	}
	/* The opening paragraph of a text in sections is its standfirst. */
	:where(.text--lead:is(.text--sections-hung, .text--sections-chapters)) :global(.text__body > p:where(:first-child:has(~ h2))) {
		max-width: calc(var(--text-measure) * 1em);
		font-size: var(--so-text-h3-size);
		line-height: 1.36;
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}

	/* A section opening on a ruled heading already has a top rule of its own. */
	:where(.text--sections-sheet, .text--sections-columns, .text--sections-chapters) .text__content:where(:has(> :global(.text__body > h2:first-child))) {
		padding-block-start: 0;
		border-block-start: 0;
	}

	/* Ruled rows and columns: a line over every section. */
	:where(.text--sections-sheet, .text--sections-columns) :global(.text__body > h2) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		max-width: none;
	}
	:where(.text--sections-sheet, .text--sections-columns) :global(.text__body > h2 + *) {
		margin-top: var(--so-space-xs);
	}

	/* Even double-digit stage numbers have a margin of their own at the smallest inset. */
	:where(.text--sections-stages) :global(.text__body) {
		--text-margin: calc(clamp(2.75rem, 12cqi, 6rem) * var(--text-stage-inset) / 100);
		counter-reset: stage;
	}
	:where(.text--sections-stages) :global(.text__body > :where(h2, h2 ~ *)) {
		margin-inline-start: var(--text-margin);
	}
	:where(.text--sections-stages) :global(.text__body > h2) {
		position: relative;
		text-wrap: pretty;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.text--sections-stages) :global(.text__body > h2::before) {
		counter-increment: stage;
		content: counter(stage);
		font-size: min(1em, calc(var(--text-margin) * 0.56));
		line-height: calc(var(--so-text-h2-size) * var(--so-text-h2-line-height));
		position: absolute;
		inset-inline-start: calc(-1 * var(--text-margin));
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	:where(.text--sections-stages.text--tone-inverse) :global(.text__body > h2::before) {
		color: inherit;
	}

	/* Large headings: each section opens under a rule, on a heading the size of a page section's. */
	:where(.text--sections-chapters) :global(.text__body > h2) {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		max-width: none;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	@container (min-width: 36rem) {
		/* Headings in the first third, the text in the rest, on the site grid's own columns. A heading may stand over two rows, so one that wraps never
		   pushes the second paragraph down. */
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body) {
			display: grid;
			grid-template-columns: max(min(41%, 15rem), (100% + var(--so-grid-gutter)) * var(--text-section-heading-share) / 12) minmax(0, 1fr);
			align-items: start;
		}
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > *) {
			grid-column: 1 / -1;
		}
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > h2) {
			grid-column: 1;
			grid-row: span 2;
			font-size: min(var(--so-text-h3-size), max(1.25rem, 3.4cqi));
			margin-top: var(--so-space-2xl);
			padding-inline-end: var(--so-grid-gutter);
		}
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > :where(h2 ~ :not(h2))) {
			grid-column: 2;
		}
		/* What a heading introduces starts on the heading's own line. */
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > h2 + *) {
			margin-top: calc(var(--so-space-2xl) + 0.1em);
		}
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > h2:where(:first-child)),
		:where(.text--sections-hung, .text--sections-sheet) :global(.text__body > h2:where(:first-child) + *) {
			margin-top: 0;
		}
		:where(.text--sections-sheet) :global(.text__body > h2),
		:where(.text--sections-sheet) :global(.text__body > h2 + *) {
			margin-top: var(--so-space-xl);
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid currentColor;
		}
		:where(.text--sections-sheet) :global(.text__body > h2 + *) {
			max-width: none;
			padding-inline-end: max(0px, 100% - var(--text-measure) * 1em);
		}
		/* Large headings run across; the text stands in from them. */
		:where(.text--sections-chapters) :global(.text__body > :where(h2 ~ :not(h2))) {
			margin-inline-start: calc((100% + var(--so-grid-gutter)) * var(--text-section-heading-share) / 12);
		}
	}
	@container (min-width: 42rem) {
		/* Two columns, for a text of up to five sections: a longer one is read down the page instead. */
		:where(.text--sections-columns) :global(.text__body:where(:not(:has(> h2:nth-of-type(6))))) {
			columns: 2;
			column-gap: var(--so-grid-gutter);
		}
		:where(.text--sections-columns) :global(.text__body:where(:not(:has(> h2:nth-of-type(6)))) > p:where(:first-child:has(~ h2))) {
			column-span: all;
			margin-block-end: var(--so-space-xl);
		}
		:where(.text--sections-columns) :global(.text__body > :where(h2, h3)) {
			break-after: avoid;
		}
		/* Prefer a column break at the next heading. A short list belongs to the text that introduces it. */
		:where(.text--sections-columns) :global(.text__body > :where(p, ul, ol, blockquote, figure)) {
			break-inside: avoid;
			break-before: avoid;
		}
		:where(.text--sections-columns) :global(.text__body > p:where(:first-child) + h2) {
			margin-top: 0;
		}
	}

	/* Pictures, tables and code inside the text keep its width and the theme's corners. */
	:global(.text__body > :where(.so-rich__figure)) {
		margin-block: var(--so-space-xl);
	}
	:global(.text__body :where(.so-rich__figure) img) {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--so-radius-md);
	}
	:global(.text__body :where(.so-rich__figure) figcaption) {
		margin-top: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:global(.text__body :where(.so-rich__table, .so-rich__code)) {
		max-width: 100%;
		overflow-x: auto;
	}
</style>
