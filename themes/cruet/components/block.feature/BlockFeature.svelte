<script>
	/**
	 * Feature, Cruet's plated dish: a hairline rectangle holding a 4:3 picture on a paper mat (or a small olive-ruled icon
	 * when there is no picture), the title in the display face with its badge set beneath it as plain words in a ruled
	 * label, a short description, and a text link. Its tone is a modifier class (paper, soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'sparkles',
		image = { src: null, alt: '' },
		title = 'Brown butter tart',
		headingLevel = 'h3',
		badge = 'Weekends',
		description = 'Set with a short, crisp crust and baked in the morning. The filling follows whatever fruit is best that week.',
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
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.feature) {
		--feature-ground: var(--so-color-surface);
		--feature-ink: var(--so-color-text);
		--feature-quiet: var(--so-color-muted);
		--feature-edge: var(--so-color-border);
		--feature-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--feature-mark: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.feature--tone-muted) {
		--feature-ground: var(--so-color-surface-alt);
	}
	:where(.feature--tone-inverse) {
		--feature-ground: var(--so-color-inverse);
		--feature-ink: var(--so-color-on-inverse);
		--feature-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--feature-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--feature-mark: var(--so-color-accent);
	}
	.feature {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding: var(--so-space-md);
		border: 1px solid var(--feature-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--feature-ground);
		color: var(--feature-ink);
	}
	/* The picture: 4:3 with a thin paper mat (padding and a hairline) rather than a frame. */
	:where(.feature) :global(.feature__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		box-sizing: border-box;
		margin-block-end: var(--so-space-xs);
		padding: var(--so-space-2xs);
		border: 1px solid var(--feature-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-background);
	}
	:where(.feature--tone-inverse) :global(.feature__image) {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
	}
	/* With no picture, an icon in a small ruled square keeps the card from being only words. */
	:where(.feature) :global(.feature__icon) {
		box-sizing: content-box;
		inline-size: 1.5rem;
		block-size: 1.5rem;
		padding: var(--so-space-xs);
		border: 1px solid var(--feature-edge);
		border-radius: var(--so-radius-sm);
		color: var(--feature-mark);
	}
	.feature__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	/* The badge is words in a ruled rectangle, never colour alone and never a pill. */
	.feature__badge {
		margin: 0;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--feature-rule);
		border-radius: var(--so-radius-sm);
		color: var(--feature-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		overflow-wrap: anywhere;
	}
	.feature__description {
		margin: 0;
		color: var(--feature-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	:where(.feature--tone-default) .feature__description {
		color: var(--feature-ink);
	}
	/* The text link hangs flush with the words above it. */
	:where(.feature) :global(.feature__link) {
		margin-block-start: auto;
		padding-inline: 0;
		min-block-size: 2.75rem;
		display: inline-flex;
		align-items: center;
	}
</style>
