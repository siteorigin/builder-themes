<script>
	/**
	 * Broadsheet's callout is an editor's note, not a box: the heading, then the note itself in the
	 * reading face's italic, grouped by space alone, with a small mark over them when the author picks one. No kicker: the
	 * heading is less than twice a kicker's size (REVIEW.md D25). On the page's own
	 * ground it has no edge or padding, so it shares the column's start edge; the soft and dark tones paint a ground and
	 * hold the note inside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = '',
		heading = 'This essay was corrected on 9 December',
		headingLevel = 'h3',
		text = 'An earlier version gave the year the Wren Street library opened as 1913. It opened in 1911, as a reader whose grandmother was its first borrower wrote to tell us.',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
		variant_size = 'note',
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

<div class={['callout', `callout--tone-${variant_tone}`, `callout--size-${variant_size}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
	{#if has(actionLabel) && has(actionLink)}
		<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'text' ? 'text' : actionStyle === 'secondary' ? 'secondary' : 'primary'} class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
	{/if}
</div>

<style>
	/*
	 * The note on the page's ground: no edge, no padding, the column's start edge. Each tone paints its own ground, and the soft and dark ones hold the note a
	 * step inside it. A taller minimum height centres the note.
	 */
	.callout {
		display: flex;
		flex-direction: column;
		justify-content: center;
		overflow-wrap: anywhere;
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
	/* The mark, small and red, over the heading. */
	:where(.callout) > :global(.callout__icon) {
		inline-size: 1.5rem;
		block-size: 1.5rem;
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) > :global(.callout__icon) {
		color: var(--so-color-accent);
	}

	.callout__heading {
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

	/* A notice can stand on its own. Keep corrections in the reading face’s italic. */
	:where(.callout--size-notice) .callout__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.callout--size-notice) .callout__text {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: normal;
	}

	/* The button keeps its label's width up to the note's measure; a longer label wraps inside it. */
	:where(.callout) > :global(.callout__action) {
		align-self: start;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: min(100%, var(--callout-measure));
		margin-block-start: var(--so-space-lg);
		/* A label that wraps breaks into even lines. */
		text-wrap: balance;
	}
	:where(.callout) > :global(.callout__action:where(:first-child)) {
		margin-block-start: 0;
	}
	/* The button grows to fill its measure as the column narrows from 28 to 22rem. */
	:where(.callout) > :global(.callout__action:where(:not(.so-btn--text))) {
		min-inline-size: clamp(min(44px, 100%), calc((28rem - 100%) * 4), 100%);
	}
</style>
