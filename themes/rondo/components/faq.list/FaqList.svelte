<script>
	/**
	 * FAQ: a heading pinned in a rail at the start, beside ruled rows of questions in the row-title style and a square plus
	 * that becomes a minus as a row opens (questions and answers, a syllabus, an itinerary). The rows are native
	 * disclosures under a heavy rule, so they open with the keyboard and read correctly without any script.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'What clients ask before we start',
		headingLevel = 'h2',
		lead = 'If yours is not here, email the studio and we will reply within two working days.',
		items,
		singleOpen = false,
		showNumbers = true,
		variant_display = 'closed',
		so_editing = false,
		structuredData = true,
		variant_tone = 'default',
		variant_opening = 'rail',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Native name groups belong to this section alone, even with several FAQs on a page.
	const group = $props.id();
	const exclusive = $derived(singleOpen && (variant_display === 'closed' || variant_display === 'first'));
	const hasAnswer = (item) => Array.isArray(item.answer)
		? item.answer.some((block) => block?.spans ? block.spans.some((span) => has(span.text)) : has(block))
		: has(item.answer);
	const rows = $derived((items ?? []).filter((item) => has(item.question) || hasAnswer(item) || so_editing === true));
	const first = $derived(rows.find((item) => has(item.question) && hasAnswer(item)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--opening-${variant_opening}`, !showNumbers && 'faq--unnumbered', so_o?.root, className]}
	hidden={!hasIntro && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="faq__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{@const toggle = variant_display !== 'list' && has(item.question) && hasAnswer(item)}
					{@const expanded = variant_display === 'all' || (variant_display === 'first' && item === first)}
					<svelte:element
						this={toggle ? 'details' : 'div'}
						hidden={!rows.includes(item)}
						name={toggle && exclusive ? group : undefined}
						open={toggle && expanded ? true : undefined}
						class={['faq__item', !toggle && 'faq__item--static', so_o?.item, so_oi?.[item.id]?.item]}
					>
						{#if has(item.question) || so_editing === true}
							<svelte:element this={toggle ? 'summary' : 'div'} class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								{#if toggle}<span class="faq__mark" aria-hidden="true"></span>{/if}
							</svelte:element>
						{/if}
						{#if hasAnswer(item) || so_editing === true}
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						{/if}
					</svelte:element>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.faq {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the questions from
	   desktop up. */
	.faq__inner {
		--faq-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail: eyebrow, heading and lead stacked at the start. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.faq__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.faq__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 26rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: var(--so-color-on-inverse);
	}

	/* Ruled rows: a heavy rule opens the list and a hairline closes each row. */
	.faq__list {
		display: flex;
		flex-direction: column;
		counter-reset: faq;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.faq__summary {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		cursor: pointer;
		min-height: 44px;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		flex: 1 1 auto;
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
		/* Its first line centred on the square marker beside it (which is taller than a line). */
		padding-block-start: max(0px, calc((2.5rem - 1lh) / 2));
	}

	/* Square plus and minus marks sit level with the first line. */
	.faq__mark {
		position: relative;
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid currentColor;
	}
	.faq__mark::before,
	.faq__mark::after {
		content: '';
		position: absolute;
		inset: 0;
		margin: auto;
		background: currentColor;
	}
	.faq__mark::before {
		width: 1rem;
		height: var(--so-space-rule, 2px);
	}
	.faq__mark::after {
		width: var(--so-space-rule, 2px);
		height: 1rem;
	}
	:where(.faq__item[open]) .faq__mark {
		border-color: var(--so-color-brand);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where(.faq--tone-inverse .faq__item[open]) .faq__mark {
		border-color: var(--so-color-accent);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	:where(.faq__item[open]) .faq__mark::after {
		scale: 1 0;
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__mark {
			background: currentColor;
		}
		:where(.faq__summary:hover) .faq__mark::before,
		:where(.faq__summary:hover) .faq__mark::after {
			background: var(--so-color-background);
		}
		:where(.faq--tone-muted .faq__summary:hover) .faq__mark::before,
		:where(.faq--tone-muted .faq__summary:hover) .faq__mark::after {
			background: var(--so-color-surface-alt);
		}
		:where(.faq--tone-inverse .faq__summary:hover) .faq__mark::before,
		:where(.faq--tone-inverse .faq__summary:hover) .faq__mark::after {
			background: var(--so-color-inverse);
		}
		/* An open row keeps its violet when pointed at. */
		:where(.faq__item[open] .faq__summary:hover) .faq__mark {
			background: var(--so-color-brand);
		}
		:where(.faq__item[open] .faq__summary:hover) .faq__mark::before {
			background: var(--so-color-on-brand);
		}
		:where(.faq--tone-inverse .faq__item[open] .faq__summary:hover) .faq__mark {
			background: var(--so-color-accent);
		}
		:where(.faq--tone-inverse .faq__item[open] .faq__summary:hover) .faq__mark::before {
			background: var(--so-color-inverse);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__mark {
			transition: background-color 160ms ease, border-color 160ms ease;
		}
		.faq__mark::after {
			transition: scale 200ms ease;
		}
	}
	/* An open row closes the question's bottom padding to a small step, so its answer starts clear of the focus ring
	   (3px offset + 2px line) and the ring never crosses the answer's first line. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	.faq__answer {
		margin-block: 0 var(--so-space-lg);
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		/* From tablet each question is numbered in the label face. The numbers are the list's own. */
		.faq__summary::before {
			counter-increment: faq;
			content: counter(faq, decimal-leading-zero);
			flex: none;
			width: 3rem;
			/* Centred on the marker's height, level with the question's first line. */
			padding-block-start: calc((2.5rem - 1lh) / 2);
			font-family: var(--so-text-eyebrow-family);
			font-size: var(--so-text-eyebrow-size);
			line-height: var(--so-text-eyebrow-line-height);
			font-weight: var(--so-text-eyebrow-weight);
			letter-spacing: var(--so-text-eyebrow-tracking);
			color: var(--so-color-muted);
			font-variant-numeric: tabular-nums;
		}
		:where(.faq--tone-inverse) .faq__summary::before {
			color: var(--so-color-accent);
		}
		.faq__answer {
			margin-inline-start: calc(3rem + var(--so-space-lg));
		}
	}

	/* From desktop the heading rail takes its share of twelve (half by default, so the questions start on the half-way
	   column Rondo's stepped openings share) at the start, pinned as the rows scroll past, and the questions take the
	   rest. */
	@media (min-width: 1024px) {
		.faq__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--faq-split) / 12)) minmax(0, 1fr);
			align-items: start;
			gap: var(--so-grid-gutter);
		}
		.faq__intro {
			min-width: 0;
			padding-inline-end: var(--so-space-2xl);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		/* Alone, it keeps a measure of its own. */
		.faq__intro:where(:only-child) {
			position: static;
			max-width: var(--so-container-reading);
		}
		.faq__list {
			grid-column: 2;
			min-width: 0;
		}
		.faq__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	@media print {
		.faq__intro {
			position: static;
		}
	}
	/* Stepped or inset, the heading opens above the questions instead of beside them (BRIEF.md, stepping). From a
	   tablet the eyebrow, heading and standfirst sit on the site's columns and share two lines with every other Rondo
	   section: the start edge, and a step line (column 5 of twelve on a tablet, the half-way column 7 from a desktop).
	   Stepped, the heading runs across the top and the standfirst drops below it from the step line; inset, the whole
	   opening starts on the step line. */
	@media (min-width: 768px) {
		.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) {
			--faq-tracks: max(2, var(--so-grid-columns));
			--faq-step: calc(round(down, var(--faq-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--faq-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--faq-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.faq__eyebrow:where(.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) > *),
		.faq__heading:where(.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.faq__lead:where(.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) > *) {
			grid-column: var(--faq-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		/* Inset: the whole opening from the step line, the questions beneath back at the start edge. */
		:where(.faq--opening-inset) .faq__intro > * {
			grid-column: var(--faq-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) {
			--faq-step: calc(round(down, var(--faq-tracks) / 2, 1) + 1);
		}
		.faq__heading:where(.faq__intro:where(.faq--opening-stepped *, .faq--opening-inset *) > *) {
			grid-column: 1 / min(calc(var(--faq-step) + 2), calc(var(--faq-tracks) + 1));
		}
		.faq__heading:where(.faq--opening-inset .faq__intro > *) {
			grid-column: var(--faq-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		:where(.faq--opening-stepped, .faq--opening-inset) .faq__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-2xl);
		}
		:where(.faq--opening-stepped, .faq--opening-inset) .faq__intro {
			position: static;
			padding-inline-end: 0;
		}
	}

	.faq:where([hidden]),
	.faq__item:where([hidden]) {
		display: none;
	}
	:where(.faq__item--static) .faq__summary {
		cursor: auto;
		justify-content: start;
	}
	:where(.faq__item--static:has(.faq__answer)) .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	.faq__answer:where(:only-child) {
		margin-block-start: var(--so-space-lg);
		margin-inline-start: 0;
	}
	:where(.faq--unnumbered) .faq__summary::before {
		display: none;
	}
	:where(.faq--unnumbered) .faq__answer {
		margin-inline-start: 0;
	}
	.faq__summary:where(:focus-visible) {
		outline: var(--so-space-rule, 2px) solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	@media (forced-colors: active) {
		.faq__mark::before,
		.faq__mark::after {
			forced-color-adjust: none;
			background: ButtonText;
		}
	}
	@media print {
		.faq__item::details-content {
			display: block;
			content-visibility: visible;
		}
		.faq__mark {
			display: none;
		}
		.faq__summary {
			justify-content: start;
			break-after: avoid;
		}
	}
</style>
