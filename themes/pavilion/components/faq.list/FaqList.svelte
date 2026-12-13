<script>
	/**
	 * FAQ, in Pavilion's language: the heading as a rail beside a hairline list of rows, each a question that opens to
	 * its formatted text (questions and answers, a syllabus, a list of what to bring). Stacked on a phone, heading first.
	 * Every question row is at least 44 px tall and carries a plus that becomes a minus when it is open.
	 *
	 * With the question pencil, one large pencil bent into a question mark stands under the heading, its point over the dot
	 * it has just drawn, and the questions are set larger. On a phone it stands beside the heading.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Your first Wednesday',
		headingLevel = 'h2',
		lead = 'We eat together at Millbrook Community Hall every week. Here’s what to expect at the shared table.',
		items,
		structuredData = true,
		openFirst = false,
		oneAtATime = false,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_drawing = 'none',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && has(actionLink));
	// A native disclosure group belongs to this list alone, even on a page with several lists.
	const uid = $props.id();
	const questions = $derived((items ?? []).filter((item) => has(item.question) && has(item.answer)));
	const pencil = $derived(variant_drawing === 'pencil' && has(heading));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || questions.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, pencil && 'faq--pencil', so_o?.root, className]}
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
				{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['faq__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
				{#if pencil}
					<svg class="faq__pencil" viewBox="0 0 320 590" aria-hidden="true">
						<path class="faq__pencil-rubber" d="M26 252H94V268A34 34 0 0 1 26 268Z" />
						<path class="faq__pencil-ferrule" d="M24 212H96V254H24Z" />
						<path class="faq__pencil-groove" d="M24 226H96M24 240H96" />
						<path class="faq__pencil-side" d="M60 214V160A102 102 0 1 1 234 232C198 268 174 300 174 356V400" />
						<path class="faq__pencil-face" d="M60 214V160A102 102 0 1 1 234 232C198 268 174 300 174 356V400" />
						<path class="faq__pencil-wood" d="M138 398Q150 412 162 398Q174 412 186 398Q198 412 210 398L174 494Z" />
						<path class="faq__pencil-lead-point" d="M161 460H187L174 494Z" />
						<path class="faq__pencil-dot" d="M174 522C190 520 199 531 197 544 195 558 183 566 170 564 156 562 149 551 151 539 153 527 163 522 176 522" />
						<path class="faq__pencil-scribble" d="M160 534C172 528 186 532 186 543 186 554 168 558 163 548 159 539 172 536 176 543" />
					</svg>
				{/if}
			</div>
		{/if}
		{#if questions.length}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if questions.includes(item)}
						<details
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
							name={oneAtATime ? `faq-${uid}` : undefined}
							open={openFirst && item === questions[0]}
						>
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
		--faq-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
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

	.faq__inner:where(.faq--layout-stacked *) {
		max-width: var(--so-container-reading);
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
		overflow-wrap: anywhere;
	}
	.faq__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 33em;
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
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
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
		padding-block-end: var(--so-space-md);
	}

	@media (min-width: 768px) {
		.faq__inner:where(.faq--layout-beside *) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.faq--layout-beside .faq__inner > .faq__intro) {
			flex: var(--faq-split) 1 0;
		}
		:where(.faq--layout-beside .faq__inner > .faq__list) {
			flex: calc(12 - var(--faq-split)) 1 0;
		}
		/* A list with no heading beside it keeps the whole width. */
		:where(.faq--layout-beside .faq__inner > .faq__list:first-child) {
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

	:where(.faq__intro) :global(.faq__action) {
		align-self: flex-start;
		margin-block-start: var(--so-space-md);
	}
	:where(.faq--tone-opening .faq__intro) :global(.faq__action) {
		--so-btn-bg: var(--so-color-board-action, var(--so-color-brand));
		--so-btn-fg: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-btn-bg-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
	}
	:where(.faq--tone-opening .faq__intro) :global(.faq__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}

	/* The question pencil: beside the words on a phone, under them from tablet up, with larger questions to match. */
	.faq__intro:where(.faq--pencil *) {
		container-type: inline-size;
		position: relative;
		min-height: 13rem;
		padding-inline-end: min(34vw, 7.5rem);
	}
	.faq__heading:where(.faq--pencil *) {
		font-size: clamp(var(--so-text-h2-size), 15cqi, var(--so-text-h1-size));
		overflow-wrap: anywhere;
	}
	.faq__pencil {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		width: min(31vw, 7rem);
		height: auto;
		fill: none;
		stroke-linejoin: round;
	}
	.faq__question:where(.faq--pencil *) {
		font-size: var(--so-text-h3-size);
		text-wrap: pretty;
	}
	/* The pencil: painted wood in the highlight, its edge a shade deeper, with a rubber at one end and a point at the other. */
	.faq__pencil-side {
		stroke: color-mix(in srgb, var(--so-color-accent) 76%, var(--so-color-error));
		stroke-width: 72;
	}
	.faq__pencil-face {
		stroke: var(--so-color-accent);
		stroke-width: 34;
	}
	.faq__pencil-ferrule {
		fill: color-mix(in srgb, var(--so-color-border) 70%, var(--so-color-muted));
	}
	.faq__pencil-groove {
		stroke: color-mix(in srgb, var(--so-color-border) 35%, var(--so-color-muted));
		stroke-width: 4;
	}
	.faq__pencil-rubber {
		fill: color-mix(in srgb, var(--so-color-error) 62%, white);
	}
	.faq__pencil-wood {
		fill: color-mix(in srgb, var(--so-color-accent) 34%, white);
	}
	.faq__pencil-lead-point {
		fill: currentColor;
	}
	.faq__pencil-dot {
		fill: currentColor;
	}
	.faq__pencil-scribble {
		stroke: currentColor;
		stroke-width: 7;
		stroke-linecap: round;
	}
	@media (min-width: 768px) {
		.faq__intro:where(.faq--pencil.faq--layout-beside *):where(:not(:only-child)) {
			padding-inline-end: 0;
		}
		/* Keep the question beside a short introduction while the first entries are still drafts. */
		.faq__intro:where(.faq--pencil.faq--layout-beside *):where(:only-child) {
			max-width: var(--so-container-reading);
		}
		.faq__heading:where(.faq--pencil.faq--layout-beside *) {
			font-size: clamp(var(--so-text-h2-size), 13cqi, var(--so-text-h1-size));
		}
		.faq__pencil:where(.faq--layout-beside *):where(.faq__intro:not(:only-child) *) {
			position: static;
			width: min(100%, 14rem);
			margin-block-start: var(--so-space-md);
		}
	}
	/* Where the system chooses the colours, the list's own marker stands for the drawn plus. */
	@media (forced-colors: active) {
		.faq__summary {
			display: list-item;
			list-style: disclosure-closed inside;
		}
		.faq__summary:where(.faq__item[open] *) {
			list-style-type: disclosure-open;
		}
		.faq__summary::after {
			content: none;
		}
	}
</style>
