<script>
	/**
	 * A quiet notice: a one-pixel hairline above, a small label (the icon and the eyebrow, in the link colour), a serif
	 * heading, a sentence or two and an optional arrow link. Never a tinted box with a thick bar down its edge: on the
	 * page's own ground it is set apart by the rule alone; the linen and deep tones give it a ground of its own instead.
	 * A block: it goes inside a column, a grid cell or a component's slot.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = 'Good to know',
		heading = 'The first conversation is on us',
		headingLevel = 'h3',
		text = 'An hour and a half, at our office or by video. You leave with a clear view of where you stand, whether or not we work together.',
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
	{#if has(icon) || has(eyebrow)}
		<div class="callout__label">
			{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
		</div>
	{/if}
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:where(.callout) {
		--callout-rule: var(--so-color-border);
		--callout-mark: var(--so-color-brand);
		--callout-quiet: var(--so-color-muted);
	}
	.callout {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--callout-rule);
	}
	/* Linen and deep give the notice a ground of its own, so it keeps its words off the ground's edges. */
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.callout--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.callout--tone-muted) {
		--callout-rule: transparent;
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.callout--tone-inverse) {
		--callout-rule: transparent;
		--callout-mark: var(--so-color-accent);
		--callout-quiet: color-mix(in srgb, currentColor 80%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout__label {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		color: var(--callout-mark);
	}
	:where(.callout__label) :global(.callout__icon) {
		flex: none;
		font-size: var(--so-text-body-size);
	}
	.callout__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.callout__heading {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.callout__text {
		max-width: 34em;
		color: var(--callout-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* The arrow link's own row is a full target; its height stands in for the space above it. */
	:where(.callout__content) :global(.callout__action) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
</style>
