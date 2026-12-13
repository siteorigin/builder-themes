<script>
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'door-open',
		image = { src: null, alt: '' },
		title = 'A door to the garden',
		headingLevel = 'h3',
		badge = 'Step-free',
		description = 'Follow the level path from the car park to the terrace. The room has its own door onto the garden.',
		linkLabel = '',
		link = null,
		showWhole = false,
		variant_layout = 'above',
		variant_tone = 'default',
		so_text,
		so_editing = false,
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
	const linked = $derived(has(linkLabel) && (has(link) || so_editing));
	const hasCopy = $derived(has(title) || has(badge) || has(description) || linked);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasCopy || has(image) || so_editing}
	<div class={['feature', variant_layout === 'beside' && has(image) && hasCopy && 'feature--beside', variant_tone === 'plain' ? 'feature--plain' : `feature--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(image)}
			<div class={['feature__frame', showWhole && 'feature__frame--whole']}>
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
			</div>
		{:else if has(icon)}
			<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
		{/if}
		{#if hasCopy}
			<div class={['feature__content', so_o?.content]}>
				{#if has(title)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
				{/if}
				{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
				{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
				{#if linked}
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.feature {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		margin: 0;
		--feature-rule: var(--so-color-border);
		--feature-muted: var(--so-color-muted);
		--feature-accent: var(--so-color-brand);
	}
	.feature:where(.feature--plain) {
		--feature-rule: color-mix(in srgb, currentColor 26%, transparent);
		--feature-muted: currentColor;
		--feature-accent: currentColor;
		color: inherit;
	}
	.feature:where(.feature--tone-default) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--feature-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-muted) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--feature-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.feature:where(.feature--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--feature-accent: var(--so-color-accent);
	}

	.feature:where(.feature--beside) {
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--so-space-lg);
	}
	.feature__frame {
		width: 100%;
		min-width: 0;
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	.feature__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 100%;
	}
	:where(.feature--beside) .feature__frame {
		flex: 1 1 14rem;
	}
	:where(.feature--beside) .feature__content {
		flex: 1.5 1 16rem;
	}
	:where(.feature__frame) :global(.feature__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.feature__frame--whole) :global(.feature__image) {
		object-fit: contain;
	}
	:where(.feature) :global(.feature__icon) {
		width: 1.75rem;
		height: 1.75rem;
		color: var(--feature-accent);
	}
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* A small ruled label sits between the title and the description. */
	.feature__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid var(--feature-rule);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--feature-muted);
	}
	.feature__description {
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--feature-muted);
	}
	:where(.feature__content) :global(.feature__link) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		min-width: min(100%, 44px);
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
</style>
