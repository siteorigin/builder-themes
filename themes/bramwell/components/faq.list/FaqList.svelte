<script>
	/**
	 * FAQ: the ruled rail. The heading group sits in the start rail and the questions hang from one ink rule in the wide
	 * column, each a hairline row that opens to its answer.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'Before you get in touch',
		headingLevel = 'h2',
		lead = 'Straight answers about how we work, what we need from you and how engagements are priced.',
		items = [],
		structuredData = true,
		oneAtATime = false,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_opening = 'closed',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Give each list its own disclosure group, so opening an answer never closes one in another section.
	const uid = $props.id();
	const group = $derived(oneAtATime && variant_opening !== 'all' ? uid : undefined);
	const questions = $derived(items.filter((item) => so_editing || (has(item.question) && has(item.answer))));
	const first = $derived(questions[0]?.id);
</script>

<!-- With nothing to list the section leaves the published page, heading and all; the editor keeps it to fill in. -->
{#if has(questions) || so_editing}
<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		{#if has(questions)}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if questions.includes(item)}
						<details
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
							name={group}
							open={variant_opening === 'all' || (variant_opening === 'first' && item.id === first)}
						>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								<span class="faq__toggle-icon" aria-hidden="true"></span>
							</summary>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						</details>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.faq--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.faq {
		--faq-quiet: var(--so-color-muted);
		--faq-hairline: color-mix(in srgb, currentColor 16%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-inverse) {
		--faq-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The Container's split: how many of twelve columns the heading rail takes beside the questions, from desktop up.
	   Stacked below that, each its own row. */
	.faq__inner {
		--faq-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On a phone the list starts a step closer to its heading, as the numbered steps do; the full step from a tablet. */
	@media (min-width: 768px) {
		.faq__inner {
			row-gap: var(--so-space-2xl);
		}
	}
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.faq__eyebrow {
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
	:where(.faq--tone-inverse) .faq__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.faq__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--faq-quiet);
	}

	/* The list hangs from one ink rule; each row below it is a hairline. Questions are not a sequence, so they carry no
	   numbers: the plus says each one opens. */
	.faq__list {
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-hairline);
	}
	.faq__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		min-height: 44px;
		padding-block: var(--so-space-md);
		cursor: pointer;
	}
	.faq__question {
		text-wrap: balance;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A plus drawn from two bars; opened, the upright bar lies down and it reads as a minus. */
	.faq__toggle-icon {
		position: relative;
		/* Level with the question's first line, however many it runs to. */
		align-self: start;
		width: 0.875rem;
		height: 0.875rem;
		margin-block-start: calc((1lh - 0.875rem) / 2);
		margin-inline-start: var(--so-space-md);
	}
	.faq__toggle-icon::before,
	.faq__toggle-icon::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		top: 50%;
		height: 2px;
		margin-top: -1px;
		background: currentColor;
	}
	.faq__toggle-icon::after {
		transform: rotate(90deg);
	}
	:where(.faq__item[open]) .faq__toggle-icon::after {
		transform: rotate(0deg);
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__toggle-icon::after {
			transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	.faq__answer {
		max-width: 34em;
		padding-block-end: var(--so-space-lg);
		padding-inline-start: 0;
		padding-inline-end: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
		:where(.faq__summary:hover) .faq__toggle-icon {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	.faq__summary:where(:focus-visible) {
		outline-offset: 3px;
	}
	@media (forced-colors: active) {
		.faq__toggle-icon::before,
		.faq__toggle-icon::after {
			background: ButtonText;
		}
	}

	/* The register: the questions as large as a service's name on the theme's strong field, with room for a page that is
	   nothing but its questions. */
	.faq:where(.faq--layout-register) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		--faq-quiet: var(--so-color-on-field, var(--so-color-on-inverse));
		--faq-hairline: currentColor;
		background-color: var(--so-color-field, var(--so-color-inverse));
		color: var(--so-color-on-field, var(--so-color-on-inverse));
	}
	:where(.faq--layout-register) .faq__eyebrow {
		color: inherit;
	}
	.faq__heading:where(.faq--layout-register .faq__heading) {
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		text-wrap: balance;
	}
	.faq__question:where(.faq--layout-register .faq__question) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.faq__summary:where(.faq--layout-register .faq__summary) {
		padding-block: var(--so-space-lg);
	}
	@media (hover: hover) {
		:where(.faq--layout-register .faq__summary:hover) .faq__question {
			text-decoration-thickness: 2px;
		}
	}

	/* From desktop the heading is a rail on the site's grid, so the questions hang from the same line as every other
	   ruled list: the rail takes its share of twelve columns (four by default), rounded to whole columns. */
	@media (min-width: 1024px) {
		.faq__inner {
			--faq-columns: max(2, var(--so-grid-columns));
			--faq-span: round(max(1, min(var(--faq-columns) - 1, var(--faq-columns) * var(--faq-split) / 12)), 1);
			--faq-line: calc(var(--faq-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--faq-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.faq__intro {
			grid-column: 1 / var(--faq-line);
		}
		.faq__list {
			grid-column: var(--faq-line) / -1;
		}
		.faq__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
