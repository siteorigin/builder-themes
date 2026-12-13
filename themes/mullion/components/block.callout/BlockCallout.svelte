<script>
	/**
	 * A callout hangs from a firm rule above it. A small mark in the quiet ink at the start, an
	 * optional label, a heading, a sentence or two and at most one action. The muted and dark tones give it a ground of its
	 * own.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		showIcon = true,
		icon = 'calendar',
		eyebrow = 'Availability',
		heading = 'Taking commissions from spring',
		headingLevel = 'h3',
		text = 'Send us a few lines about the site and your timing. We’ll suggest a date for a first visit.',
		actionLabel = '',
		actionLink = null,
		variant_layout = 'default',
		variant_tone = 'default',
		so_editing,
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
	const shown = $derived(has(eyebrow) || has(heading) || has(text) || (has(actionLabel) && has(actionLink)));
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div hidden={!shown && !so_editing} class={['callout', `callout--layout-${variant_layout}`, `callout--${ground}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if showIcon && has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
	.callout:where(:not([hidden])) {
		display: grid;
	}
	.callout {
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xs);
		width: 100%;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--callout-rule);
		--callout-rule: currentColor;
	}
	.callout:where(.callout--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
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
		opacity: 0.78;
	}
	.callout__eyebrow {
		grid-column: 2;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		opacity: 0.78;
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
		opacity: 0.78;
	}
	:where(.callout) :global(.callout__action) {
		max-width: 100%;
		margin-block-start: var(--so-space-sm);
	}

	/* In a narrow column, the mark can have its own row. */
	:where(.callout--layout-stack) :global(.callout__icon) {
		grid-row: auto;
		margin-inline-end: 0;
	}
	:where(.callout--layout-stack) .callout__eyebrow,
	:where(.callout--layout-stack) .callout__content {
		grid-column: 1 / -1;
	}
	:where(.callout--plain) :global(.callout__action) {
		color: inherit;
		outline-color: currentColor;
		border-color: color-mix(in srgb, currentColor 60%, transparent);
	}
</style>
