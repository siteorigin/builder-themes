<script>
	/**
	 * Marked work: an opening that is a page of schoolwork. The headline is what a learner wrote, set as large as the
	 * page allows on squared paper, and the teacher has added one word to it: a caret, and the word on a stroke of the
	 * highlight. Under it, beside the lead and the actions, a worked line has its first answer crossed out and the right
	 * one beside it, with the teacher's note.
	 *
	 * The root is a `hero`, as every opening is, so the section after it keeps its own room.
	 *
	 * The pen marks are drawings beside real words: the heading reads as one sentence with the added word, and the first
	 * answer is marked up as deleted. A phone stacks the same order, the actions before the worked line.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		backLabel = '',
		backLink = null,
		eyebrow = 'Maths and English lessons',
		heading = 'I can’t do fractions',
		addition = 'yet',
		headingLevel = 'h1',
		lead = 'One-to-one and small-group lessons, online or in person.',
		showWork = true,
		question = '1/2 + 1/4 =',
		attempt = '2/6',
		answer = '3/4',
		remark = 'A half is two quarters. Now add one more.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasBack = $derived(has(backLabel) && has(backLink));
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	const hasSum = $derived(has(question) || has(attempt) || has(answer));
	const hasWork = $derived(showWork && (hasSum || has(remark)));
	// A numeric example reads left to right. A spelling lesson follows the script of its words.
	const direction = $derived(/\p{L}/u.test(`${question} ${attempt} ${answer}`) ? 'auto' : 'ltr');
	/** A sentence, or a word, too long for the largest size is set a step smaller. */
	const long = $derived(`${heading} ${addition}`.length > 28 || /\S{12,}/.test(`${heading} ${addition}`));
	/** A line too long for one row at its largest is set a step smaller; a fraction takes the room of one figure. */
	const longSum = $derived(`${question} ${attempt} ${answer}`.replace(/\d+\/\d+/g, '0').length > 13);
	/** Text in pieces, so that 3/4 is set as a fraction and the figures beside it are left alone. */
	const pieces = (text) => String(text).split(/(\d+\/\d+)/).filter(Boolean);
	/** Cleared of everything, a published page leaves the section out; the editor still shows it, to be filled. */
	const shown = $derived(hasBack || has(eyebrow) || has(heading) || has(addition) || has(lead) || hasActions || hasWork || !!so_editing);
</script>

