<script>
	/**
	 * Broadsheet's FAQ is set as an interview: after the heading and italic standfirst (on the page's axis from tablet
	 * width, on the start edge on a phone; one opening line, so no kicker over the heading by default, REVIEW.md D11),
	 * each question stands in the headline face's semibold, opening with a bold capital "Q" in the label face and the
	 * brand's red, in a centred column. The answer opens beneath in text size, on the question's edge, on the reading
	 * measure taken whole, as the standfirst is (D4); the heading is no wider than 1.2 times it (D5). The pairs are
	 * parted by space alone, never a rule or a box.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script; the "Q" (a row number when the rows are not offered as questions) is drawn with an empty alternative, so a screen reader hears only the question. A small
	 * plus at the question's end, in the question's own colour (REVIEW.md D34), turns to a cross while it is open. Printed, every answer is on the sheet. Whether the
	 * rows are offered to search engines as questions and answers (`structuredData`) is the placement's choice, which
	 * the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions readers ask before subscribing',
		headingLevel = 'h2',
		lead = 'If yours is not here, write to the managing editor. We answer within two working days.',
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

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, structuredData !== false && 'faq--questions', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="faq__inner">
		{#if hasIntro}
			<div class="faq__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="faq__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="faq__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<div class="faq__list">
				{#each items.filter((item) => has(item.question)) as item (item.id)}
					<details class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
						<summary class="faq__summary">
							<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
							<span class="faq__mark" aria-hidden="true"><SoIcon name="plus" class="faq__toggle-icon" /></span>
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
		/* The room the hanging "Q" takes at the start of each question and answer. */
		--faq-hang: 1.75rem;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.faq:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.faq__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.faq__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	/* No wider than 1.2 times the standfirst's measure (REVIEW.md D5). */
	.faq__heading {
		max-width: calc(1.2 * var(--so-container-reading));
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.faq__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The interview: one column on the reading measure, the "Q" hanging before it, each pair a unit parted from the
	 * next by space. */
	.faq__list {
		counter-reset: faq-row;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
		/* The plus stands in one end column close to the questions, at the end of a row that is clickable across. */
		max-width: calc(var(--so-container-reading) + var(--faq-hang));
	}

	/* The question: the "Q" in its own start column, the words, then the plus, level with the first line. */
	.faq__summary {
		counter-increment: faq-row;
		display: grid;
		grid-template-columns: var(--faq-hang) minmax(0, 1fr) auto;
		align-items: baseline;
		align-content: center;
		column-gap: 0;
		/* A question on one line is still a full touch target. */
		min-block-size: 44px;
		padding-block: var(--so-space-xs);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	/* Questions open with the "Q"; rows that hold something else (a syllabus, an itinerary) are numbered instead. */
	.faq__summary::before {
		content: counter(faq-row) / '';
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: lining-nums;
		color: var(--so-color-brand);
	}
	.faq__summary:where(.faq--questions *)::before {
		content: 'Q' / '';
	}
	:where(.faq--tone-inverse) .faq__summary::before {
		color: var(--so-color-accent);
	}
	.faq__question {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
		max-width: 24em;
	}
	/* One line of the question tall, so the plus sits level with its first line however the question wraps. */
	.faq__mark {
		display: flex;
		align-items: center;
		align-self: start;
		height: 1lh;
		padding-inline-start: var(--so-space-md);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.faq__mark) :global(.faq__toggle-icon) {
		font-size: var(--so-text-small-size);
	}
	/* Under the pointer the question and its plus turn the brand's red, as a plain link does. */
	@media (hover: hover) {
		.faq__question:where(.faq__summary:hover *),
		.faq__mark:where(.faq__summary:hover *) {
			color: var(--so-color-brand);
		}
		.faq__question:where(.faq--tone-inverse .faq__summary:hover *),
		.faq__mark:where(.faq--tone-inverse .faq__summary:hover *) {
			color: var(--so-color-accent);
		}
	}

	/* The answer in text size on the question's edge, below the focus ring's reach, on the reading measure taken whole
	 * (REVIEW.md D4). */
	.faq__answer {
		max-width: calc(var(--so-container-reading) + var(--faq-hang));
		padding-block: var(--so-space-xs) var(--so-space-lg);
		padding-inline-start: var(--faq-hang);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* On a desktop the rows take the reading width, with room for the hanging marker before it and a space.xl gutter
	 * before the plus's end column; the question and the answer each keep their own measure inside it. */
	/* From tablet width the section opens on the page's axis, as every section front does under the centred masthead,
	 * and the interview stands centred under it as one bounded column, its rows still reading from their start edge. */
	@media (min-width: 768px) {
		.faq__intro {
			display: grid;
			justify-items: center;
			text-align: center;
		}
		.faq__lead {
			text-wrap: balance;
		}
		.faq__list {
			justify-self: center;
			width: 100%;
		}
	}
	@media (min-width: 1024px) {
		.faq__list {
			max-width: calc(var(--so-container-reading) + var(--faq-hang) + var(--so-space-xl));
		}
		.faq__mark {
			padding-inline-start: var(--so-space-xl);
		}
	}
</style>
