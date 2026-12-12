<script>
	/**
	 * Feature card: one hairline panel on a white surface. A framed picture (or a plain brand icon when there is none),
	 * a lime tag for the badge, the title, a short description and a text link pinned to the foot, so the links in a row
	 * of cards line up. The tone paints the panel's own ground; nothing sits around it for the column or slot it is in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'clock',
		image = { src: null, alt: '' },
		title = 'Saturday walking group',
		headingLevel = 'h3',
		badge = 'Weekly',
		description = 'A relaxed two-hour walk with tea afterwards. Meet at the hall at ten; all paces are welcome.',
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
		<div class="feature__media"><SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} /></div>
	{:else if has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(link) && has(linkLabel)}
		<div class="feature__foot">
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		</div>
	{/if}
</div>

<style>
	/* One ruled panel: a white surface on a hairline, no shadow. The muted and dark tones keep the same edge and size. */
	.feature {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture, framed inside the panel; its corners one step tighter than the panel's. */
	.feature__media {
		overflow: clip;
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
	}
	:where(.feature__media) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	/* Without a picture: a plain icon in the brand colour, never in a tinted tile. */
	:where(.feature) :global(.feature__icon) {
		width: 1.75rem;
		height: 1.75rem;
		color: var(--so-surface-ink, var(--so-color-brand));
	}

	/* The tag reads before the title: it comes first on screen and second in the source, so the title stays the heading. */
	.feature__badge {
		order: -1;
		align-self: start;
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.feature__media,
	:where(.feature) :global(.feature__icon) {
		order: -2;
	}

	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.feature__description {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* Pinned to the foot, a 44 px target that takes no more room than its line. */
	.feature__foot {
		margin-block-start: auto;
		padding-block-start: var(--so-space-xs);
	}
	:where(.feature__foot) :global(.feature__link) {
		justify-content: start;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		padding-inline: 0;
	}
</style>
