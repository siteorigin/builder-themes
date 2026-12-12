<script>
	/**
	 * Questions in a rail. The heading and a line of copy sit at the start; beside them the questions hang from one ink
	 * hairline (the masthead rule is kept for a page's key heads: its title, its menu, its visiting facts), each a native disclosure on a dotted hairline with the question set in the display face and a plus that turns
	 * to a cross when it opens. Rows grow only by their own answer.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Good to know',
		heading = 'Before you visit',
		headingLevel = 'h2',
		lead = 'The questions we hear most. If yours is not here, call us and we will help.',
		items,
		structuredData = true,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A visitor sees only the questions that have both a question and an answer; the editor keeps every row to fill in. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || (has(item?.question) && has(item?.answer))));
</script>

<!-- With no question left a visitor sees no section at all; the editor keeps it, so it can be filled in. -->
{#if shown.length || so_editing}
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
		{#if shown.length}
			<div class={['faq__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<details class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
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
	.faq {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.faq) {
		--faq-rule: color-mix(in srgb, currentColor 38%, transparent);
		--faq-quiet: var(--so-color-muted);
		--faq-label: var(--so-color-brand);
		--faq-mark: var(--so-color-brand);
	}
	:where(.faq--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.faq--tone-inverse) {
		--faq-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--faq-label: var(--so-color-accent);
		--faq-mark: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.faq__inner {
		display: grid;
		gap: var(--so-space-2xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.faq__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.faq__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--faq-label);
	}
	.faq__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.faq__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 26em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--faq-quiet);
		text-wrap: balance;
	}

	/* The questions: hung from one ink hairline, each row on a dotted hairline. */
	.faq__list {
		border-block-start: 1px solid currentColor;
	}
	.faq__item {
		border-block-end: 1px dotted var(--faq-rule);
	}
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-block-size: 44px;
		padding-block: var(--so-space-md);
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
	}
	/* The plus: two strokes in the brand colour; an open row keeps the bar alone, a minus. The mark changes shape in
	   place, with no turn: Cruet's motion is colour and fade only. */
	.faq__summary::after {
		content: '';
		flex: none;
		inline-size: 1.25rem;
		block-size: 1.25rem;
		background:
			linear-gradient(var(--faq-mark), var(--faq-mark)) center / 100% 2px no-repeat,
			linear-gradient(var(--faq-mark), var(--faq-mark)) center / 2px 100% no-repeat;
	}
	.faq__summary:where(.faq__item[open] > *)::after {
		background: linear-gradient(var(--faq-mark), var(--faq-mark)) center / 100% 2px no-repeat;
	}
	/* In forced colours the strokes are drawn as text in the system's text colour, so the cue never drops out. */
	@media (forced-colors: active) {
		.faq__summary::after {
			content: '+' / '';
			background: none;
			color: CanvasText;
			font-size: 1.25em;
			line-height: 1;
			text-align: center;
		}
		.faq__summary:where(.faq__item[open] > *)::after {
			content: '\2212' / '';
		}
	}
	@media (hover: hover) {
		.faq__question:where(.faq__summary:hover *) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-decoration-color: var(--faq-rule);
			text-underline-offset: 0.25em;
		}
	}
	.faq__answer {
		padding-block-end: var(--so-space-lg);
		padding-inline-end: calc(1.25rem + var(--so-space-md));
		max-inline-size: 36em;
		color: var(--faq-quiet);
	}

	/*
	 * The Container's split: how many of twelve columns the heading takes beside the questions. Side by side from
	 * tablet up, the heading exactly that many columns of the site grid (and the gutters between them), so the
	 * questions start on the same line as a form's or a contact list's beside it; stacked below.
	 */
	.faq__inner {
		--faq-split: 4;
	}
	@media (min-width: 768px) {
		.faq__inner {
			--faq-columns: max(2, var(--so-grid-columns));
			--faq-span: round(max(1, min(var(--faq-columns) - 1, var(--faq-columns) * var(--faq-split) / 12)), 1);
			grid-template-columns: repeat(var(--faq-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.faq__inner > .faq__intro) {
			grid-column: 1 / span var(--faq-span);
			min-width: 0;
		}
		:where(.faq__inner > .faq__list) {
			grid-column: calc(var(--faq-span) + 1) / -1;
			min-width: 0;
		}
		.faq__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
