<script>
	/**
	 * Vantage's statement band: one large sentence in two parts, a light statement and its bold turn on a line of its own,
	 * at the start of a mist (or charcoal) band, and a quieter sentence with the action at its end. A short fact can sit
	 * in an action-blue disc crossing the band's lower edge under the start of the headline; with none, the band closes up.
	 * Edge to edge runs the band across the window; Inset panel keeps it within the content's width. Actions beside keeps
	 * the sentence under the headline and the buttons alone at the end; Actions below stacks everything; Compact strip is
	 * the same row at a smaller size.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Not sure what you need?',
		turn = 'Bring the file.',
		headingLevel = 'h2',
		lead = 'Tell us what the book is for and who will read it. We’ll suggest a paper, a size and a binding, and price it before anything is printed.',
		fact = '3 day quotes',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		secondaryStyle = 'text',
		frame = 'band',
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const titled = $derived(has(heading) || has(turn));
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasFact = $derived(has(fact));
</script>

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, `cta--frame-${frame}`, hasFact && 'cta--fact', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if has(eyebrow) || titled}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if titled}
						<svelte:element this={headingLevel} class={['cta__heading', so_o?.heading]}>
							{#if has(heading)}<span data-so-text={so_text?.('heading')} class="cta__statement">{heading}</span>{/if}
							{#if has(turn)}<strong data-so-text={so_text?.('turn')} class={['cta__turn', so_o?.turn]}>{turn}</strong>{/if}
						</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(lead) || hasActions}
				<div class="cta__aside">
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['cta__actions', so_o?.actions]}>
							{#if primary}
								<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
							{/if}
							{#if secondary}
								<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryStyle} class={['cta__link', `cta__link--${secondaryStyle}`, so_o?.link]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if hasFact}
				<p data-so-text={so_text?.('fact')} class={['cta__fact', so_o?.fact]}><span>{fact}</span></p>
			{/if}
		</div>
	</div>
</section>

<style>
	/*
	 * The section stays on the page's ground (the theme joins it to a plain section before it); its tone colours the
	 * band. The fact disc's ring is the page's colour, so the disc reads as cut from the page under the band.
	 */
	.cta {
		--cta-ground: var(--so-color-surface-alt);
		--cta-pad: var(--so-space-section);
		--cta-disc: max(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)), calc(var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem)) * 0.42));
		--cta-ring: var(--so-space-detail-ring, 6px);
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-default) { --cta-ground: var(--so-color-background); }
	/* An edge-to-edge band in a colour is the section's ground: no white room above or below it, so it meets its neighbours
	   as any coloured section does and the next one keeps its own single gap. */
	.cta:where(.cta--frame-band:not(.cta--tone-default)) { padding-block: 0; }
	.cta:where(.cta--tone-inverse) { --cta-ground: var(--so-color-inverse); }
	.cta:where(.cta--frame-panel) { --cta-pad: var(--so-space-3xl); }
	.cta:where(.cta--layout-compact) { --cta-pad: var(--so-space-2xl); }

	.cta__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* Edge to edge: the band runs across the window; its words keep to the content's width. */
	.cta__inner:where(.cta--frame-band > *) { max-width: none; padding-inline: 0; }

	.cta__panel {
		--cta-edge: var(--so-space-2xl);
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
		padding-block: var(--cta-pad);
		padding-inline: var(--cta-edge);
		background-color: var(--cta-ground);
		color: var(--so-color-text);
	}
	.cta__panel:where(.cta--frame-band *) { --cta-edge: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2)); }
	.cta__panel:where(.cta--tone-inverse *) { color: var(--so-color-on-inverse); }
	/* On the page's own ground the band's edges are hairlines. */
	.cta__panel:where(.cta--tone-default *) { border-block: 1px solid var(--so-color-border); }
	/* The band keeps its last words clear of the disc's upper half. */
	.cta__panel:where(.cta--fact *) { padding-block-end: max(var(--cta-pad), calc(var(--cta-disc) / 2 + var(--cta-ring) + var(--so-space-lg))); }
	@media (max-width: 767.98px) {
		.cta__panel:where(.cta--frame-panel *) { --cta-edge: var(--so-space-lg); }
	}

	.cta__copy { min-width: 0; }
	.cta__eyebrow {
		margin: 0 0 var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.cta__heading {
		margin: 0;
		max-width: 15em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	:where(.cta--layout-compact) .cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.cta__statement { display: block; }
	.cta__turn { display: block; font-weight: var(--so-text-turn-weight, 750); }

	.cta__aside { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-lg); min-width: 0; }
	.cta__lead {
		margin: 0;
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.cta__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-xl); }
	:global(.cta__link--text)::after { content: ' \2192'; }

	@media (min-width: 768px) {
		/* Statement beside: the headline at the start, the sentence and the action at the end, their last lines level. */
		.cta__panel:where(.cta--layout-default *) { grid-template-columns: repeat(12, minmax(0, 1fr)); align-items: end; }
		:where(.cta--layout-default) .cta__copy { grid-column: 1 / span 7; }
		:where(.cta--layout-default) .cta__aside { grid-column: 8 / -1; }
		:where(.cta--layout-default) .cta__aside:where(:only-child) { grid-column: 1 / -1; }

		/* Actions beside and the compact strip: the words at the start, the buttons alone at the end. */
		.cta__panel:where(.cta--layout-start *, .cta--layout-compact *) { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--so-space-2xl); }
		:where(.cta--layout-start, .cta--layout-compact) .cta__aside { display: contents; }
		:where(.cta--layout-start, .cta--layout-compact) .cta__copy { grid-column: 1; }
		:where(.cta--layout-start, .cta--layout-compact) .cta__lead { grid-column: 1; }
		:where(.cta--layout-start, .cta--layout-compact) .cta__actions { grid-column: 2; grid-row: 1 / span 2; justify-content: flex-end; }
	}
	:where(.cta--layout-start, .cta--layout-compact) .cta__panel { row-gap: var(--so-space-md); }

	/* The fact: a disc in the action's colour on the band's lower edge, under the start of the headline. */
	.cta__fact {
		position: absolute;
		z-index: 1;
		inset-block-end: calc(var(--cta-disc) / -2);
		inset-inline-start: var(--cta-edge);
		display: grid;
		place-items: center;
		width: var(--cta-disc);
		aspect-ratio: 1;
		margin: 0;
		padding: calc(var(--cta-disc) * 0.12);
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--cta-ring) var(--so-color-background);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		font-family: var(--so-font-display);
		font-size: max(var(--so-text-body-size), calc(var(--cta-disc) * 0.2));
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1.05;
		letter-spacing: var(--so-text-h3-tracking);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.cta--tone-inverse) .cta__fact { background: var(--so-color-accent); color: var(--so-color-inverse); }
</style>
