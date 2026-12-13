<script>
	/**
	 * Feature note. The move: a short ruled note, a hairline over a small sans title and serif text, so a few of them
	 * set side by side read as numbered-list marginalia rather than cards. No box, no badge pill, no icon in a tile:
	 * an icon is a plain glyph in the brand colour, a picture is a 3:2 frame with square corners. Its tone is a
	 * modifier class: the soft and dark tones paint a ground and give the note its padding.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		imageShape = 'landscape',
		showWholeImage = false,
		showIcon = false,
		icon = 'eye',
		image = { src: null, alt: '' },
		title = 'A second pair of eyes',
		headingLevel = 'h3',
		badge = 'Method',
		description = 'Every piece is read twice and checked against its sources before it goes out. If we change it afterwards, the change is noted at the foot.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		so_editing,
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
	const action = $derived(has(linkLabel) && (has(link) || so_editing));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(image) || has(title) || has(badge) || has(description) || action || so_editing}
	<div class={['feature', `feature--tone-${variant_tone}`, `feature--shape-${imageShape}`, showWholeImage && 'feature--whole', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(image)}
			<div class="feature__frame">
				<SoImage {image} eager={so_eager} sizes="(min-width: 48rem) 50vw, 100vw" class={['feature__image', so_o?.image]} />
			</div>
		{:else if showIcon && has(icon)}
			<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
		{/if}
		{#if has(title)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
		{/if}
		{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
		{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
		{#if action}
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.feature) {
		--feature-muted: var(--so-color-muted);
	}
	.feature {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-sm);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and
	   buttons for it). The soft and dark grounds are padded; the default is a note on the page itself. */
	:where(.feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		padding: var(--so-space-sm) var(--so-space-md) var(--so-space-md);
	}
	:where(.feature--tone-inverse) {
		--feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: var(--so-space-sm) var(--so-space-md) var(--so-space-md);
	}
	:where(.feature) :global(.feature__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.feature) :global(.feature__icon) {
		width: 1.5rem;
		height: 1.5rem;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		max-width: 32ch;
	}
	.feature__badge {
		color: var(--feature-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.feature__description {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		max-width: 44ch;
	}
	/* The link is drawn by a runtime component, so it is reached through :global. A 44 px target; the padding is taken back
	   from the gap above so the link sits where its text does. */
	:where(.feature) :global(.feature__link) {
		min-block-size: 2.75rem;
		max-inline-size: 100%;
	}

	.feature__frame {
		inline-size: 100%;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.feature--shape-square) :global(.feature__image) {
		aspect-ratio: 1;
	}
	:where(.feature--shape-portrait) :global(.feature__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.feature--shape-original) :global(.feature__image) {
		aspect-ratio: auto;
	}
	:where(.feature--whole) :global(.feature__image) {
		object-fit: contain;
	}
</style>
