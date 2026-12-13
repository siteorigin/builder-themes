<script>
	/**
	 * Callout box: an icon, an optional eyebrow, a heading, a sentence or two and an optional button, set apart
	 * as one note. It has nothing around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'Need to change a visit?',
		headingLevel = 'h3',
		text = 'Call with the name on the booking and the day we were due to come.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const action = $derived(has(actionLabel) && (so_editing || actionLink?.href));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', `callout--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading) || has(text) || action}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if action}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	/*
	 * Purlin's note: a squared box with a 4px bar on its start edge, for the thing a reader must not miss (a service
	 * area, a booking rule, an emergency number). The light card takes a brand bar. The soft and dark tones take the
	 * amber one. The icon sits at the start, the heading and words beside it, one action under them.
	 */
	.callout { --callout-edge: var(--so-color-brand); background-color: var(--so-color-surface); color: var(--so-color-text); }
	.callout:where(.callout--tone-muted) { --callout-edge: var(--so-color-accent); background-color: var(--so-color-surface-alt); }
	.callout:where(.callout--tone-inverse) { --callout-edge: var(--so-color-accent); background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	.callout:where(.callout--tone-brand) { --callout-edge: var(--so-color-brand-mark, var(--so-color-accent)); background-color: var(--so-color-brand); color: var(--so-color-on-brand); }

	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-2xs) 0;
		min-width: 0;
		padding: clamp(var(--so-space-md), 4vw, var(--so-space-lg));
		border: 1px solid var(--so-color-border);
		border-inline-start: 4px solid var(--callout-edge, var(--so-color-brand));
		border-radius: var(--so-radius-sm);
	}
	/* Placed straight on a page, the note lines up with the page's container; inside a column it fills the column. */
	.callout { margin-block: var(--so-space-xl); margin-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2)); }
	.callout:where(:global(.split__primary > *, .split__secondary > *, .section__container > *, .docket__work > *, .docket__details > *)) { margin: 0; }
	.callout--tone-inverse { border-color: color-mix(in srgb, currentColor 24%, transparent); border-inline-start-color: var(--callout-edge); }
	:where(.callout) :global(.callout__icon) { grid-column: 1; grid-row: 1 / span 2; width: 1.5rem; height: 1.5rem; margin-inline-end: clamp(var(--so-space-sm), 3vw, var(--so-space-md)); color: var(--so-color-brand); }
	:where(.callout--tone-brand) :global(.callout__icon), :where(.callout--tone-inverse) :global(.callout__icon), :where(.callout--tone-muted) :global(.callout__icon) { color: currentColor; }
	.callout__eyebrow {
		grid-column: 2;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) .callout__eyebrow { color: var(--so-color-on-inverse); }
	:where(.callout--tone-brand) .callout__eyebrow { color: var(--so-color-on-brand); }
	.callout__content { grid-column: 2; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; gap: var(--so-space-xs); min-width: 0; }
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.callout__text { max-width: 40em; line-height: var(--so-text-body-line-height); }
	:where(.callout) :global(.callout__action) { margin-block-start: var(--so-space-xs); }
</style>
