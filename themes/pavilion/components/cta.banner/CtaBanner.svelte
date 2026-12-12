<script>
	/**
	 * Call to action: a calm ruled panel with an eyebrow, a heading, a line of copy, one primary button and an optional
	 * text link. Its tone colours the panel rather than the band (the band stays the page's ground); the inverse tone is
	 * the closing band. By default the copy and the action sit side by side from desktop up; "start" stacks them; "band"
	 * drops the panel and lets the tone colour the whole band, edge to edge under one hairline, with the action at the
	 * band's end edge on the copy's last line, wherever the copy ends, which is how a kit's page ends above the dark
	 * footer: in the soft
	 * tone it reads as the last ask of the page, never as a second dark block on the footer. There is no progress
	 * meter or amount: it asks, it does not claim.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Get involved',
		heading = 'Come to a welcome session',
		headingLevel = 'h2',
		lead = 'No booking and nothing to bring. Someone will meet you at the door and show you round.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	/** A banner with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasCopy || hasActions || !!so_editing);
</script>

{#if shown}
<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', hasSecondary && !hasPrimary && 'cta__panel--link-only', so_px?.panel && 'so-px', so_o?.panel]}>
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
					{#if hasPrimary}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if hasSecondary}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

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
		text-transform: var(--so-text-eyebrow-transform, none);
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
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 32em;
	}
	:where(.cta--tone-default, .cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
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
	/* The text link keeps the base stylesheet's inline layout, so a label that wraps keeps its arrow on its last word;
	   padding gives it a 44 px target around one line. */
	:where(.cta__actions) :global(.cta__link) {
		padding-block: max(0px, (44px - 1lh) / 2);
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
	/* In the default tone the band is the page's closing colour, which each look chooses, with its own button. */
	.cta:where(.cta--layout-band.cta--tone-default) {
		--so-surface-ink: var(--so-color-closing-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-closing-action, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-closing, var(--so-color-surface)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		border-block-start-color: transparent;
		background: var(--so-color-closing, var(--so-color-surface));
		color: var(--so-color-on-closing, var(--so-color-text));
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
	/* From desktop the band sets the copy at the start and the action at the band's end edge, both on the copy's last
	   line, so the action keeps one place from page to page however long the copy runs; long labels wrap rather than
	   squeeze the copy. With no copy the action keeps the start. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-band *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		.cta__copy:where(.cta--layout-band *) {
			max-width: 40rem;
		}
		.cta__actions:where(.cta--layout-band .cta__copy + *) {
			justify-content: flex-end;
			max-width: 24rem;
		}
	}

	/* From desktop the default layout sets the copy at the panel's start and the actions at its end edge, a hairline
	   beside them, as the band ends at the container's end edge: the panel is balanced however short or long the copy
	   runs. The actions are capped, so long labels wrap instead of squeezing the copy; with no copy they keep the start. */
	@media (min-width: 1024px) {
		:where(.cta--layout-default) .cta__panel {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.cta--layout-default) .cta__actions {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-sm);
			align-self: stretch;
			justify-content: center;
		}
		/* The hairline divides the copy from the actions, so it is drawn only when there is copy before them. */
		:where(.cta--layout-default .cta__copy) + .cta__actions {
			max-width: 22rem;
			padding-inline-start: var(--so-space-2xl);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
	}

	/* A text link with no button beside it reads as the copy's next line, under it at the start edge, in either layout:
	   at the far end of the panel or band it would sit alone, away from the words it follows. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta__panel--link-only) {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-lg);
		}
		.cta__actions:where(.cta__panel--link-only *) {
			justify-content: flex-start;
			max-width: none;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}

	/*
	 * The panel is a joined board when it has both copy and a button: the copy in its own cell, the actions in the cell
	 * beside it (under it on a phone), on the page's surface.
	 */
	.cta__panel:where(.cta--layout-default *):where(:has(> .cta__copy + .cta__actions)):where(:not(.cta__panel--link-only)) {
		gap: 0;
		align-items: stretch;
		padding: 0;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
	}
	:where(.cta--layout-default .cta__panel:not(.cta__panel--link-only)) > .cta__copy:where(:has(+ .cta__actions)) {
		justify-content: center;
		max-width: none;
		padding: var(--so-space-board, var(--so-space-xl));
	}
	:where(.cta--layout-default .cta__panel:not(.cta__panel--link-only) .cta__copy) + .cta__actions {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		box-sizing: border-box;
		width: 100%;
		max-width: none;
		padding: var(--so-space-lg) var(--so-space-board, var(--so-space-xl));
		border: 0 solid var(--so-color-border);
		border-block-start-width: 1px;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-default *):where(:has(> .cta__copy + .cta__actions)):where(:not(.cta__panel--link-only)) {
			grid-template-columns: minmax(0, 9fr) minmax(0, 3fr);
		}
		:where(.cta--layout-default .cta__panel:not(.cta__panel--link-only) .cta__copy) + .cta__actions {
			border-block-start-width: 0;
			border-inline-start-width: 1px;
			align-items: center;
		}
		:where(.cta--layout-default .cta__panel:not(.cta__panel--link-only)) > .cta__copy:where(:has(+ .cta__actions)) {
			min-height: 17rem;
		}
	}

	.cta__eyebrow:where(.cta--layout-band.cta--tone-default *) {
		color: inherit;
	}
	.cta__lead:where(.cta--layout-band.cta--tone-default *) {
		color: var(--so-color-on-closing-muted, var(--so-color-muted));
	}
</style>
