<script>
	/**
	 * FAQ, Octavo: a ruled list of questions.
	 * The one strong move: each question is a hairline-ruled row with its question in the sans heading style and one
	 * plus at the end that turns to a cross when it opens, the answer below in serif at the reading width. The heading
	 * hangs in a start rail beside the list from desktop up.
	 *
	 * With the answers shown there is nothing to open: the questions are headlines over their answers, or the answers are
	 * the headlines and the questions the small line above each.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Good to know',
		heading = 'Questions readers ask',
		headingLevel = 'h2',
		lead = 'Short answers about how the quarterly works. If yours is missing, write to the editor.',
		items,
		image = { assetId: null, alt: '' },
		openFirst = false,
		oneAtATime = false,
		showNumbers = false,
		overlapImage = false,
		structuredData = true,
		so_eager = false,
		variant_tone = 'default',
		variant_layout = 'rows',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const include = (item) => has(item?.question) && (has(item?.answer) || so_editing);
	const questions = $derived(Array.isArray(items) ? items.filter(include) : []);
	// A question sits one level below the introduction, or at its level if the heading was cleared.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);

	// Both layouts that keep every answer in view, with nothing to open.
	const shown = $derived(variant_layout === 'open' || variant_layout === 'answers');
	// Only questions with their answers shown leave room for an illustration.
	const pictured = $derived(shown && has(image));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// A short opening sentence is the headline in Answers large. Prose keeps a reading measure.
	function shortOpening(answer) {
		const first = answer?.[0];
		return first?.type === 'p' && first.spans?.map((span) => span.text).join('').trim().length <= (answer.length === 1 ? 80 : 48);
	}
</script>

{#if hasIntro || questions.length || pictured || so_editing}
	<section
		class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${shown ? 'open' : variant_layout}`, variant_layout === 'answers' && 'faq--answers', pictured && 'faq--pictured',
			pictured && overlapImage && 'faq--overlap', so_o?.root, className]}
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
			{#if questions.length}
				<div class={['faq__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if include(item)}
							{@const index = questions.indexOf(item)}
							{#if shown}
								<div class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</svelte:element>
									<div class={['faq__answer', variant_layout === 'answers' && shortOpening(item.answer) && 'faq__answer--short', so_o?.answer, so_oi?.[item.id]?.answer]}>
										<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
									</div>
								</div>
							{:else}
								<details
									name={oneAtATime ? uid : undefined}
									open={openFirst && index === 0}
									class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
								>
									<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
										{#if showNumbers}<span aria-hidden="true" class="faq__number">{String(index + 1).padStart(2, '0')}</span>{/if}
										<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
										<SoIcon name="plus" class="faq__toggle-icon" />
									</summary>
									<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
										<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
									</div>
								</details>
							{/if}
						{/if}
					{/each}
				</div>
			{/if}
			{#if pictured}<SoImage {image} eager={so_eager} sizes="(min-width: 44rem) 46vw, 70vw" class={['faq__image', so_o?.image]} />{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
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

	/* The section is the container its split answers to, measured inside the page's gutters, as every headed band's is. */
	.faq {
		align-content: center;
		overflow-wrap: anywhere;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.faq__inner {
		--faq-split: 3;
		--faq-picture-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* The introduction: a kicker, a plain sans heading and a serif deck, from the start edge. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.faq__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}

	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail and the questions from the next column line. The Container's split is how many of
	 * twelve columns the rail takes (three by default, the seam the story lists, text, schedules and forms start on),
	 * scaled to the site's own column count. The first question's rule runs level with the rail's.
	 */
	@container (min-width: 56rem) {
		.faq__inner:where(:not(.faq--layout-open .faq__inner)) {
			--faq-columns: max(2, var(--so-grid-columns));
			--faq-rail: round(max(1, min(var(--faq-columns) - 1, var(--faq-columns) * var(--faq-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--faq-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.faq__intro:where(:not(.faq--layout-open .faq__intro)) {
			grid-column: 1 / span var(--faq-rail);
		}
		.faq__list:where(:not(.faq--layout-open .faq__list)) {
			grid-column: calc(var(--faq-rail) + 1) / -1;
		}
		:where(.faq--layout-rows) :is(.faq__list, .faq__intro):where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	.faq__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-inline-size: 0;
	}
	.faq__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.faq__item:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-block-size: max(44px, 2.75rem);
		/* The plus turns 45 degrees. Its corners still fit inside the focus ring. */
		padding-inline-end: max(var(--so-space-xs), 0.3em);
		padding-block: var(--so-space-md);
	}
	.faq__number {
		flex: 0 0 var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.faq__item:has(.faq__number)) .faq__answer {
		padding-inline-start: calc(var(--so-space-lg) + var(--so-space-md));
	}
	.faq__question {
		min-inline-size: 0;
		flex: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.faq__summary) :global(.faq__toggle-icon) {
		flex: none;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	.faq__answer {
		max-inline-size: min(100%, var(--so-container-reading));
		padding-block-end: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}

	/* Answers shown: no rules and nothing to open. The questions are headlines in columns, the heading large above them. */
	.faq__intro:where(.faq--layout-open .faq__intro) {
		gap: var(--so-space-sm);
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.faq--layout-open) .faq__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.faq__list:where(.faq--layout-open .faq__list) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(max(min(100%, 22rem), calc((100% - var(--so-space-xl)) / 2)), 1fr));
		gap: var(--so-space-xl);
	}
	.faq__item:where(.faq--layout-open .faq__item) {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-xs);
		border-block: 0;
	}
	:where(.faq--layout-open) .faq__question {
		font-family: var(--so-text-h2-family);
		font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.faq--layout-open) .faq__answer {
		padding-block-end: 0;
	}

	/*
	 * An illustration stands beside the questions. On a phone it comes first. Optionally lift it over the
	 * seam between this section and the one above.
	 */
	:where(.faq--pictured) :global(.faq__image) {
		order: -1;
		position: relative;
		inline-size: min(78%, 22rem);
		block-size: auto;
		max-block-size: min(75svh, 34rem);
		object-fit: contain;
		object-position: center top;
		margin-inline: auto;
	}
	:where(.faq--overlap) :global(.faq__image) {
		margin-block-start: calc(-1 * var(--so-space-section) - var(--so-space-lg));
	}
	@container (min-width: 40rem) {
		.faq__inner:where(.faq--pictured .faq__inner) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-xl)) * var(--faq-picture-split) / 11);
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: var(--so-space-xl);
		}
		.faq__inner:where(.faq--pictured .faq__inner:not(:has(.faq__intro + .faq__list))) {
			grid-template-rows: auto;
		}
		.faq__inner:where(.faq--pictured .faq__inner:not(:has(.faq__intro, .faq__list))) {
			display: flex;
		}
		.faq__list:where(.faq--pictured .faq__list) {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-lg);
		}
		:where(.faq--pictured) :global(.faq__image) {
			grid-column: 2;
			grid-row: 1 / -1;
			align-self: start;
			inline-size: calc(100% + min(var(--so-space-lg), var(--so-container-gutter)));
			max-inline-size: none;
			margin-inline: 0 calc(-1 * min(var(--so-space-lg), var(--so-container-gutter)));
		}
		:where(.faq--pictured) :global(.faq__image:where(:only-child)) {
			inline-size: 100%;
			margin-inline: auto;
		}
	}

	/*
	 * Answers large: the question is a small line and its answer is what is seen from across the room. An answer's first
	 * paragraph is set at the display size when more follows it, and at a heading's when it is the whole answer.
	 */
	:where(.faq--answers) .faq__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.faq__item:where(.faq--answers .faq__item) {
		row-gap: var(--so-space-xs);
	}
	:where(.faq--answers) .faq__question {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: normal;
	}
	:where(.faq--answers) .faq__answer {
		max-inline-size: var(--so-container-reading);
	}
	:where(.faq--answers .faq__answer--short) :global(:where(.so-rich) > p:where(:first-child)) {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.faq--answers .faq__answer--short) :global(:where(.so-rich) > p:where(:first-child:not(:last-child))) {
		font-size: min(calc(var(--so-text-display-size) * 1.45), 14.5cqi);
	}
	:where(.faq--answers .faq__answer--short) :global(:where(.so-rich) > p:where(:first-child) + p) {
		margin-block-start: var(--so-space-xs);
	}
	/* Beside an illustration the answers have a little over half the width, so a few words still make one line. */
	@container (min-width: 40rem) {
		:where(.faq--answers.faq--pictured .faq__answer--short) :global(:where(.so-rich) > p:where(:first-child:not(:last-child))) {
			font-size: min(calc(var(--so-text-display-size) * 1.45), 7.6cqi);
		}
	}

	:where(.faq--tone-inverse) :is(.faq__eyebrow, .faq__number),
	:where(.faq--tone-inverse) :global(.faq__toggle-icon),
	:where(.faq--tone-inverse.faq--answers .faq__answer--short) :global(:where(.so-rich) > p:where(:first-child)) {
		color: var(--so-color-on-inverse);
	}
</style>
