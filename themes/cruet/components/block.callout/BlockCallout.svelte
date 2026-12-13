<script>
	/**
	 * Callout box, Cruet's chef's note: a paper panel under a double rule, like a note printed at the foot of a menu. The
	 * icon sits in a narrow gutter or above the words. A kitchen note can carry its own list of facts or prices,
	 * with the same inks as the note. A button beside the note drops below it on narrow cards.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'A note from the kitchen',
		headingLevel = 'h3',
		text = 'Our soup changes with the market. Ask us about today’s pot or talk to us about ingredients before you order.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		details = [],
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasWords = $derived(has(eyebrow) || has(heading) || has(text) || has(details));
	const show = $derived(hasWords || (has(actionLabel) && has(actionLink)) || so_editing);

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div
	class={['callout', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger} hidden={!show}
>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	<div class={['callout__content', so_o?.content]}>
		{#if hasWords || so_editing}
			<div class={['callout__note', so_o?.note]}>
				{#if has(eyebrow)}
					<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
				{#if has(details)}
					<SoRichText data-so-text={so_text?.('details')} value={details} class={['callout__details', so_o?.details]} />
				{/if}
			</div>
		{/if}
		{#if has(actionLabel) && has(actionLink)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</div>

<style>
	/* The note keeps its double rule on every stock. The icon can wrap above a very narrow note. */
	.callout:where(:not([hidden])) {
		display: flex;
	}
	.callout {
		--callout-mark: var(--so-color-olive, var(--so-color-muted));
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-sm) var(--so-space-md);
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-block-start: 3px double currentColor;
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.callout:where(.callout--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		--callout-mark: var(--so-color-accent);
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		border-block-start-color: currentColor;
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.callout--layout-stacked {
		flex-direction: column;
		align-items: stretch;
	}
	:where(.callout) :global(.callout__icon) {
		flex: none;
		inline-size: 1.5rem;
		block-size: 1.5rem;
		color: var(--callout-mark);
	}
	.callout__content,
	.callout__note {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	.callout__content {
		align-items: flex-start;
		flex: 1 1 min(100%, 12rem);
	}
	:where(.callout--layout-stacked) .callout__content {
		flex-basis: auto;
	}
	.callout__note {
		inline-size: 100%;
	}
	:where(.callout__note) :global(.callout__details) {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	:where(.callout--layout-strip) .callout__content {
		flex-flow: row wrap;
		align-items: center;
		column-gap: var(--so-space-lg);
	}
	:where(.callout--layout-strip) .callout__note {
		flex: 1 1 min(100%, 24rem);
	}
	.callout__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-on-inverse);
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
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	:where(.callout) :global(.callout__action) {
		max-inline-size: 100%;
		min-block-size: 44px;
		overflow-wrap: anywhere;
	}
</style>