{#snippet figures(text)}
	{#if so_editing}{text}{:else}{#each pieces(text) as piece}{#if /^\d+\/\d+$/.test(piece)}<span class="marked__fraction">{piece}</span>{:else}{piece}{/if}{/each}{/if}
{/snippet}

{#if shown}
<section
	class={['hero', 'marked', 'so-section', `marked--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['marked__page', so_o?.container]}>
		{#if hasBack}<SoLink data-so-text={so_text?.('backLabel')} link={backLink} appearance="plain" class={['marked__back', so_o?.back]}>{backLabel}</SoLink>{/if}
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['marked__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading) || has(addition)}
			<div class="marked__title">
				<svelte:element this={headingLevel} class={['marked__heading', long && 'marked__heading--long', so_o?.heading]}>
					{#if has(heading)}<span data-so-text={so_text?.('heading')}>{heading}</span>{/if}
					{#if has(addition)}
						<span class={['marked__addition', (!has(heading) || addition.length > 11) && 'marked__addition--wide']}>
							{#if has(heading)}<svg class="marked__caret" viewBox="0 0 40 60" aria-hidden="true"><path d="M4 56C10 40 16 22 21 5c4 17 9 34 15 50" /></svg>{/if}
							<span data-so-text={so_text?.('addition')} class={['marked__word', so_o?.addition]}>{addition}</span>
						</span>
					{/if}
				</svelte:element>
			</div>
		{/if}
		{#if has(lead) || hasActions || hasWork}
			<div class={['marked__foot', hasWork && 'marked__foot--worked', so_o?.foot]}>
				{#if has(lead) || hasActions}
					<div class={['marked__copy', so_o?.copyColumn]}>
						<div class={['marked__content', so_o?.content]}>
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['marked__lead', so_o?.lead]}>{lead}</p>{/if}
							{#if hasActions}
								<div class={['marked__actions', so_o?.actions]}>
									{#if hasPrimary}
										<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['marked__action', so_o?.action]}>{primaryLabel}</SoLink>
									{/if}
									{#if hasSecondary}
										<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['marked__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					</div>
				{/if}
				{#if hasWork}
					<div class={['marked__work', so_o?.work]}>
						{#if hasSum}
							<p dir={direction} class={['marked__sum', longSum && 'marked__sum--long', so_o?.sum]}>
								{#if has(question)}<span data-so-text={so_text?.('question')}>{@render figures(question)}</span>{/if}
								{#if has(attempt)}
									<del class={['marked__attempt', attempt.length > 12 && 'marked__attempt--long', so_o?.attempt]}><span data-so-text={so_text?.('attempt')}>{@render figures(attempt)}</span><svg class="marked__strike" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 31C28 26 62 15 98 7" /></svg></del>
								{/if}
								{#if has(answer)}<span data-so-text={so_text?.('answer')} class={['marked__answer', so_o?.answer]}>{@render figures(answer)}</span>{/if}
							</p>
						{/if}
						{#if has(remark)}<p data-so-text={so_text?.('remark')} class={['marked__remark', so_o?.remark]}>{@render figures(remark)}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The paper: squares ruled in the border colour, and a margin rule in the highlight just outside the writing. */
	.marked {
		--marked-paper: var(--so-color-surface);
		--marked-ink: var(--so-color-text);
		--marked-pen: var(--so-color-brand);
		--marked-quiet: var(--so-color-muted);
		--marked-mark: var(--so-color-accent);
		--marked-mark-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		--marked-line: color-mix(in srgb, var(--so-color-border) 62%, var(--marked-paper));
		--marked-square: 2rem;
		/* The marker extends past each stroke. Its width follows the size of the writing. */
		--marked-tip: 0.1em;
		--marked-edge: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		position: relative;
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--marked-paper);
		background-image:
			linear-gradient(var(--marked-line) 1px, transparent 1px),
			linear-gradient(90deg, var(--marked-line) 1px, transparent 1px);
		background-size: var(--marked-square) var(--marked-square);
		background-position: 50% 0;
		color: var(--marked-ink);
	}
	.marked::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(var(--marked-edge) - 0.625rem);
		width: 2px;
		background: var(--marked-mark);
	}
	.marked:where(.marked--tone-muted) {
		--marked-paper: var(--so-color-surface-alt);
		--marked-line: var(--so-color-border);
	}
	.marked:where(.marked--tone-brand) {
		--marked-paper: var(--so-color-brand);
		--marked-ink: var(--so-color-on-brand);
		--marked-pen: var(--so-color-on-brand);
		--marked-quiet: var(--so-color-on-brand);
		--marked-line: color-mix(in srgb, var(--so-color-on-brand) 15%, var(--so-color-brand));
	}

	.marked__page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.marked__page) :global(.marked__back) {
		display: inline-block;
		align-content: center;
		justify-self: start;
		min-width: min(100%, 44px);
		min-height: 44px;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A box of its own, so the hover underline stays on the words. */
	:where(.marked__page) :global(.marked__back)::before {
		display: inline-block;
		margin-inline-end: var(--so-space-xs);
		content: '←';
		content: '←' / '';
	}
	:where(.marked__page) :global(.marked__back:where(:dir(rtl)))::before {
		content: '→';
		content: '→' / '';
	}
	:where(.marked__page) :global(.marked__back:where(:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:where(.marked__page) :global(.marked__back:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.marked__eyebrow {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--marked-pen);
	}

	/* What the learner wrote, as large as the page takes. */
	.marked__heading {
		max-width: 11em;
		font-family: var(--so-text-display-family);
		font-size: calc(1.36 * var(--so-text-display-size));
		line-height: 1.06;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		overflow-wrap: anywhere;
		/* The highlighter goes on under the writing, where the two meet. */
		isolation: isolate;
	}
	.marked__heading:where(.marked__heading--long) {
		max-width: 16em;
		font-size: var(--so-text-display-size);
	}
	/* The added word: the caret points into the line, and the word stands over it on one stroke of the highlighter. */
	.marked__addition {
		display: inline-flex;
		align-items: baseline;
		position: relative;
		z-index: -1;
		--marked-caret: 0.3em;
		max-width: calc(100% - var(--marked-caret));
		margin-inline-start: calc(-0.5 * var(--marked-caret));
		white-space: nowrap;
		rotate: -4deg;
		translate: 0 -0.12em;
	}
	.marked__addition:where(:dir(rtl)) {
		rotate: 3deg;
		translate: none;
	}
	.marked__word {
		min-width: 0;
		max-width: 100%;
		padding: 0 calc(1.5 * var(--marked-tip)) var(--marked-tip);
		border-radius: 0.12em 0.3em 0.14em 0.26em / 0.24em 0.12em 0.3em 0.14em;
		background: var(--marked-mark);
		color: var(--marked-mark-ink);
		white-space: normal;
	}
	/* A long addition sits level so one highlighted line cannot cross the line above it. */
	.marked__addition--wide {
		align-items: flex-end;
		margin-inline-start: 0;
		max-width: 100%;
		white-space: normal;
		rotate: none;
		translate: none;
	}
	.marked__addition--wide:where(:dir(rtl)) {
		rotate: none;
	}
	.marked__caret {
		flex: none;
		position: relative;
		z-index: 1;
		display: inline-block;
		width: var(--marked-caret);
		height: calc(1.5 * var(--marked-caret));
		margin-inline-end: var(--marked-tip);
		translate: 0 0.36em;
		overflow: visible;
		fill: none;
		stroke: var(--marked-pen);
		stroke-width: 8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.marked__caret:where(.marked__addition--wide *) {
		translate: none;
	}

	/* The text and the worked line under the heading, the page's gap between them. */
	.marked__foot {
		--marked-copy-share: 5;
		display: flex;
		flex-direction: column;
		gap: inherit;
		min-width: 0;
	}
	.marked__copy {
		min-width: 0;
	}
	.marked__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.marked__lead {
		max-width: 26em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.marked__actions {
		--so-surface-ink: var(--marked-pen);
		--so-surface-ink-text: var(--marked-paper);
		--so-surface-ink-hover: var(--marked-pen);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.marked__actions) :global(.marked__action) {
		width: 100%;
	}
	:where(.marked__actions) :global(.marked__route) {
		align-self: start;
		min-width: min(100%, 44px);
		min-height: 44px;
		padding-block: var(--so-space-md);
		color: var(--marked-pen);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
	}
	:where(.marked__actions) :global(.marked__route)::after {
		display: inline-block;
		margin-inline-start: var(--so-space-xs);
		content: '→';
		content: '→' / '';
	}
	:where(.marked__actions) :global(.marked__route:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.marked__actions) :global(.marked__route:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The worked line: the first answer struck through by hand, the right one on the highlight, the note in pen. */
	.marked__work {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.marked__sum {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--marked-tip) calc(3 * var(--marked-tip));
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.15;
		font-weight: var(--so-text-display-weight);
		font-variant-numeric: lining-nums;
		letter-spacing: 0;
	}
	:where(.marked__sum) > :is(span, del) {
		min-width: 0;
		max-width: 100%;
	}
	/* Keep the operands in their typed order even between two Arabic-Indic numerals. */
	:where(.marked__sum[dir="ltr"]) > :is(span, del),
	:where(.marked__sum[dir="ltr"]) .marked__fraction {
		unicode-bidi: isolate-override;
	}
	.marked__fraction {
		display: inline-block;
		max-width: 100%;
		font-variant-numeric: diagonal-fractions;
		overflow-wrap: anywhere;
	}
	.marked__attempt {
		position: relative;
		color: var(--marked-quiet);
		text-decoration: none;
	}
	.marked__attempt--long {
		text-decoration: line-through;
		text-decoration-color: var(--marked-pen);
	}
	:where(.marked__attempt--long) .marked__strike {
		display: none;
	}
	.marked__strike {
		position: absolute;
		inset-block: 0;
		inset-inline: -0.12em;
		width: calc(100% + 0.24em);
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: var(--marked-pen);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.marked__strike path {
		vector-effect: non-scaling-stroke;
	}
	.marked__answer {
		padding-inline: calc(2 * var(--marked-tip));
		border-radius: 0.2em 0.12em 0.24em 0.14em / 0.14em 0.26em 0.12em 0.22em;
		background: var(--marked-mark);
		color: var(--marked-mark-ink);
	}
	.marked__remark {
		max-width: 26em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: lining-nums;
		color: var(--marked-pen);
	}

	@media (min-width: 600px) {
		.marked__actions {
			flex-flow: row wrap;
			align-items: center;
		}
		:where(.marked__actions) :global(.marked__action) {
			width: auto;
		}
		:where(.marked__actions) :global(.marked__route) {
			align-self: auto;
		}
	}
	/* From tablet the text and the worked line share the foot of the page. */
	@media (min-width: 768px) {
		.marked__page {
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-xl);
		}
		.marked__foot:where(.marked__foot--worked) {
			flex-direction: row;
		}
		.marked__copy:where(.marked__foot--worked *) {
			flex: var(--marked-copy-share) 1 0;
		}
		.marked__work {
			/* A hair of width of its own, so that the text's share of the row never rounds up to the next. */
			flex: calc(12 - var(--marked-copy-share)) 1 0.02px;
		}
		/* With no text beside it, the worked line keeps the first columns. */
		.marked__work:where(:only-child) {
			flex-grow: var(--marked-copy-share);
		}
		.marked__foot:where(:not(:has(.marked__copy)))::after {
			content: '';
			flex: calc(12 - var(--marked-copy-share)) 1 0;
		}
	}
	@media (min-width: 1024px) {
		.marked {
			min-height: 45.5rem;
			padding-block: var(--so-space-xl);
		}
		.marked__heading {
			font-size: calc(2.9 * var(--so-text-display-size));
			line-height: 0.94;
		}
		.marked__heading:where(.marked__heading--long) {
			font-size: calc(1.6 * var(--so-text-display-size));
			line-height: 1.02;
		}
		.marked__strike {
			stroke-width: 5;
		}
		.marked__sum {
			font-size: calc(1.45 * var(--so-text-display-size));
		}
		.marked__sum:where(.marked__sum--long) {
			font-size: calc(1.15 * var(--so-text-display-size));
		}
	}
	.marked__heading:where(:dir(rtl)) {
		line-height: 1.32;
	}
	@media (forced-colors: active) {
		.marked__word,
		.marked__answer {
			border: 1px solid currentColor;
		}
	}
</style>
