<script>
	/**
	 * Callout, Octavo: a ruled note.
	 * The one strong move: a note is a column of type hung from one rule, with a small icon and kicker above a sans
	 * heading and a serif sentence or two and no box around it; the Soft background and Dark tones are the only ones
	 * that paint a ground. It has nothing around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		showIcon = true,
		icon = 'info',
		eyebrow = '',
		heading = 'A note on corrections',
		headingLevel = 'h3',
		text = 'If we get something wrong, we say so in the next issue and add a dated line to the essay itself.',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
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
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(eyebrow) || has(heading) || has(text) || action || so_editing}
	<div class={['callout', `callout--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if showIcon && has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading) || has(text) || action}
			<div class={['callout__content', so_o?.content]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * Each tone paints its ground from the core tokens, so the base stylesheet's link and button colours for that ground
	 * hold. The plain tone's is the page's own, so on a page it shows nothing but its rule; Soft background and Dark add padding.
	 */
	:where(.callout--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.callout--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.callout--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid currentColor;
	}
	.callout:where(.callout--tone-muted, .callout--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start-color: transparent;
	}
	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	:where(.callout) :global(.callout__icon) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.callout__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.callout__text {
		max-inline-size: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	:where(.callout__content) :global(.callout__action) {
		max-inline-size: 100%;
		min-block-size: 2.75rem;
		margin-block-start: var(--so-space-xs);
	}
</style>
