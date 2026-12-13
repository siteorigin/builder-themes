<script>
	/** A compact note or a next step in a longer product guide. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = 'Note',
		heading = 'Reviews stay with the task',
		headingLevel = 'h3',
		text = 'Open a task to see the first draft, the comments and who approved the change.',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const showAction = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const showCopy = $derived(has(eyebrow) || has(heading) || has(text));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if so_editing || showAction || has(heading) || has(text)}
<div
	class={['callout', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	<div class={['callout__content', so_o?.content]}>
		{#if showCopy}
			<div class="callout__copy">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			</div>
		{/if}
		{#if showAction}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</div>
{/if}

<style>
	:where(.callout) {
		--callout-muted: var(--so-color-muted);
		--callout-line: var(--so-color-border);
		--callout-mark: var(--so-color-brand);
		color: var(--so-color-text);
		background-color: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	:where(.callout--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--callout-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
		--callout-mark: currentColor;
	}
	:where(.callout--tone-inverse) {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
		--callout-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--callout-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--callout-mark: var(--so-color-accent);
	}
	.callout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		gap: var(--so-space-md);
		align-items: start;
		min-width: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--callout-line);
		border-radius: var(--so-radius-lg);
	}
	.callout:where(:has(> :global(.callout__icon))) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	:where(.callout) :global(.callout__icon) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		color: var(--callout-mark);
	}
	.callout__eyebrow {
		color: var(--callout-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.callout__content,
	.callout__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-xs);
		width: 100%;
		min-width: 0;
	}
	.callout__content {
		gap: var(--so-space-md);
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
		min-width: min(100%, 2.75rem);
		max-width: 100%;
		min-height: max(44px, 2.75rem);
	}
	@container (min-width: 36rem) {
		:where(.callout--layout-beside) .callout__content:where(:has(> .callout__copy:not(:only-child))) {
			grid-template-columns: minmax(0, 1fr) fit-content(40%);
			align-items: center;
		}
	}
</style>
