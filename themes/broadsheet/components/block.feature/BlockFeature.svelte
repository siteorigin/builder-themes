<script>
	/**
	 * Broadsheet's feature is a brief, not a card: a picture at 3:2, or a small red mark when the author picks one, the
	 * title in the headline face and a sentence or two on a short measure, grouped by space alone. No kicker: the title is
	 * less than twice a kicker's size (REVIEW.md D25). On the page's own ground there is no edge or padding; the soft and
	 * dark tones paint a ground and hold the brief inside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = '',
		image = { src: null, alt: '' },
		caption = '',
		variant_shape = 'landscape',
		title = 'Sewn, so it lies open flat',
		headingLevel = 'h3',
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

<div class={['feature', `feature--tone-${variant_tone}`, `feature--shape-${variant_shape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<figure class={['feature__plate', so_o?.plate]}>
			<div class={['feature__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
			</div>
			{#if has(caption)}
				<figcaption data-so-text={so_text?.('caption')} class={['feature__caption', so_o?.caption]}>{caption}</figcaption>
			{/if}
		</figure>
	{:else if has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(link) && has(linkLabel)}
		<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	/* Each part under the last at the column's start: the picture or mark, the title, the description, the link. They
	   keep to the top of a taller box, so briefs side by side start level. */
	.feature {
		display: flex;
		flex-direction: column;
		align-items: start;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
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

	/* The picture leads. A caption shares its edge. The frame clips the picture as it zooms. */
	.feature__plate {
		width: 100%;
		max-width: calc(var(--so-container-reading) * 1.2);
		margin: 0;
	}
	.feature__plate:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
	}
	.feature__frame {
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-md);
		overflow: hidden;
	}
	.feature__frame:where(.feature--shape-square *) {
		aspect-ratio: 1;
	}
	.feature__frame:where(.feature--shape-portrait *) {
		aspect-ratio: 4 / 5;
	}
	.feature__frame:where(.feature--shape-original *) {
		aspect-ratio: auto;
	}
	:where(.feature__frame) > :global(.feature__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.feature--shape-original) :global(.feature__image) {
		height: auto;
		object-fit: contain;
	}
	.feature__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.feature--tone-inverse) .feature__caption {
		color: var(--so-color-on-inverse);
	}
	:where(.feature) > :global(.feature__icon) {
		inline-size: 1.5rem;
		block-size: 1.5rem;
		color: var(--so-color-brand);
	}
	:where(.feature) > :global(.feature__icon:where(:not(:last-child))) {
		margin-block-end: var(--so-space-xs);
	}
	:where(.feature--tone-inverse) > :global(.feature__icon) {
		color: var(--so-color-accent);
	}

	.feature__title {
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
	.feature__description:where(.feature__title + *) {
		margin-block-start: var(--so-space-sm);
	}
	.feature__description {
		max-width: var(--so-container-reading);
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	:where(.feature) > :global(.feature__link) {
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
	}
	:where(.feature) > :global(.feature__link:where(:not(:first-child))) {
		margin-block-start: var(--so-space-md);
	}
</style>
