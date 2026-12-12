<script>
	/**
	 * Callout: a tinted box that sets one note apart from the text around it. An icon heads a thin rule down the gutter
	 * beside the heading, text and button; an eyebrow, when there is one, sits above them in the text's column.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'A short heading',
		headingLevel = 'h3',
		text = 'A sentence or two about the note, offer or next step.',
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
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	<div class={['callout__gutter', so_o?.icon]}>
		{#if has(icon)}
			<div class="callout__icon-line"><SoIcon name={icon} class="callout__icon" /></div>
		{/if}
		<div class="callout__rail"></div>
	</div>
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={['callout__content', so_o?.content]}>
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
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
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		color: var(--so-color-text);
	}
	/* In a box taller than its content the eyebrow stays on its heading, and the rail runs on down to the foot. */
	.callout:where(:has(> .callout__eyebrow)) {
		grid-template-rows: auto 1fr;
	}
	.callout:where(.callout--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout__eyebrow {
		grid-column: 2;
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-accent);
	}

	.callout__gutter {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-2xs);
		color: var(--so-color-brand);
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
		width: 1px;
		margin-block-end: var(--so-space-2xs);
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, currentColor 18%, transparent);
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
		color: var(--so-color-muted);
	}
	:where(.callout--tone-inverse) .callout__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-md);
	}
	/* In a narrow box the button takes the whole line. */
	@container (width < 480px) {
		:where(.callout__content) :global(.callout__action) {
			width: 100%;
		}
	}
</style>
