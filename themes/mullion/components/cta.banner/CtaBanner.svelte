<script>
	/**
	 * Call to action, Mullion's ruled band: no panel, no fill, just a hairline across the page ground, then a title-size line, a
	 * short sentence and one action set between them, the way a wall text closes a room. From tablet up the words take
	 * the first seven columns of the grid and the actions sit at the end of the same row; stacked on a phone, and in the
	 * stacked layout, everything starts on one edge. The Panel part is the band under the hairline.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Commissions',
		heading = 'Planning a house, a room or a series?',
		headingLevel = 'h2',
		lead = 'Tell us about the place and the timing. We reply within two working days.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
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
</script>

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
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
		--cta-muted: var(--so-color-muted);
		padding-block: var(--so-space-3xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(.cta--tone-inverse) {
		--cta-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Panel part: the band under a hairline, a column on a phone and the site grid from tablet up. */
	.cta__panel {
		--cta-split: 7;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl) var(--so-space-lg);
		border-block-start: 1px solid var(--cta-rule);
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
		color: var(--cta-muted);
	}
	.cta__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.cta__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--cta-muted);
	}
	.cta__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.cta__actions) :global(.cta__link:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}

	@media (min-width: 768px) {
		.cta__panel {
			--cta-columns: max(2, var(--so-grid-columns));
			--cta-span: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-split) / 12)), 1);
			--cta-line: calc(var(--cta-span) + 1);
		}
		:where(.cta:not(.cta--layout-start)) .cta__panel {
			display: grid;
			grid-template-columns: repeat(var(--cta-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.cta:not(.cta--layout-start)) .cta__copy {
			grid-column: 1 / var(--cta-line);
		}
		:where(.cta:not(.cta--layout-start)) .cta__actions {
			grid-column: var(--cta-line) / -1;
			justify-content: end;
		}
		/* With no words beside them, the actions start the row. */
		:where(.cta__panel:not(:has(.cta__copy))) .cta__actions {
			grid-column: 1 / -1;
			justify-content: start;
		}
	}
</style>
