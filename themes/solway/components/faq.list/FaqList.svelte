<script>
	/**
	 * A whole row opens on its answer, including without scripting. Each set of exclusive
	 * disclosures has its own name so two lists on a page never close one another.
	 * The Builder reads structuredData independently of how the questions are arranged.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions people ask before they book',
		headingLevel = 'h2',
		lead = '',
		items,
		structuredData = true,
		startingState = 'closed',
		oneAtATime = false,
		actionLabel = '',
		actionLink = null,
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

	const uid = $props.id();
	const group = $derived(oneAtATime && startingState !== 'all' ? uid : undefined);
	const contact = $derived(has(actionLink) && has(actionLabel));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || contact);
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

{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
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
				{#if contact}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['faq__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if shown.length}
			<div class={['faq__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<details
							name={group}
							open={startingState === 'all' || (startingState === 'first' && shown[0] === item)}
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
						>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								<span class="faq__chevron" aria-hidden="true"></span>
							</summary>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								{#if has(item.link) && has(item.linkLabel)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text"
										class={['faq__link', so_o?.answerLink, so_oi?.[item.id]?.answerLink]}>{item.linkLabel}</SoLink>
								{/if}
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
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.faq__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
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
		max-width: var(--so-container-reading);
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
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	:where(.faq__answer) :global(.faq__link) {
		margin-block-start: var(--so-space-xs);
		max-width: 100%;
		min-height: max(44px, 2.75rem);
		overflow-wrap: anywhere;
	}
	:global(.faq__action) {
		min-height: max(44px, 2.75rem);
		align-self: start;
		max-width: 100%;
	}
	.faq__inner {
		--faq-split: 4;
		min-width: 0;
	}
	.faq__intro, .faq__list {
		min-width: 0;
	}
	:where(.faq--layout-column) .faq__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 768px) {
		:where(.faq--layout-default, .faq--layout-reading) .faq__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.faq--layout-default, .faq--layout-reading) .faq__intro {
			flex: 1 0 max(min(100%, 15rem), (100% - var(--so-grid-gutter)) * var(--faq-split) / 12);
		}
		:where(.faq--layout-default, .faq--layout-reading) .faq__list {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--faq-split)) / 12);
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
		min-height: max(44px, 2.75rem);
		padding-block: var(--so-space-md);
		list-style: none;
		cursor: pointer;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		font-family: var(--so-text-h3-family);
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
		--chevron-angle: 45deg;
		transform: translateY(-0.15em) rotate(var(--chevron-angle));
	}
	.faq__chevron:where(:dir(rtl)) {
		--chevron-angle: -45deg;
	}
	:where(.faq--tone-inverse) .faq__chevron {
		border-color: var(--so-color-accent);
	}
	:where(.faq__item[open]) .faq__chevron {
		transform: translateY(0.15em) rotate(calc(var(--chevron-angle) - 180deg));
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
		max-width: 27em;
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
		max-width: 27em;
		padding-block: var(--so-space-xs) var(--so-space-lg);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* Where the browser can animate the answer's height it does, and only for visitors who accept motion. */
	@media screen and (prefers-reduced-motion: no-preference) {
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
	@media print {
		.faq__chevron {
			display: none;
		}
		.faq__inner {
			display: block;
		}
		.faq__intro {
			margin-block-end: var(--so-space-lg);
		}
	}
</style>
