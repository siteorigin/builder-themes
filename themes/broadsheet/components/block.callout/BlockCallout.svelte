<script>
	/**
	 * Broadsheet's callout is an editor's note, not a box: a small mark and a red kicker on one line, the
	 * heading under it, then the note itself in the reading face's italic, grouped by space alone. On the page's own
	 * ground it has no edge or padding, so it shares the column's start edge; the soft and dark tones paint a ground and
	 * hold the note inside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'pencil',
		eyebrow = 'Editor’s note',
		heading = 'This essay was corrected on 9 December',
		headingLevel = 'h3',
		text = 'An earlier version gave the year the Wren Street library opened as 1913. It opened in 1911, as a reader whose grandmother was its first borrower wrote to tell us.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', `callout--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
	{#if has(actionLabel)}
		<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
	{/if}
</div>

<style>
	/*
	 * The note on the page's ground: no edge, no padding, the column's start edge. The mark and the kicker share the
	 * first line; everything else spans it. Each tone paints its own ground, and the soft and dark ones hold the note a
	 * step inside it.
	 */
	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		column-gap: var(--so-space-xs);
		container-type: inline-size;
		width: 100%;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* The note's one measure, the page's reading measure whole (REVIEW.md D4), for its prose and its button alike. */
		--callout-measure: var(--so-container-reading);
	}
	.callout:where(.callout--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The mark: the kicker's colour, one line of the kicker tall. */
	:where(.callout) > :global(.callout__icon) {
		grid-column: 1;
		inline-size: 1rem;
		block-size: 1rem;
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) > :global(.callout__icon) {
		color: var(--so-color-accent);
	}
	/* Over a heading less than twice its size, so in sentence case, not tracked capitals (REVIEW.md D25). */
	.callout__eyebrow {
		grid-column: 1 / -1;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-label-weight, 600);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-brand);
	}
	/* Beside the mark, the kicker takes the second column; alone, the whole line. */
	.callout__eyebrow:where(:global(.callout__icon + *)) {
		grid-column: 2;
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-accent);
	}

	.callout__heading {
		grid-column: 1 / -1;
		max-width: 22em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.callout__heading:where(:first-child) {
		margin-block-start: 0;
	}

	/* The note itself: the reading face in italic, on the reading measure. */
	.callout__text {
		grid-column: 1 / -1;
		max-width: var(--callout-measure);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		white-space: pre-line;
		text-wrap: pretty;
	}
	.callout__text:where(:first-child) {
		margin-block-start: 0;
	}
	.callout__text:where(.callout__eyebrow + *) {
		margin-block-start: var(--so-space-xs);
	}

	/* The button keeps its label's width up to the note's measure; a longer label wraps inside it. */
	:where(.callout) > :global(.callout__action) {
		grid-column: 1 / -1;
		justify-self: start;
		max-inline-size: var(--callout-measure);
		margin-block-start: var(--so-space-lg);
		/* A label that wraps breaks into even lines. */
		text-wrap: balance;
	}
	:where(.callout) > :global(.callout__action:where(:first-child)) {
		margin-block-start: 0;
	}
	/* In a narrow column the button takes the whole line, and a long label wraps inside it. */
	@container (width < 22rem) {
		:where(.callout) > :global(.callout__action) {
			justify-self: stretch;
			inline-size: 100%;
			min-inline-size: 0;
			max-inline-size: none;
		}
	}
</style>
