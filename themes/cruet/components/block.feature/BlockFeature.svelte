<script>
	/**
	 * Feature, Cruet's plated dish: a hairline rectangle holding a 4:3 picture above the words or beside them on a paper mat (or a small olive-ruled icon
	 * when there is no picture), the title in the display face with its badge set beneath it as plain words in a ruled
	 * label, a short description, and a text link. Its tone is a modifier class (paper, soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'chef-hat',
		image = { src: null, alt: '' },
		title = 'Brown butter tart',
		headingLevel = 'h3',
		badge = 'Weekends',
		description = 'Set with a short, crisp crust and baked in the morning. The filling follows whatever fruit is best that week.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const hasCopy = $derived(has(title) || has(badge) || has(description) || (has(link) && has(linkLabel)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div hidden={!hasCopy && !has(image) && !so_editing} class={['feature', `feature--layout-${variant_layout}`, `feature--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<div class={['feature__mat', so_o?.mat]}>
			<div class="feature__frame">
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
			</div>
		</div>
	{:else if has(icon) && hasCopy}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	<div hidden={!hasCopy} class={['feature__content', so_o?.content]}>
		{#if has(title)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
		{/if}
		{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
		{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
		{#if has(link) && has(linkLabel)}
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
		{/if}
	</div>
</div>

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.feature) {
		--feature-edge: var(--so-color-border);
		--feature-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--feature-mark: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.feature--tone-inverse) {
		--feature-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--feature-mark: var(--so-color-accent);
	}
	.feature:where(:not([hidden])),
	.feature__content:where(:not([hidden])) {
		display: flex;
	}
	.feature {
		flex-direction: column;
		align-items: stretch;
		min-inline-size: 0;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid var(--feature-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.feature__content {
		flex: 1 1 auto;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
		gap: var(--so-space-sm);
	}
	/* The mat holds still when the picture zooms. Each look chooses its own paper margin. */
	.feature__mat {
		min-inline-size: 0;
		padding: var(--so-space-mat, var(--so-space-2xs));
		border: 1px solid var(--feature-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-background);
	}
	:where(.feature--tone-inverse) .feature__mat {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
	}
	.feature__frame {
		overflow: hidden;
	}
	:where(.feature__frame) :global(.feature__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* Wrap to one column when the card, wherever it is placed, gets too narrow for both. */
	.feature--layout-start,
	.feature--layout-end {
		align-items: center;
		column-gap: var(--so-space-lg);
	}
	.feature--layout-start {
		flex-flow: row wrap;
	}
	.feature--layout-end {
		flex-flow: row-reverse wrap;
	}
	:where(.feature--layout-start, .feature--layout-end) .feature__mat {
		flex: 2 1 min(100%, 13rem);
		align-self: center;
	}
	:where(.feature--layout-start, .feature--layout-end) .feature__content {
		flex: 3 1 min(100%, 17rem);
	}
	/* With no picture, an icon in a small ruled square keeps the card from being only words. */
	:where(.feature) :global(.feature__icon) {
		box-sizing: content-box;
		align-self: flex-start;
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
		color: var(--so-color-muted);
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
		max-inline-size: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	:where(.feature--tone-default) .feature__description {
		color: var(--so-color-text);
	}
	:where(.feature--tone-inverse) .feature__description,
	:where(.feature--tone-inverse) .feature__badge {
		color: var(--so-color-on-inverse);
	}
	/* The text link hangs flush with the words above it. */
	:where(.feature) :global(.feature__link) {
		margin-block-start: auto;
		padding-inline: 0;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		display: inline-flex;
		align-items: center;
	}
</style>
