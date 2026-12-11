<script>
	/**
	 * Callout, Bramwell: a ruled note. A square-cornered panel with a 2px rule down its start edge (brand, or gold on
	 * the dark tone), the icon level with the heading's first line, then eyebrow, heading, text and one button, so it
	 * reads as a margin note in a report rather than a banner.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'Your first conversation is free of charge',
		headingLevel = 'h3',
		text = 'Tell us where the business is now and what you want to change. We will say plainly whether and how we can help.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', `callout--tone-${variant_tone}`, has(icon) && 'callout--icon', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}
		<span class="callout__mark"><SoIcon name={icon} class={['callout__icon', so_o?.icon]} /></span>
	{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* The icon takes the first column beside the eyebrow and the content, which share the last. */
	.callout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xs) var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-md) var(--so-space-lg);
		border: var(--so-border-default);
		border-inline-start: 2px solid var(--so-color-brand);
		border-start-end-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.callout:where(.callout--icon) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	.callout:where(.callout--tone-muted) {
		border-color: transparent;
		border-inline-start-color: var(--so-color-text);
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		border-inline-start-color: var(--so-color-accent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout__eyebrow,
	.callout__content {
		grid-column: -2 / -1;
		min-width: 0;
	}
	.callout__eyebrow {
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}

	/* One line of the heading tall, so the icon sits level with its first line. */
	.callout__mark {
		display: flex;
		align-items: center;
		grid-column: 1;
		grid-row: 1 / span 2;
		height: calc(var(--so-text-lead-size) * var(--so-text-h3-line-height));
		color: var(--so-color-brand);
		font-size: var(--so-text-lead-size);
	}
	:where(.callout--tone-inverse) .callout__mark {
		color: var(--so-color-accent);
	}
	:where(.callout__mark) :global(.callout__icon) {
		flex: none;
	}
	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.callout__text {
		max-width: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.callout--tone-inverse) .callout__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-xs);
	}
	/* In a narrow box the button takes the whole line. */
	@container (width < 480px) {
		:where(.callout__content) :global(.callout__action) {
			width: 100%;
		}
	}
</style>
