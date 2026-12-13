<script>
	/**
	 * Callout, Bramwell: a ruled note. A square-cornered panel with a rule at the side
	 * or above. The icon sits beside the first line of text, or above the copy in a narrow column.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'Before we talk',
		headingLevel = 'h3',
		text = 'Bring a decision you’re weighing up. We’ll set out the options and agree which questions to answer first.',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
		variant_tone = 'default',
		variant_rule = 'side',
		accentRule,
		markColor = 'var(--so-color-accent)',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const accent = $derived(accentRule ?? (variant_tone === 'inverse'));
	const showAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(text));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasCopy || showAction || so_editing}
<div
	class={['callout', `callout--tone-${variant_tone}`, `callout--rule-${variant_rule}`, so_o?.root, className]}
	style:--callout-rule={accent ? markColor : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['callout__row', so_o?.row, has(icon) && hasCopy && 'callout__row--icon']}>
		{#if has(icon) && hasCopy}
			<span class="callout__mark"><SoIcon name={icon} class={['callout__icon', so_o?.icon]} /></span>
		{/if}
		<div class={['callout__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
			{#if showAction}
				<SoLink link={actionLink} appearance={actionStyle} class={['callout__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
			{/if}
		</div>
	</div>
</div>
{/if}

<style>
	.callout {
		--callout-ink: var(--so-color-brand);
		container: note / inline-size;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		padding: var(--so-space-md) min(8%, var(--so-space-lg));
		border: var(--so-border-default);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.callout:where(.callout--tone-muted) {
		--callout-ink: var(--so-color-text);
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		--callout-ink: var(--so-color-on-inverse);
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.callout:where(.callout--rule-side) {
		border-inline-start: 2px solid var(--callout-rule, var(--callout-ink));
		border-start-end-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	.callout:where(.callout--rule-top) {
		border-block-start: 2px solid var(--callout-rule, var(--callout-ink));
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	.callout__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	@container note (min-width: 16rem) {
		.callout__row:where(.callout__row--icon) {
			grid-template-columns: auto minmax(0, 1fr);
		}
	}
	.callout__eyebrow {
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}

	/* One line of the heading tall, so the icon sits level with its first line. */
	.callout__mark {
		display: flex;
		align-items: center;
		height: calc(var(--so-text-lead-size) * var(--so-text-h3-line-height));
		color: var(--so-color-brand);
		font-size: var(--so-text-lead-size);
	}
	:where(.callout--tone-inverse) .callout__mark {
		color: var(--so-color-accent);
	}
	:where(.callout__mark) :global(.callout__icon) {
		flex: none;
	}
	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-xs);
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.callout__text {
		max-width: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.callout--tone-inverse) .callout__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.callout__content) :global(.callout__action) {
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	:where(.callout__content) :global(.callout__action:where(:only-child)) {
		margin-block-start: 0;
	}
	/* In a narrow box the button takes the whole line. */
	@container note (width < 480px) {
		:where(.callout__content) :global(.callout__action:where(:not(.so-btn--text))) {
			width: 100%;
		}
	}
</style>
