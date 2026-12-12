<script>
	/**
	 * FAQ: a short heading in a rail at the start, from desktop up, beside a ruled list of rows that each open to their
	 * formatted text (questions and answers, a syllabus, an itinerary). Each row is a native disclosure (`details` and
	 * `summary`), so it opens with the keyboard and reads correctly without any script. A hairline-drawn plus at the row's
	 * end becomes a minus while it is open.
	 */
	import { has } from '../runtime/util.js';
		import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions',
		headingLevel = 'h2',
		lead = 'If your question is not here, write and I will reply within two working days.',
		items,
		structuredData = true,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(items)}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					<details class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
						<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
							<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
							<span class="faq__toggle-icon" aria-hidden="true"></span>
						</summary>
						<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
							<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
						</div>
					</details>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.faq {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--faq-rule: var(--so-color-border);
		--faq-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		--faq-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--faq-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the questions from desktop
	   up. */
	.faq__inner {
		--faq-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A short heading with its line beneath: a rail at the start from desktop up, above the list below. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--faq-muted);
	}
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		max-width: 22em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--faq-muted);
	}

	/* Rows under one hairline, each ruled off below: rows, not boxes. */
	.faq__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--faq-rule);
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-rule);
	}
	.faq__summary {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A plus drawn from two hairlines, one line of the question tall so it stays level with the question's first line
	   however it wraps. Open, the upright one closes and it reads as a minus. */
	.faq__toggle-icon {
		position: relative;
		flex: none;
		width: 0.875rem;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--faq-muted);
	}
	.faq__toggle-icon::before,
	.faq__toggle-icon::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: 50%;
		height: 1px;
		background: currentColor;
	}
	.faq__toggle-icon::after {
		transform: rotate(90deg);
	}
	:where(.faq__item[open]) .faq__toggle-icon::after {
		transform: rotate(90deg) scaleX(0);
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__toggle-icon::after {
			transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Hover only where a click lands: the row's glyph takes the text's own colour. */
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__toggle-icon {
			color: inherit;
		}
	}
	/* An open row hands the answer the question's lower padding, so the answer sits close under its question. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	.faq__answer {
		max-width: 34em;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--faq-muted);
	}

	/* From desktop the heading takes its share of twelve beside the questions, which take the rest. */
	@media (min-width: 1024px) {
		.faq__inner {
			flex-direction: row;
			align-items: start;
			gap: var(--so-grid-gutter);
		}
		.faq__intro {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		.faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
	}
</style>
