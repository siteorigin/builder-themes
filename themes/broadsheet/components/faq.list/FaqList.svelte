<script>
	/**
	 * Broadsheet's FAQ: after the heading and italic standfirst (on the page's axis from tablet width, on the start edge
	 * on a phone; one opening line, so no kicker over the heading by default, REVIEW.md D11), each question stands in the
	 * headline face's semibold in a centred column, with no mark before it. The answer opens beneath in text size, on
	 * the question's edge, on the reading measure taken whole, as the standfirst is (D4); the heading is no wider than
	 * 1.2 times it (D5). The rows are parted by hairlines, as every list that opens is (REVIEW.md D34, D50).
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. A small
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
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A printed notice: every question runs into its answer, all of them open, with nothing to press. */
	const notice = $derived(variant_layout === 'notice');
	/** A question in a notice sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<div class={['faq__column', so_o?.questionsColumn]}>
				<div class={['faq__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if has(item.question) && notice}
							<div class={['faq__entry', so_o?.item, so_oi?.[item.id]?.item]}>
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</svelte:element>
								<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</div>
							</div>
						{:else if has(item.question)}
							<details class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
								<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
									<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
									<span class="faq__mark" aria-hidden="true"><SoIcon name="plus" class="faq__toggle-icon" /></span>
								</summary>
								<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</div>
							</details>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* A taller section than its content (the Section part's minimum height) holds the content on its middle. */
	.faq {
		align-content: center;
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
		--faq-split: 5;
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
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.faq__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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

	.faq__intro,
	.faq__column {
		min-width: 0;
	}
	/* One column on the reading measure, each question and its answer over a hairline (REVIEW.md D50). */
	.faq__list {
		display: flex;
		flex-direction: column;
		--faq-notice-scale: 100;
		/* The plus stands in one end column close to the questions, at the end of a row that is clickable across. */
		max-width: var(--so-container-reading);
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}

	/* The question, then the plus, level with its first line. */
	.faq__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		align-content: center;
		column-gap: 0;
		/* A question on one line is still a full touch target. */
		min-block-size: 44px;
		padding-block: var(--so-space-sm);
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
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* On a desktop the rows take the reading width, with a space.xl gutter
	 * before the plus's end column; the question and the answer each keep their own measure inside it. */
	/* From tablet width the section opens on the page's axis, as every section front does under the centred masthead,
	 * and the interview stands centred under it as one bounded column, its rows still reading from their start edge. */
	@media (min-width: 768px) {
		/* The opening stands `space.2xl` over the questions, as it does over the plans and the tables on a pricing page
		 * (REVIEW.md D45, D50). */
		.faq__inner {
			row-gap: var(--so-space-2xl);
		}
		.faq__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.faq__lead {
			text-wrap: balance;
		}
		.faq__list {
			margin-inline: auto;
		}
	}
	@media (min-width: 1024px) {
		.faq__list {
			max-width: calc(var(--so-container-reading) + var(--so-space-xl));
		}
		.faq__mark {
			padding-inline-start: var(--so-space-xl);
		}
		/* Heading beside the questions: the heading holds the start column while the questions run down the wider one
		 * across the gutter, parted by the column rule, so a page of questions opens on its questions. */
		.faq__inner:where(.faq--layout-beside *:has(> .faq__intro):has(> .faq__column)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--faq-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.faq__intro:where(.faq--layout-beside *) {
			align-items: start;
			text-align: start;
		}
		.faq__lead:where(.faq--layout-beside *) {
			text-wrap: pretty;
		}
		.faq__list:where(.faq--layout-beside .faq__intro + * > *) {
			max-width: none;
			margin-inline: 0;
		}
		.faq__column:where(.faq--layout-beside .faq__intro + *) {
			position: relative;
		}
		.faq__column:where(.faq--layout-beside .faq__intro + *)::after {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
	}

	/* Printed notice: the terms as a paper prints them, in two columns of large type on a desktop, each question in bold
	 * running straight into its answer. An answer of several paragraphs runs on from its first. */
	.faq__intro:where(.faq--layout-notice *) {
		align-items: start;
		text-align: start;
	}
	.faq__list:where(.faq--layout-notice *) {
		--faq-notice-size: calc(var(--so-text-h3-size) * var(--faq-notice-scale) / 100);
		display: block;
		max-width: none;
		margin-inline: 0;
		columns: 22em 2;
		column-gap: var(--so-space-2xl);
		font-size: var(--faq-notice-size);
	}
	.faq__entry {
		break-inside: avoid;
		padding-block-end: 1em;
		line-height: 1.45;
		text-wrap: pretty;
	}
	.faq__question:where(.faq__entry > *),
	.faq__answer:where(.faq__entry > *) {
		display: inline;
		padding: 0;
		font-size: inherit;
		line-height: inherit;
	}
	:where(.faq__entry .faq__answer) :global(.so-rich),
	:where(.faq__entry .faq__answer) :global(:where(.so-rich) > p:where(:first-child)) {
		display: inline;
	}
</style>
