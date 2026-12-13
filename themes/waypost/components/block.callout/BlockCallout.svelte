<script>
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'Arriving after eight?',
		headingLevel = 'h3',
		text = 'Tell us when you expect to arrive so we can arrange a late key handover.',
		actionLabel = '',
		actionLink = null,
		customLine = false,
		lineColour = 'var(--so-color-brand)',
		variant_layout = 'stack',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(heading) || has(text) || actionShown || so_editing}
	<div
		class={['callout', variant_layout === 'beside' && has(icon) && 'callout--beside', `callout--tone-${variant_tone}`, so_o?.root, className]}
		style:--callout-line={customLine ? lineColour : undefined}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
		<div class={['callout__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if actionShown}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.callout {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-inline-start: 3px solid var(--callout-line, var(--so-color-brand));
		border-radius: var(--so-radius-sm);
		color: var(--so-color-text);
	}
	/* Tinted: the sand of Waypost's fact surfaces, with ink on it and nothing quieter. */
	.callout:where(.callout--tone-default) {
		background: var(--so-color-sand, var(--so-color-surface-alt));
	}
	.callout:where(.callout--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		border-inline-start-color: var(--callout-line, var(--so-color-accent));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.callout:where(.callout--beside) {
		flex-direction: row;
		flex-wrap: wrap;
	}
	:where(.callout--beside) .callout__content {
		flex: 1 1 13rem;
	}
	:where(.callout) :global(.callout__icon) {
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) :global(.callout__icon) {
		color: var(--so-color-accent);
	}
	.callout__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.callout__heading {
		max-width: 24ch;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.callout__text {
		max-width: 40em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-2xs);
	}
</style>
