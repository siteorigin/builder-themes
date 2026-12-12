<script>
	/**
	 * Callout: one note set apart by a firm rule above it, not a box. A small mark in the quiet ink at the start, an
	 * optional label, a heading, a sentence or two and at most one action. The muted and dark tones give it a ground of its
	 * own.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'calendar',
		eyebrow = 'Availability',
		heading = 'Taking commissions from spring',
		headingLevel = 'h3',
		text = 'Every project starts with a conversation. Tell us about the place and the timing, and we will reply within two working days.',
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
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', `callout--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xs);
		width: 100%;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--callout-rule);
		--callout-quiet: color-mix(in srgb, currentColor 70%, transparent);
		--callout-rule: currentColor;
	}
	.callout:where(.callout--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		--callout-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--callout-rule: var(--so-color-on-inverse);
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The mark sits on the first line of the note, in the quiet ink: a label, not an ornament. */
	:where(.callout) :global(.callout__icon) {
		grid-row: 1 / span 2;
		width: 1.25em;
		height: 1.25em;
		margin-inline-end: var(--so-space-md);
		color: var(--callout-quiet);
	}
	.callout__eyebrow {
		grid-column: 2;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--callout-quiet);
	}
	.callout__content {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.callout__heading {
		max-width: 28em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.callout__text {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--callout-quiet);
	}
	:where(.callout) :global(.callout__action) {
		margin-block-start: var(--so-space-sm);
	}
</style>
