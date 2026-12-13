<script>
	/**
	 * Callout: a note set apart by a heavy ink rule across its top, with no box on paper. An icon heads a rule down the
	 * gutter beside the display-type heading, text and button; an eyebrow, when there is one, sits above them. The other tones set the note on its own ground.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'calendar',
		eyebrow = '',
		heading = 'A first call is free',
		headingLevel = 'h3',
		text = 'Tell us what you are making and when it has to ship. We will say whether we are the right studio, and if not, who might be.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_action = 'primary',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const appearance = $derived(variant_action === 'secondary' ? 'secondary' : variant_action === 'text' ? 'text' : 'primary');
	const hasContent = $derived(has(heading) || has(text) || (has(actionLabel) && (has(actionLink) || so_editing === true)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', variant_tone !== 'default' && `callout--tone-${variant_tone}`, so_o?.root, className]} hidden={!hasContent && !has(eyebrow) && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	<div class={['callout__gutter', so_o?.icon]}>
		{#if has(icon)}
			<div class="callout__icon-line"><SoIcon name={icon} class="callout__icon" /></div>
		{/if}
		<div class="callout__rail"></div>
	</div>
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={['callout__content', so_o?.content]} hidden={!hasContent}>
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} {appearance} class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* Two columns at every width: the gutter, and the eyebrow over the content. */
	.callout {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--so-space-xs) var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.callout:where(.callout--tone-muted, .callout--tone-inverse, .callout--tone-tint) {
		padding: var(--so-space-lg);
		border-block-start: 0;
	}
	.callout:where(.callout--tone-tint) {
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		color: var(--so-color-text);
	}
	.callout:where(.callout--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.callout:where(.callout--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout__eyebrow {
		grid-column: 2;
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-accent);
	}

	.callout__gutter {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-2xs);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.callout--tone-inverse) .callout__gutter {
		color: var(--so-color-accent);
	}
	/* One line of the heading tall, so the icon sits level with its first line. */
	.callout__icon-line {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.callout__rail {
		flex-grow: 1;
		width: var(--so-space-rule, 2px);
		margin-block-end: var(--so-space-2xs);
		background: currentColor;
	}

	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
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
		max-width: 30em;
		color: var(--so-surface-ink, var(--so-color-muted));
		text-wrap: pretty;
	}
	:where(.callout--tone-inverse) .callout__text {
		color: var(--so-color-on-inverse);
	}
	:where(.callout__content) :global(.callout__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-md);
	}
	.callout:where([hidden]),
	.callout__content:where([hidden]) {
		display: none;
	}
	/* In a narrow box the button takes the whole line. */
	@container (width < 480px) {
		:where(.callout__content) :global(.callout__action:where(:not(.so-btn--text))) {
			width: 100%;
		}
	}
</style>
