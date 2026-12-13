<script>
	/**
	 * Feature card, Solway's card: a picture, or a line icon when there is none, then a title with an
	 * optional badge, a short description and an optional text link. White with a hairline by default. It has nothing
	 * around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		showIcon = true,
		icon = 'accessibility',
		image = { src: null, alt: '' },
		title = 'Step-free access',
		headingLevel = 'h3',
		badge = '',
		description = 'The entrance and treatment rooms are on the ground floor, with a ramp from the street.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_picture = 'crop',
		so_text,
		so_editing,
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

{#if has(title) || has(description) || has(badge) || (has(link) && has(linkLabel)) || so_editing}
<div class={['feature', `feature--tone-${variant_tone}`, `feature--picture-${variant_picture}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<div class="feature__frame">
			<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
		</div>
	{/if}
	<div class={['feature__copy', so_o?.copy]}>
		{#if !has(image) && showIcon && has(icon)}<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />{/if}
		{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
		{#if has(title)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
		{/if}
		{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
		{#if has(link) && has(linkLabel)}
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		{/if}
	</div>
</div>
{/if}

<style>
	/* The card: white on the page with a hairline and no shadow (the appointment panel is the one lifted surface), soft as a
	   tint, dark as the site's dark ground. */
	.feature {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border: 1px solid color-mix(in srgb, var(--so-color-border) 85%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.feature:where(.feature--tone-inverse) {
		border-color: transparent;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* A picture runs to the card's edges at its top, on the theme's 3:2 for spaces and sessions. */
	.feature__frame {
		overflow: hidden;
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
	}
	:where(.feature__frame) :global(.feature__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.feature--picture-whole) :global(.feature__image) {
		object-fit: contain;
	}
	.feature__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		min-width: 0;
		flex: 1;
	}
	/* A line icon in the brand colour, the same mark wherever practical facts are listed. */
	:where(.feature__copy) > :global(.feature__icon) {
		width: 1.75rem;
		height: 1.75rem;
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) :global(.feature__icon) {
		color: var(--so-color-accent);
	}
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The badge is a small quiet label, never a loud pill. */
	.feature__badge {
		max-width: 100%;
		padding: 0.1em 0.65em;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-brand) 11%, transparent);
		color: var(--so-color-brand-strong);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.feature--tone-inverse) .feature__badge {
		background: color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
		color: var(--so-color-on-inverse);
	}
	.feature__description {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.feature__copy) > :global(.feature__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: auto;
	}
</style>
