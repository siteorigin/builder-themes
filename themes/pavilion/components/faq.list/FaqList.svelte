<script>
	/**
	 * FAQ, in Pavilion's language: the heading as a rail beside a hairline list of rows, each a question that opens to
	 * its formatted text (questions and answers, a syllabus, a list of what to bring). Stacked on a phone, heading first.
	 * Every question row is at least 44 px tall and carries a plus that becomes a minus when it is open.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items,
		structuredData = true,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || has(items) || !!so_editing);
</script>

{#if shown}
<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="faq__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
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
{/if}

<style>
	.faq {
		--faq-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		--faq-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * The Container's split: how many of twelve columns the heading rail takes beside the questions, from tablets up;
	 * each its share of what the gap leaves.
	 */
	.faq__inner {
		--faq-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: break-word;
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
	:where(.faq--tone-inverse) .faq__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* The list: hairlines above and between the rows, no boxes. */
	.faq__list {
		min-width: 0;
		border-block-start: 1px solid var(--faq-rule);
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-rule);
	}
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 3.5rem;
		padding-block: var(--so-space-md);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__summary:where(:focus-visible) {
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.faq__question {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: break-word;
	}
	/* The mark: a plus drawn from two bars, which loses its upright bar when the row is open. */
	.faq__summary::after {
		content: '';
		flex: none;
		width: 14px;
		height: 14px;
		color: var(--so-color-brand);
		background:
			linear-gradient(currentColor, currentColor) center / 100% 2px no-repeat,
			linear-gradient(currentColor, currentColor) center / 2px 100% no-repeat;
	}
	:where(.faq--tone-inverse) .faq__summary::after {
		color: var(--so-color-accent);
	}
	:where(.faq__item[open]) .faq__summary::after {
		background-size: 100% 2px, 0 0;
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 4px;
		}
	}

	.faq__answer {
		max-width: 62ch;
		padding-block-end: var(--so-space-lg);
	}

	@media (min-width: 768px) {
		.faq__inner {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.faq__inner > .faq__intro) {
			flex: var(--faq-split) 1 0;
		}
		:where(.faq__inner > .faq__list) {
			flex: calc(12 - var(--faq-split)) 1 0;
		}
		/* A list with no heading beside it keeps the whole width. */
		:where(.faq__inner > .faq__list:first-child) {
			flex: 1 1 0;
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.faq:where(.faq--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.faq__intro:where(.faq--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.faq__eyebrow:where(.faq--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.faq__heading:where(.faq--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.faq__lead:where(.faq--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	@media (min-width: 768px) {
		.faq:where(.faq--tone-opening) {
			padding-block-start: var(--so-space-2xl);
		}
	}
	.faq:where(.faq--tone-opening) {
		--faq-rule: color-mix(in srgb, currentColor 30%, transparent);
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.faq__summary:where(.faq--tone-opening *)::after {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
</style>
