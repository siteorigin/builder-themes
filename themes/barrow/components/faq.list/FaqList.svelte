<script>
	/**
	 * FAQ: rows that open to their formatted text (questions and answers, a syllabus, an itinerary), under a heading
	 * that sits beside them from desktop up. Each row is a native disclosure, so it opens with the keyboard and reads
	 * correctly without any script.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'What clients ask before we start',
		headingLevel = 'h2',
		lead = 'If yours is not here, email the studio and we will reply within two working days.',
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
							<span class="faq__mark" aria-hidden="true"><SoIcon name="plus" class="faq__icon" /></span>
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

	/* The eyebrow sits on the heading; the lead takes a step of its own. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.faq--tone-inverse) .faq__eyebrow {
		color: var(--so-color-accent);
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
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Rows under one hairline, each ruled off below: rows, not boxes. */
	.faq__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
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
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* One line of the question tall, so the mark sits level with its first line however the question wraps. */
	.faq__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.faq__mark) :global(.faq__icon) {
		font-size: var(--so-text-body-size);
		color: var(--so-color-muted);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1), rotate 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.faq--tone-inverse .faq__mark) :global(.faq__icon) {
		color: var(--so-color-on-inverse);
	}
	:where(.faq__item[open] .faq__mark) :global(.faq__icon) {
		rotate: 45deg;
	}
	@media (hover: hover) {
		:where(.faq__summary:hover .faq__mark) :global(.faq__icon) {
			color: var(--so-color-text);
		}
		:where(.faq--tone-inverse .faq__summary:hover .faq__mark) :global(.faq__icon) {
			color: var(--so-color-accent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.faq__mark) :global(.faq__icon) {
			transition: none;
		}
	}
	/* An open row pulls its answer up by closing the question's bottom padding by the same amount, and starts the
	   answer below the focus ring (3px offset + 2px line), so the ring never crosses the answer's first line. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: max(0px, calc(var(--so-space-lg) - var(--so-space-md) - 5px));
	}
	.faq__answer {
		margin-block: calc(var(--so-space-md) * -1) var(--so-space-lg);
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.faq__item[open]) > .faq__answer {
		margin-block-start: 5px;
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: var(--so-color-on-inverse);
	}

	/* From desktop the heading takes its share of twelve (a third by default) beside the questions, which take the
	   rest. */
	@media (min-width: 1024px) {
		.faq__inner {
			flex-direction: row;
			align-items: start;
			gap: var(--so-space-3xl);
		}
		.faq__intro {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		/* Beside the questions the heading fills its share, the reading measure its lead's own; alone, it keeps its
		   measure. */
		.faq__intro:where(:not(:only-child)) {
			max-width: none;
		}
		.faq__lead {
			margin-block-start: var(--so-space-md);
		}
		.faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
	}
</style>
