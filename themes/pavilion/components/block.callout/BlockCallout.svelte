<script>
	/**
	 * Callout: one note set apart on a hairline panel: a plain brand icon, an optional eyebrow, a heading, a sentence or
	 * two and one primary action. By default the icon sits beside the words, so the heading and text
	 * share one start edge. Its tone paints the panel's own ground; nothing sits around it for the column or slot it is in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'Good to know',
		headingLevel = 'h3',
		text = 'The side entrance on Cedar Lane stays open until the last person leaves. Ring the bell if you would like a hand with the door.',
		actionLabel = '',
		actionLink = null,
		edgeColor = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIcon = $derived(has(icon));
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasCopy = $derived(has(heading) || has(text) || hasAction);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasCopy || has(eyebrow) || so_editing}
<div
	class={['callout', hasIcon && 'callout--icon', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]}
	style:--callout-edge={variant_layout === 'marked' && edgeColor ? edgeColor : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasIcon}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if hasCopy}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if hasAction}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>
{/if}

<style>
	.callout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-md);
		min-width: 0;
		overflow-wrap: anywhere;
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.callout:where(.callout--icon:not(.callout--layout-stacked)) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	.callout:where(.callout--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-tinted) {
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.callout:where(.callout--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.callout:where(.callout--layout-marked) {
		border-inline-start: var(--so-space-xs) solid var(--callout-edge, var(--so-color-brand));
	}

	/* The icon stands in the first column over the eyebrow and heading; everything else keeps the second. */
	:where(.callout) :global(.callout__icon) {
		grid-column: 1;
		width: 1.75rem;
		height: 1.75rem;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.callout:not(.callout--layout-stacked)) :global(.callout__icon) {
		grid-row: 1 / span 2;
	}
	:where(.callout--icon:not(.callout--layout-stacked)) > :is(.callout__eyebrow, .callout__content) {
		grid-column: 2;
	}
	.callout__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.callout__content {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.callout__text {
		max-width: 36em;
	}
	:where(.callout--tone-default, .callout--tone-muted, .callout--tone-tinted) .callout__text {
		color: var(--so-color-muted);
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-2xs);
	}
</style>
