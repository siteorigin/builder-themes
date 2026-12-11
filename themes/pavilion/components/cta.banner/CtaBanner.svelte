<script>
	/**
	 * Call to action: a calm ruled panel with an eyebrow, a heading, a line of copy, one primary button and an optional
	 * text link. Its tone colours the panel rather than the band (the band stays the page's ground); the inverse tone is
	 * the closing band. By default the copy and the action sit side by side from desktop up; "start" stacks them; "band"
	 * drops the panel and lets the tone colour the whole band, edge to edge under one hairline, with the action set
	 * right after the copy (not out at the far edge), which is how a kit's page ends above the dark footer: in the soft
	 * tone it reads as the last ask of the page, never as a second dark block on the footer. There is no progress
	 * meter or amount: it asks, it does not claim.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Short label',
		heading = 'A closing line that asks for the next step',
		headingLevel = 'h2',
		lead = 'A sentence on what happens when someone gets in touch.',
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
	/* The band is the page's own ground whatever the tone, so it keeps the theme's colours for what is drawn on it, and
	   the theme never joins it to a neighbouring band on the panel's tone. */
	.cta {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The panel carries the tone, on one hairline. */
	.cta__panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-lg);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.cta--tone-muted) .cta__panel {
		background: var(--so-color-surface-alt);
	}
	/* The closing band: the dark ground, with the colours drawn on it switched to its own ink. */
	:where(.cta--tone-inverse) .cta__panel {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		border-color: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 38rem;
	}
	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	.cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.cta__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 32em;
	}
	:where(.cta--tone-default, .cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}

	/* One primary action, and a quieter text link: stacked on a phone, in a row from tablet up. */
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__action) {
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__link) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	@media (min-width: 768px) {
		.cta__panel {
			padding: var(--so-space-2xl);
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--so-space-lg);
			width: auto;
		}
		:where(.cta__actions) :global(.cta__action) {
			width: fit-content;
		}
	}
	/* The band: no panel, the tone colours the band itself, edge to edge, under one hairline. */
	.cta:where(.cta--layout-band) {
		border-block-start: var(--so-border-default);
	}
	.cta:where(.cta--layout-band.cta--tone-default) {
		background: var(--so-color-surface);
	}
	.cta:where(.cta--layout-band.cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(.cta--layout-band.cta--tone-inverse) {
		border-block-start-color: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.cta__panel:where(.cta--layout-band *) {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta--layout-band *) {
			padding: 0;
		}
	}
	/* From desktop the band sets the action right after the copy, both on the copy's last line. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-band *) {
			flex-direction: row;
			align-items: flex-end;
			justify-content: flex-start;
			gap: var(--so-space-xl);
		}
		/* The copy is as wide as its words (up to a reading measure), so a short ask keeps its action close. */
		.cta__copy:where(.cta--layout-band *) {
			flex: 0 1 auto;
			max-width: 40rem;
		}
	}

	/* From desktop the default layout sets the action beside the copy, a hairline between them. */
	@media (min-width: 1024px) {
		:where(.cta--layout-default) .cta__panel {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: var(--so-space-2xl);
		}
		:where(.cta--layout-default) .cta__copy {
			flex: 1 1 0;
		}
		:where(.cta--layout-default) .cta__actions {
			flex: 0 0 auto;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-sm);
			padding-inline-start: var(--so-space-2xl);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
			align-self: stretch;
			justify-content: center;
		}
	}
</style>
