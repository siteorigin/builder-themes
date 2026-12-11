<script>
	/**
	 * Feature, Bramwell: a hanging-rule item. Without a box, one ink hairline runs over the picture or icon, the title
	 * (with its badge as a small square tag on the same line), a muted description and a text link, so a few sit side by
	 * side as ruled columns rather than as cards. The muted and dark tones become flat panels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'file-text',
		image = { src: null, alt: '' },
		title = 'Written scope and fixed fee',
		headingLevel = 'h3',
		badge = 'Fixed fee',
		description = 'After the first conversation we send a one-page scope, the fee and the timetable, so you know what you are agreeing to before work starts.',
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
	{#if has(title) || has(badge)}
		<div class="feature__head">
			{#if has(title)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
			{/if}
			{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
		</div>
	{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(link) && has(linkLabel)}
		<div class="feature__foot">
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		</div>
	{/if}
</div>

<style>
	/* Open by default: a rule and padding, no ground. Muted and dark are flat panels with the rule left off. */
	.feature {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-text);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		border-block-start: 0;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		border-block-start: 0;
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.feature) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		margin-block-end: var(--so-space-2xs);
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	@container (min-width: 720px) {
		:where(.feature) :global(.feature__image) {
			aspect-ratio: 21 / 9;
		}
	}
	:where(.feature) :global(.feature__icon) {
		width: 24px;
		height: 24px;
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) :global(.feature__icon) {
		color: var(--so-color-accent);
	}

	.feature__head {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.feature__title {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* A small square tag beside the title, wrapping under it when the line is short. */
	.feature__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
		border-radius: var(--so-radius-sm);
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
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* Pinned to the foot, so the links in a row of items line up; a 44px target that takes no more room than its line. */
	.feature__foot {
		margin-block-start: auto;
		padding-block-start: var(--so-space-xs);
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
