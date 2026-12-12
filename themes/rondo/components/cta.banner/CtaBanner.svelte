<script>
	/**
	 * Call to action: a closing panel on the page's own ground, with a large heading, a line of copy, one button and an
	 * optional text link. The tone paints the panel, not the band: the theme's solid field by default, soft or dark. From desktop the
	 * heading runs across the whole panel and the lead and the actions share the line beneath it, the lead at the start
	 * and the actions at the end, resting on its last line.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Start a project',
		heading = 'Tell us what needs designing',
		headingLevel = 'h2',
		lead = 'A short email is enough. We reply within two working days with questions, a rough fee and whether we are the right studio.',
		primaryLabel = 'Start a project',
		primaryLink = { href: 'mailto:hello@example.com' },
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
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
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="light" class={['cta__primary', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__secondary', so_o?.link]}>{secondaryLabel}</SoLink>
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
		padding-block: var(--so-space-section) 0;
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}

	.cta__inner {
		width: 100%;
	}

	/* The panel carries the tone, and the colours drawn on its ground (focus rings, the text link's ink). */
	.cta__panel {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-field-action, var(--so-color-on-brand));
		--so-surface-action-text: var(--so-color-on-field-action, var(--so-color-brand-strong));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--so-color-field, var(--so-color-brand)));
		display: flex;
		flex-direction: column;
		align-items: stretch;
		/* A minimum height taller than the copy and actions centres them in the panel. */
		justify-content: center;
		gap: var(--so-space-xl);
		/* The field runs off both edges of the page; what stands on it keeps the page's own column. Its first step is cut
		   from its top corner, the opening's stair again. */
		--cta-step: var(--so-space-2xl);
		padding-block: calc(var(--cta-step) + var(--so-space-2xl)) var(--so-space-3xl);
		padding-inline: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		border-radius: 0;
		clip-path: polygon(50% 0, 100% 0, 100% 100%, 0 100%, 0 var(--cta-step), 50% var(--cta-step));
		/* The page's one solid field: the theme's field colour where it has one (violet, ink or plum), else the brand's. */
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
		text-align: start;
	}
	.cta__panel:where(:dir(rtl)) {
		clip-path: polygon(0 0, 50% 0, 50% var(--cta-step), 100% var(--cta-step), 100% 100%, 0 100%);
	}
	:where(.cta--tone-muted) .cta__panel {
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta--tone-inverse) .cta__panel {
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}

	.cta__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.cta__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-field-accent, var(--so-color-accent));
	}
	:where(.cta--tone-inverse) .cta__eyebrow::before {
		background: var(--so-color-accent);
	}
	:where(.cta--tone-muted) .cta__eyebrow::before {
		background: var(--so-color-brand);
	}

	.cta__heading {
		max-width: 11em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
		text-transform: var(--so-text-display-transform, none);
	}

	.cta__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
	}
	:where(.cta__actions) :global(.cta__primary) {
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__secondary) {
		width: 100%;
		min-height: 44px;
	}

	/* On the soft panel the button takes the brand's fill, and the text link the panel's text colour. The light button's
	   focus ring is the ground's ink where one is set, else the colour on the brand (white, for a violet field): on pale
	   paper it is the theme's focus colour instead, as every other ring on a light ground. The secondary button's pair
	   starts afresh with it, as on any ground that sets its own ink. */
	:where(.cta--tone-muted .cta__actions) :global(.cta__primary) {
		--so-surface-ink: var(--so-color-focus);
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-btn-bg: var(--so-color-brand);
		--so-btn-bg-hover: var(--so-color-brand-strong);
		--so-btn-fg: var(--so-color-on-brand);
	}
	:where(.cta--tone-muted .cta__actions) :global(.cta__secondary) {
		--so-btn-fg: var(--so-color-text);
	}

	/* From tablet up the panel stays start-aligned, a solid field with the heading run large across it and the buttons
	   in a row under it. */
	@media (min-width: 768px) {
		.cta__panel {
			--cta-step: var(--so-space-3xl);
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.cta__actions) :global(.cta__primary),
		:where(.cta__actions) :global(.cta__secondary) {
			width: fit-content;
		}
	}

	/* From desktop the panel is a grid of two columns: the eyebrow and heading span both, and the last row holds the lead
	   at the start and the actions at the end, level with the lead's last line. The copy shares the panel's rows and
	   columns (a subgrid), so the heading can run the panel's width while the lead stops short of the actions; the
	   actions take at most half the row, their labels wrapping inside it. One row per line the copy shows, so a panel
	   without an eyebrow or a heading opens no empty row. */
	@media (min-width: 1024px) {
		.cta__panel {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(50%);
			grid-template-rows: auto auto auto;
			align-content: center;
			--cta-step: calc(var(--so-space-3xl) + var(--so-space-xl));
			padding-block: calc(var(--cta-step) + var(--so-space-2xl)) var(--so-space-section);
			gap: var(--so-space-xs) var(--so-space-3xl);
		}
		.cta__panel:where(:not(:has(.cta__eyebrow)), :not(:has(.cta__heading))) {
			grid-template-rows: auto auto;
		}
		.cta__panel:where(:not(:has(.cta__eyebrow)):not(:has(.cta__heading))) {
			grid-template-rows: auto;
		}
		.cta__copy {
			display: grid;
			grid-column: 1 / -1;
			grid-row: 1 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			gap: normal;
		}
		.cta__eyebrow,
		.cta__heading {
			grid-column: 1 / -1;
		}
		.cta__lead {
			grid-column: 1;
			grid-row: -2;
			margin-block-start: var(--so-space-xl);
		}
		.cta__actions {
			grid-column: 2;
			grid-row: -2;
			align-self: end;
			justify-content: end;
			margin-block-start: var(--so-space-xl);
		}
	}
</style>
