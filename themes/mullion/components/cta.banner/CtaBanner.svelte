<script>
	/**
	 * A closing line on the same ground as the work, with a fine rule above it. At full width
	 * the invitation and actions share a row. A short close below one project can use
	 * a smaller title and a pair of text links.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Commissions',
		heading = 'Planning a house, a room or a series?',
		headingLevel = 'h2',
		lead = 'Tell us about the place and the timing. We reply within two working days.',
		showRule = true,
		buttonStyle = 'primary',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const linked = $derived((has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
</script>

<section
	hidden={!hasCopy && !linked && !so_editing}
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div data-ruled={showRule || undefined} class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance={buttonStyle === 'text' ? 'text' : buttonStyle === 'secondary' ? 'secondary' : 'primary'} class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.cta {
		--cta-rule: color-mix(in srgb, currentColor 20%, transparent);
		padding-block: var(--nested-band, var(--so-space-3xl));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(.cta--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta:where(.cta--layout-compact) {
		padding-block: var(--nested-band, var(--so-space-xl));
	}
	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The band under the fine rule stacks on a phone. */
	.cta__panel {
		--cta-split: 7;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.cta__panel:where([data-ruled]) {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--cta-rule);
	}
	:where(.cta--layout-compact) .cta__panel {
		row-gap: var(--so-space-sm);
	}
	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		opacity: 0.78;
	}
	.cta__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.cta--layout-compact) .cta__heading {
		max-width: 22em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.cta__lead {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		opacity: 0.78;
	}
	:where(.cta__heading) + .cta__lead {
		margin-block-start: var(--so-space-sm);
	}
	.cta__actions {
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/* An action without a destination can still be filled in on the canvas. */
	.cta__actions:where(:not(:has(:global(.so-btn)))) {
		display: none;
	}
	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.cta__actions) :global(.so-btn--text) {
		min-height: 44px;
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}

	/* The two sides share the available space after the gutter. If either would
	   become too narrow, they wrap, each taking a full line. */
	@media (min-width: 768px) {
		:where(.cta:not(.cta--layout-start)) .cta__panel {
			flex-flow: row wrap;
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.cta--layout-compact) .cta__panel {
			align-items: center;
		}
		:where(.cta:not(.cta--layout-start)) .cta__copy {
			flex: 1 1 max(min(100%, 17rem), calc((100% - var(--so-grid-gutter)) * var(--cta-split) / 12));
		}
		:where(.cta:not(.cta--layout-start)) .cta__actions {
			flex: 1 1 max(min(100%, 13rem), calc((100% - var(--so-grid-gutter)) * (12 - var(--cta-split)) / 12));
		}
		:where(.cta:not(.cta--layout-start) .cta__copy) + .cta__actions {
			justify-content: end;
		}
	}
</style>
