<script>
	/**
	 * Callout box, Solway's note: a line icon, an optional eyebrow, a heading, a sentence or two and an
	 * optional button, set apart as one card with a hairline. It has nothing around it for the column, slot or design it
	 * is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		showIcon = true,
		icon = 'info',
		eyebrow = '',
		heading = 'Before your first visit',
		headingLevel = 'h3',
		text = 'Arrive five minutes early and bring any letters or notes you would like us to see.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'above',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const action = $derived(has(actionLabel) && has(actionLink));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(heading) || has(eyebrow) || has(text) || action || so_editing}
<div class={['callout', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if showIcon && has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	<div class={['callout__content', so_o?.content]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
		{#if action}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</div>
{/if}

<style>
	/* The card: white on the page with a hairline and no shadow (the appointment panel is the one lifted surface), soft as a
	   tint, dark as the site's dark ground. */
	.callout {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: start;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid color-mix(in srgb, var(--so-color-border) 85%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.callout:where(.callout--tone-muted) {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.callout:where(.callout--tone-inverse) {
		border-color: transparent;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.callout:where(.callout--layout-beside) {
		flex-flow: row wrap;
		justify-content: start;
	}
	:where(.callout--layout-beside) .callout__content {
		flex: 1 1 min(100%, 11rem);
	}
	/* A line icon in the brand colour, the same mark wherever practical facts are listed. */
	:where(.callout) > :global(.callout__icon) {
		flex: none;
		max-width: 100%;
		width: 1.75rem;
		height: auto;
		aspect-ratio: 1;
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) > :global(.callout__icon) {
		color: var(--so-color-accent);
	}
	.callout__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-accent);
	}
	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		max-width: 100%;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.callout__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.callout--tone-inverse) .callout__text {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-sm);
	}
</style>
