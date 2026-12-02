<script>
	/**
	 * Feature card: an icon or a picture, a title with an optional badge, a short description, and a link pinned to the
	 * card's foot so the links in a row of cards line up. A picture takes the icon's place and runs nearly to the card's
	 * edge, its corners nested inside the card's.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'ruler',
		image = null,
		title = 'Two-hour site visit',
		headingLevel = 'h3',
		badge = 'Fixed fee',
		description = 'We measure every room, photograph what is there and talk through how you use the space, then send a written summary within the week.',
		linkLabel = 'What the visit covers',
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
		<div class="feature__media">
			<SoImage {image} eager={so_eager} sizes="auto, 100vw" fallbackAlt="" class={['feature__image', so_o?.image]} />
		</div>
	{:else if has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title) || has(badge)}
		<div class="feature__title-row">
			{#if has(title)}
				<svelte:element data-so-text={so_text?.('title')} this={headingLevel} class={['feature__title', so_o?.title]}>{title}</svelte:element>
			{/if}
			{#if has(badge)}
				<p class="feature__badge-line"><span data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</span></p>
			{/if}
		</div>
	{/if}
	{#if has(description)}
		<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>
	{/if}
	{#if has(link) && has(linkLabel)}
		<div class="feature__foot">
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		</div>
	{/if}
</div>

<style>
	.feature {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		border: 0;
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		border: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture runs to within a hairline of the card's edge, its corners sharing the card's centre. */
	.feature__media {
		container-type: inline-size;
		margin-block: calc(var(--so-space-xs) - var(--so-space-lg)) var(--so-space-sm);
		margin-inline: calc(var(--so-space-xs) - var(--so-space-lg));
		overflow: clip;
		border: 1px solid color-mix(in srgb, currentColor 9%, transparent);
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
	:where(.feature__media) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	/* A card as wide as a section takes a letterbox picture rather than a tall one. */
	@container (min-width: 720px) {
		:where(.feature__media) :global(.feature__image) {
			aspect-ratio: 21 / 9;
		}
	}
	:where(.feature) :global(.feature__icon) {
		width: 24px;
		height: 24px;
		margin-block-end: var(--so-space-2xs);
	}

	.feature__title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.feature__title {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* One line of the title tall, so the badge sits level with its first line, beside it or wrapped below. */
	.feature__badge-line {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.feature__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		border-radius: var(--so-radius-pill);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.feature--tone-inverse) .feature__badge {
		color: var(--so-color-accent);
	}

	.feature__description {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* Pinned to the foot, so the links in a row of cards line up; a 44px target that takes no more room than its line. */
	.feature__foot {
		margin-block-start: auto;
		padding-block-start: var(--so-space-sm);
	}
	:where(.feature__foot) :global(.feature__link) {
		align-items: last baseline;
		justify-content: start;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		padding-inline: 0;
		text-align: start;
	}
</style>
