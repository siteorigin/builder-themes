<script>
	/**
	 * Frequently asked questions: a heading rail beside a hairline list from tablet up, stacked below. Each question is
	 * a native disclosure (`details` and `summary`), the whole row the target, with a chevron that turns when it opens;
	 * it opens with the keyboard and reads correctly without any script, and the answer is set at a comfortable
	 * measure. Whether the rows are offered to search engines as questions and answers (`structuredData`) is the
	 * placement's choice, which the Builder reads from it: the markup is the same either way. The Reading layout sets
	 * each line as a large sentence with no rule between them, so the lines alone are the short version of the page and
	 * each opens on the rest. A question or an answer
	 * left empty leaves its entry out, and a list with none is left out of the page; the editor's Edit (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions people ask before they book',
		headingLevel = 'h2',
		lead = '',
		items,
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Whether rich text says anything: a word in a paragraph, list or table, or a picture. */
	const said = (value) =>
		typeof value === 'string'
			? value.trim() !== ''
			: Array.isArray(value)
				? value.some(said)
				: !!value && typeof value === 'object' && (value.type === 'image' || said(value.text) || said(value.spans) || said(value.items) || said(value.rows));
	/** The questions a visitor sees: those with both a question and an answer, so no disclosure opens on nothing. In the
	 * editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || (has(item?.question) && said(item?.answer))));
</script>

<!-- A list with no question to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_o?.root, className]}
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
								<span class="faq__chevron" aria-hidden="true"></span>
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
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.faq {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.faq:where(.faq--tone-opening) {
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.faq__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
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
		color: var(--so-color-brand);
	}
	:where(.faq--tone-inverse) .faq__eyebrow {
		color: var(--so-color-accent);
	}
	.faq__heading {
		max-width: 40rem;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Container's split: how many of twelve columns the heading rail takes beside the questions, from tablet up,
	   each its share of what the gap leaves; stacked below. */
	.faq__inner {
		--faq-split: 4;
	}
	@media (min-width: 768px) {
		.faq__inner {
			flex-direction: row;
			gap: var(--so-space-2xl);
		}
		:where(.faq__inner) > .faq__intro {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		:where(.faq__inner) > .faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
	}

	/* The list: a hairline above the first question and below each, with no boxes. */
	.faq__list {
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		interpolate-size: allow-keywords;
	}
	/* The whole row is the target, at least 44px tall; the browser's own marker gives way to a chevron at the end. */
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 2.75rem;
		padding-block: var(--so-space-md);
		list-style: none;
		cursor: pointer;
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
		font-size: calc(var(--so-text-h3-size) * 0.85);
	}
	/* The chevron is drawn with two borders, so no icon font or the theme's own icon rules can change it. */
	.faq__chevron {
		flex: none;
		inline-size: 0.6em;
		block-size: 0.6em;
		margin-inline-end: var(--so-space-xs);
		border-block-end: 2px solid var(--so-color-brand);
		border-inline-end: 2px solid var(--so-color-brand);
		transform: translateY(-0.15em) rotate(45deg);
	}
	:where(.faq--tone-inverse) .faq__chevron {
		border-color: var(--so-color-accent);
	}
	:where(.faq__item[open]) .faq__chevron {
		transform: translateY(0.15em) rotate(-135deg);
	}
	.faq__summary:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question {
			color: var(--so-color-brand);
		}
		:where(.faq--tone-inverse .faq__summary:hover) .faq__question {
			color: var(--so-color-accent);
		}
	}

	/* The answer: set at about sixty characters, in the muted tone, with room below it. */
	.faq__answer {
		max-width: 60ch;
		padding-block-end: var(--so-space-md);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* On the opening ground the quiet words take its own quiet ink, the chevron the text's. */
	:is(.faq__lead, .faq__answer):where(.faq--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.faq__eyebrow:where(.faq--tone-opening *) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	.faq__chevron:where(.faq--tone-opening *) {
		border-color: currentColor;
	}
	@media (hover: hover) {
		.faq__question:where(.faq--tone-opening .faq__summary:hover .faq__question) {
			color: inherit;
			text-decoration: underline 1px;
			text-underline-offset: 0.15em;
		}
	}

	/* Reading: the lines are the page's largest words, one under the other as a paragraph is, and open in place. */
	.faq__heading:where(h1.faq__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.faq__heading:where(.faq--layout-reading *) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.faq__list:where(.faq--layout-reading *) {
		border-block-start: 0;
	}
	.faq__item:where(.faq--layout-reading *) {
		border-block-end: 0;
	}
	.faq__summary:where(.faq--layout-reading *) {
		align-items: baseline;
		padding-block: var(--so-space-xs);
	}
	.faq__question:where(.faq--layout-reading *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: pretty;
	}
	.faq__chevron:where(.faq--layout-reading *) {
		inline-size: 0.7em;
		block-size: 0.7em;
	}
	.faq__answer:where(.faq--layout-reading *) {
		max-width: 36em;
		padding-block: var(--so-space-xs) var(--so-space-lg);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* Where the browser can animate the answer's height it does, and only for visitors who accept motion. */
	@media (prefers-reduced-motion: no-preference) {
		.faq__chevron {
			transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
		}
		@supports selector(::details-content) {
			.faq__item::details-content {
				overflow: clip;
				transition: block-size 200ms cubic-bezier(0.2, 0, 0, 1), content-visibility 200ms allow-discrete;
			}
			:where(.faq__item:not([open]))::details-content {
				block-size: 0;
			}
		}
	}
</style>
