<script>
	/**
	 * Feature: a hairline above, then a picture (or a small icon in the link colour when there is none), a serif title,
	 * a quiet word or two of badge above it, a short description and an optional arrow link. On paper it is set apart
	 * by the rule alone; linen and deep give it a ground of its own. A block: it goes inside a column, a grid cell or a
	 * component's slot.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'sparkles',
		image = { src: null, alt: '' },
		title = 'Cashflow planning',
		headingLevel = 'h3',
		badge = 'Part of every plan',
		description = 'A year-by-year picture of what comes in and what goes out, so you can see whether your plans hold up.',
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
	:where(.feature) {
		--feature-rule: var(--so-color-border);
		--feature-mark: var(--so-color-brand);
		--feature-quiet: var(--so-color-muted);
	}
	.feature {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--feature-rule);
	}
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.feature--tone-muted) {
		--feature-rule: transparent;
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.feature--tone-inverse) {
		--feature-rule: transparent;
		--feature-mark: var(--so-color-accent);
		--feature-quiet: color-mix(in srgb, currentColor 80%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.feature) :global(.feature__image) {
		order: -2;
		width: 100%;
		aspect-ratio: 4 / 3;
		margin-block-end: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	:where(.feature) :global(.feature__icon) {
		order: -2;
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		color: var(--feature-mark);
	}
	.feature__title {
		max-width: 22em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The badge, a quiet label over the title, under the picture or icon. */
	.feature__badge {
		order: -1;
		color: var(--feature-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.feature__description {
		max-width: 34em;
		color: var(--feature-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.feature) :global(.feature__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
</style>
