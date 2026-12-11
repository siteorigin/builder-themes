<script>
	/**
	 * Callout box, Cruet's chef's note: a paper panel under a double rule, like a note printed at the foot of a menu. The
	 * icon sits in a narrow gutter beside the words; the eyebrow, heading, text and one button follow in a reading
	 * column. Its tone is a modifier class (a tinted panel, a soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'A note from the kitchen',
		headingLevel = 'h3',
		text = 'The soup follows the market, so ask what is simmering today. If something does not suit you, tell us and we will talk it through.',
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
	/* The panel: paper ground, a hairline on three sides and the masthead's double rule across the top. */
	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		padding: var(--so-space-lg);
		border: 1px solid var(--callout-edge);
		border-block-start: 3px double var(--callout-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--callout-ground);
		color: var(--callout-ink);
	}
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.callout) {
		--callout-ground: var(--so-color-surface);
		--callout-ink: var(--so-color-text);
		--callout-edge: var(--so-color-border);
		--callout-rule: var(--so-color-text);
		--callout-mark: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.callout--tone-muted) {
		--callout-ground: var(--so-color-surface-alt);
	}
	:where(.callout--tone-inverse) {
		--callout-ground: var(--so-color-inverse);
		--callout-ink: var(--so-color-on-inverse);
		--callout-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--callout-rule: var(--so-color-on-inverse);
		--callout-mark: var(--so-color-accent);
	}
	@media (min-width: 600px) {
		.callout {
			padding: var(--so-space-xl);
		}
	}
	/* The icon hangs in the gutter beside every line; with none, the gutter takes no room. */
	:where(.callout) :global(.callout__icon) {
		grid-column: 1;
		grid-row: 1 / span 2;
		inline-size: 1.5rem;
		block-size: 1.5rem;
		margin-inline-end: var(--so-space-md);
		margin-block-start: 0.1rem;
		color: var(--callout-mark);
	}
	.callout__eyebrow {
		grid-column: 2;
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--callout-mark);
	}
	:where(.callout--tone-default, .callout--tone-muted) .callout__eyebrow {
		color: var(--so-color-muted);
	}
	.callout__content {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	.callout__heading {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.callout__text {
		margin: 0;
		max-inline-size: 60ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	.callout__action {
		margin-block-start: var(--so-space-2xs);
	}
</style>
