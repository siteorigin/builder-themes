<script>
	/**
	 * FAQ: the heading in a rail at the start, hung from a rule, beside a wide ruled list of questions; each row opens
	 * to its formatted text (questions and answers, a syllabus, an itinerary), and a plus that turns to a minus marks it
	 * at the end of the row.
	 *
	 * Pairs and Beside show every answer at once, for a page with few questions and short answers.
	 *
	 * In Rows each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'Before your stay',
		headingLevel = 'h2',
		lead = 'When to arrive, what to bring and how to ask about a room.',
		actionLabel = '',
		actionLink = null,
		items,
		stickyIntro = true,
		openFirst = false,
		singleOpen = false,
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'rows',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const hasItems = $derived(items?.some((item) => has(item.question) || has(item.answer)));
	const first = $derived(openFirst && items?.find((item) => has(item.question) && has(item.answer)));
	/** Pairs and Beside show every answer, so nothing is opened or closed and each question heads its own answer. */
	const open = $derived(variant_layout !== 'rows');
	/** One level below the section's heading (Heading 6 at most), or its own level when none is shown, never above Heading 2. */
	const questionHeading = $derived(`h${Math.min(Math.max(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 2), 6)}`);
</script>

{#if hasIntro || hasItems || so_editing}
	<section
		class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, open && 'faq--open', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['faq__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['faq__intro', stickyIntro && hasItems && variant_layout !== 'beside' && 'faq__intro--sticky', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if action}
						<SoLink link={actionLink} appearance="text" class={['faq__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if hasItems}
				<div class={['faq__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if has(item.question) || has(item.answer)}
							{#if open || !has(item.question) || !has(item.answer)}
								<div class={['faq__item', !open && 'faq__item--plain', so_o?.item, so_oi?.[item.id]?.item]}>
									{#if has(item.question)}
										<svelte:element this={questionHeading} data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</svelte:element>
									{/if}
									{#if has(item.answer)}
										<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
											<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
										</div>
									{/if}
								</div>
							{:else}
								<details name={singleOpen ? 'faq-' + uid : undefined} open={first?.id === item.id} class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
									<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
										<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
										<span class="faq__mark" aria-hidden="true"></span>
									</summary>
									<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
										<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
									</div>
								</details>
							{/if}
						{/if}
					{/each}
				</div>
			{:else if !hasIntro}
				<!-- In Edit only: a section with nothing in it yet keeps a place to click, so questions can be added. -->
				<p class="faq__empty">Add a heading or questions to show this section.</p>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* In Edit only, a section with nothing in it yet: a quiet place to click. */
	.faq__empty {
		margin: 0;
		flex: 1 1 auto;
		padding: var(--so-space-xl);
		border: 1px dashed var(--faq-rule);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	:where(.faq--tone-inverse) .faq__empty {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}
	.faq {
		--faq-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--faq-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.faq:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--faq-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
	}

	/*
	 * The Container's split: how many of twelve columns the heading rail takes beside the questions, from desktop up;
	 * each side its share of what the gap leaves. Stacked below.
	 */
	.faq__inner {
		--faq-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail hangs from a rule of its own, level with the one over the list. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-text);
	}
	:where(.faq--tone-inverse) .faq__intro {
		border-block-start-color: var(--so-color-on-inverse);
	}
	:where(.faq__intro) :global(.faq__action) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-block-size: 44px;
		min-inline-size: min(100%, 44px);
		margin-block-start: var(--so-space-xs);
		text-decoration: underline;
		text-underline-offset: 0.2em;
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
		max-width: 26em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Rows under one strong rule, each ruled off below: rows, not boxes. */
	.faq__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--so-color-text);
	}
	:where(.faq--tone-inverse) .faq__list {
		border-block-start-color: var(--so-color-on-inverse);
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-rule);
	}
	/* A question without an answer, or a standalone note, has no disclosure control. */
	.faq__item:where(.faq__item--plain) {
		padding-block: var(--so-space-md);
	}
	.faq__summary {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-lg);
		min-height: 44px;
		padding-block: var(--so-space-md);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	/* Questions are read in the body face, a step up and a weight heavier, so they stay distinct from the display titles. */
	.faq__question {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* A plus drawn from two bars, one line of the question tall so it stays level with the first line; open, the upright
	   bar turns flat and the plus is a minus. */
	.faq__mark {
		position: relative;
		flex: none;
		width: 1rem;
		height: 1lh;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__mark {
		color: var(--so-color-on-inverse);
	}
	.faq__mark::before,
	.faq__mark::after {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline: 0;
		height: 1.5px;
		margin-block-start: -0.75px;
		background: currentColor;
	}
	.faq__mark::after {
		rotate: 90deg;
	}
	:where(.faq__item[open]) .faq__mark::after {
		rotate: 0deg;
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__mark::after {
			transition: rotate 200ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__mark {
			color: var(--so-color-text);
		}
		:where(.faq--tone-inverse .faq__summary:hover) .faq__mark {
			color: var(--so-color-accent);
		}
	}

	/* An open row's answer follows the question without a second gap, and keeps to a reading measure. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: var(--so-space-md);
	}
	.faq__answer {
		max-width: 60ch;
		padding-block-end: var(--so-space-lg);
		padding-inline-end: var(--so-space-lg);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}

	/* A phone keeps the questions close: a shorter gap under the heading and a tighter row, still a fingertip tall. */
	@media (min-width: 768px) {
		.faq__inner {
			gap: var(--so-space-2xl);
		}
		.faq__summary {
			padding-block: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		.faq__inner {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-3xl);
		}
		.faq__intro:where(.faq__intro--sticky) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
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

	/*
	 * Every answer showing. Pairs keeps the heading's rail and sets each question over its answer, two to a row; Beside runs
	 * the whole width, the question large at the start and its answer level with it.
	 */
	.faq__inner:where(.faq--layout-beside *) {
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xl);
	}
	.faq__intro:where(.faq--layout-beside *) {
		position: static;
		flex: none;
	}
	.faq__intro:where(.faq--open *) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.faq__list:where(.faq--layout-beside *) {
		flex: none;
	}
	.faq__list:where(.faq--open *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		border: 0;
	}
	.faq__item:where(.faq--open *) {
		border: 0;
		min-inline-size: 0;
	}
	.faq__question:where(.faq--open *) {
		display: block;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.faq__answer:where(.faq--open *, .faq__item--plain *) {
		max-inline-size: 34em;
		padding: 0;
		padding-block-start: var(--so-space-xs);
	}
	.faq__answer:where(:only-child) {
		padding-block-start: 0;
	}
	@media print {
		.faq__mark {
			display: none;
		}
		.faq__intro:where(.faq__intro--sticky) {
			position: static;
		}
	}
	.faq__question:where(.faq--layout-beside *) {
		font-size: calc(var(--so-text-h2-size) * 0.85);
		line-height: var(--so-text-h2-line-height);
	}
	@media (min-width: 768px) {
		.faq__list:where(.faq--layout-pairs *):where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - var(--so-space-xl)) / 2)), 1fr));
		}
		.faq__item:where(.faq--layout-beside *):where(:has(> :nth-child(2))) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-xl);
			align-items: first baseline;
		}
		.faq__answer:where(.faq--layout-beside *) {
			padding-block-start: 0;
		}
	}
</style>
