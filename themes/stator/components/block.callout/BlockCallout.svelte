<script>
	/**
	 * Callout box, plain: an icon, an optional eyebrow, a heading, a sentence or two and an optional button, set apart
	 * as one note. Its tone is a modifier class for the theme to design, and it has nothing around it for the column,
	 * slot or design it is placed in. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = 'Note',
		heading = 'Reviews stay with the task',
		headingLevel = 'h3',
		text = 'Comments and approvals are kept on the task itself, so the history is still there when someone new picks it up.',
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
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:where(.callout) {
		--callout-tint: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-background));
	}
	:where(.callout) {
		--callout-muted: var(--so-color-muted);
		--callout-line: var(--so-color-border);
		--callout-mark: currentColor; /* a mark, not an action: ink on light */
		--callout-rule: var(--so-color-text);
	}
	:where(.callout--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.callout--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--callout-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
		--callout-tint: var(--so-color-surface-alt);
	}
	:where(.callout--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--callout-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--callout-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--callout-mark: var(--so-color-accent);
		--callout-rule: var(--so-color-on-inverse);
		--callout-tint: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
	}

	.callout {
		padding-block: var(--so-space-section);
	}
	.callout__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		min-width: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--callout-line);
		border-radius: var(--so-radius-lg);
		background-color: var(--callout-tint);
	}
	:where(.callout) :global(.callout__icon) {
		grid-row: 1 / span 2;
		grid-column: 1;
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		color: var(--callout-mark);
	}
	/* Without an icon the words take the whole width. */
	:where(.callout:not(:has(> :global(.callout__icon)))) > * {
		grid-column: 1 / -1;
	}
	.callout__eyebrow {
		grid-column: 2;
		margin-block-end: var(--so-space-2xs);
		color: var(--callout-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.callout__content {
		grid-column: 2;
		display: grid;
		justify-items: start;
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
		max-width: 38em;
		color: var(--callout-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-xs);
	}
</style>
