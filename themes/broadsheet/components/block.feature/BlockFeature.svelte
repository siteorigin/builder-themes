<script>
	/**
	 * Broadsheet's feature is a brief, not a card: a picture at 3:2 (or, with none, a small mark in the kicker's red),
	 * the badge as a red kicker standing over the title, the title in the headline face and a sentence or two
	 * on a short measure, grouped by space alone. The badge follows the title in the source, so the title is read first;
	 * on screen it stands over it as a kicker does. On the page's own ground there is no edge or padding; the soft and
	 * dark tones paint a ground and hold the brief inside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'book-open',
		image = { src: null, alt: '' },
		title = 'Sewn, so it lies open flat',
		headingLevel = 'h3',
		badge = 'Print edition',
		description = 'Each issue is sewn rather than glued, so it stays open on a desk or a train seat and keeps its spine on the shelf.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['feature', `feature--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
	{:else if has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(link) && has(linkLabel)}
		<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	/* Each part on a row of its own at the column's start, in reading order: the picture or mark, the kicker, the
	   title, the description and the link. A mark and the kicker it labels share their row. */
	.feature {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		justify-items: start;
		align-content: start;
		width: 100%;
		min-width: 0;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture leads at 3:2, square-cornered; the mark in its place is small and red, labelling the brief. */
	:where(.feature) > :global(.feature__image) {
		grid-row: 1;
		grid-column: 1 / -1;
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		margin-block-end: var(--so-space-lg);
		border-radius: var(--so-radius-md);
	}
	:where(.feature) > :global(.feature__icon) {
		grid-row: 1;
		grid-column: 1 / -1;
		inline-size: 1.5rem;
		block-size: 1.5rem;
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
	}
	/* With a kicker, the mark stands beside it at one kicker line's height, so mark and kicker read as one label. */
	:where(.feature:has(> .feature__badge)) > :global(.feature__icon) {
		grid-row: 2;
		grid-column: 1;
		align-self: center;
		inline-size: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		block-size: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		margin-block-end: var(--so-space-xs);
		margin-inline-end: var(--so-space-xs);
	}
	:where(.feature--tone-inverse) > :global(.feature__icon) {
		color: var(--so-color-accent);
	}

	/* The badge as the kicker over the title: less than twice its size, so in sentence case, not tracked capitals
	   (REVIEW.md D25). */
	.feature__badge {
		grid-row: 2;
		grid-column: 1 / -1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-label-weight, 600);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) .feature__badge {
		color: var(--so-color-accent);
	}
	.feature__title {
		grid-row: 3;
		grid-column: 1 / -1;
		max-width: min(var(--so-container-reading), 28em);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The description is a sentence the reader reads: body text in full ink, on its column up to the reading measure
	   (REVIEW.md D4, D8). */
	.feature__description {
		grid-row: 4;
		grid-column: 1 / -1;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* The link stands alone: at least 24px tall, and 44px on a touch screen. */
	:where(.feature) > :global(.feature__link) {
		grid-row: 5;
		grid-column: 1 / -1;
		min-block-size: 24px;
		margin-block-start: var(--so-space-md);
	}
	@media (any-pointer: coarse) {
		:where(.feature) > :global(.feature__link) {
			min-block-size: 44px;
		}
	}
	/* Beside a mark, the kicker takes the rest of their row. */
	.feature__badge:where(:global(.feature__icon) ~ *) {
		grid-column: 2;
		min-width: 0;
	}
</style>
