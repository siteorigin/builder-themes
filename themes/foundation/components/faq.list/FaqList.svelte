<script>
	/**
	 * FAQ: rows that open to their formatted text (questions and answers, a syllabus, an itinerary), under a heading
	 * that sits beside them from desktop up. Each row is a native disclosure, so it opens with the keyboard and reads
	 * correctly without any script.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'What clients ask before we start',
		headingLevel = 'h2',
		lead = 'If yours is not here, email the studio and we will reply within two working days.',
		items,
		startOpen = 'none',
		oneAtATime = false,
		marker = 'plus',
		density = 'default',
		structuredData = true,
		variant_layout = 'default',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The browser groups disclosures by name across the entire page.
	const uid = $props.id();
	const group = $derived(oneAtATime && startOpen !== 'all' ? `faq-${uid}` : undefined);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, `faq--density-${density}`, `faq--marker-${marker}`, so_editing && 'faq--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
				{#each items as item, i (item.id)}
					{#if so_editing || (has(item.question) && has(item.answer))}
						<details
							name={group}
							open={startOpen === 'all' || (startOpen === 'first' && i === 0)}
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
						>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								<span class="faq__mark" aria-hidden="true"></span>
							</summary>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]} data-measure-role="section-copy">
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						</details>
					{/if}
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
		overflow-wrap: anywhere;
		align-content: center;
	}
	.faq:where(:not(.faq--editing):not(:has(.faq__intro, .faq__item))) {
		display: none;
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
		container: questions / inline-size;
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
		max-width: var(--so-container-reading);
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
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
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

	/* Only the introduction is centred. Questions and formatted answers
	   keep the same reading edge, including in right-to-left languages. */
	:where(.faq--layout-reading) .faq__inner {
		max-width: var(--so-container-reading);
	}
	:where(.faq--layout-centered) .faq__intro {
		align-items: center;
		text-align: center;
		margin-inline: auto;
	}
	:where(.faq--layout-centered) .faq__list {
		width: min(100%, 52rem);
		margin-inline: auto;
	}

	.faq__list:where(:empty) {
		display: none;
	}
	.faq__list {
		--row-space: var(--so-space-lg);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.faq--density-compact) .faq__list {
		--row-space: var(--so-space-md);
	}
	:where(.faq--density-roomy) .faq__list {
		--row-space: var(--so-space-xl);
	}
	.faq__item {
		min-width: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: clamp(var(--so-space-xs), 4cqi, var(--so-space-lg));
		min-height: 44px;
		padding-block: var(--row-space);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		min-width: 0;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.faq__mark {
		display: grid;
		place-items: center;
		flex: none;
		width: 0.82em;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	/* Draw the two strokes here. A host theme can give every icon in
	   an open summary a turn of its own. */
	.faq__mark::before,
	.faq__mark::after {
		content: '';
		grid-area: 1 / 1;
		width: 0.64em;
		border-block-start: 2px solid;
	}
	.faq__mark::after {
		rotate: 90deg;
	}
	:where(.faq__item[open]) .faq__mark::after {
		rotate: 0deg;
	}
	:where(.faq--marker-chevron) .faq__mark::before {
		width: 0.46em;
		height: 0.46em;
		/* The corner points down in both reading directions. */
		direction: ltr;
		border-block-start: 0;
		border-block-end: 2px solid;
		border-inline-end: 2px solid;
		transform: translateY(-25%) rotate(45deg);
	}
	:where(.faq--marker-chevron .faq__item[open]) .faq__mark::before {
		transform: translateY(25%) rotate(225deg);
	}
	:where(.faq--marker-chevron) .faq__mark::after {
		content: none;
	}
	/* The mark is the question's own color, and under the pointer both take the link color (REVIEW.md D12). */
	@media (hover: hover) {
		:where(.faq__summary:hover) :is(.faq__question, .faq__mark) {
			color: var(--so-color-brand);
		}
		:where(.faq--tone-inverse .faq__summary:hover) :is(.faq__question, .faq__mark) {
			color: var(--so-color-accent);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__mark::before,
		.faq__mark::after {
			transition: transform 150ms cubic-bezier(0.2, 0, 0, 1), rotate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Leave the answer below the summary’s outer focus ring. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	.faq__answer {
		margin-block: max(6px, var(--so-space-xs)) var(--row-space);
		max-width: 36em;
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: var(--so-color-on-inverse);
	}

	/* The question is the headline. A short line on a phone can still
	   hold a few words and the control beside them. */
	:where(.faq--layout-headlines) .faq__question {
		max-width: 20em;
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), max(var(--so-text-h2-size), 6.6cqi));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	:where(.faq--layout-headlines) .faq__mark {
		font-size: clamp(var(--so-text-h3-size), 3cqi, var(--so-text-h2-size));
	}
	@container questions (width < 32rem) {
		:where(.faq--layout-headlines) .faq__question {
			line-height: 1.2;
		}
	}

	/* A shared grid row keeps the reading and tab orders the same.
	   No column rebalancing when an answer opens. */
	@container questions (min-width: 50rem) {
		:where(.faq--layout-columns) .faq__list:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
	}
	@media screen and (min-width: 1024px) {
		:where(.faq--layout-default) .faq__inner {
			flex-direction: row;
			align-items: start;
			flex-wrap: wrap;
			/* The table's gap, so a split table and the questions under it start on one edge. */
			column-gap: var(--so-space-2xl);
		}
		:where(.faq--layout-default) .faq__intro:where(:not(:only-child)) {
			flex: var(--faq-split) 1 0;
			min-width: 0;
			max-width: none;
		}
		:where(.faq--layout-default) .faq__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.faq--layout-default) .faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
		@container questions (width < 56rem) {
			:where(.faq--layout-default) .faq__intro:where(:not(:only-child)),
			:where(.faq--layout-default) .faq__list {
				flex-basis: 100%;
			}
		}
	}
	@media print {
		.faq__list {
			display: block;
		}
		.faq__item {
			break-inside: avoid;
		}
		.faq__item::details-content {
			content-visibility: visible;
			display: block;
		}
		.faq__mark {
			display: none;
		}
	}
</style>
