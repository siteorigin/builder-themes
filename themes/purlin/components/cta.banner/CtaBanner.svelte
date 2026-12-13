<script>
	/**
	 * Call to action, plain: a closing panel with an eyebrow, a heading, a line of copy, one button and an optional text
	 * link. Its tone colours the panel rather than the band; tone and layout (centred or start-aligned) are modifier
	 * classes for the theme to design. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Get a quote',
		heading = 'Tell us what needs fixing',
		headingLevel = 'h2',
		lead = 'Send the job and where it is. We will look at it and quote it.',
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
	/*
	 * Purlin's closing call: the quotation panel, a board across the whole screen like the sign a page opens with. A heavy
	 * heading at the start; the action, and the phone number as large as a name, at the end. It stands on the footer.
	 * The dark and soft tones paint the same board.
	 */
	:where(.cta--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.cta--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.cta--tone-inverse) { background-color: var(--so-color-background); color: var(--so-color-text); }

	.cta { display: grid; align-content: stretch; }
	.cta__inner { display: grid; width: 100%; margin-inline: auto; }
	.cta__panel {
		position: relative;
		display: grid;
		gap: var(--so-space-lg);
		align-items: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		/* The panel is its own ground (brand by default): the theme's colours for what is drawn straight on it. */
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		/* As on the theme's brand sections: an edge that holds 3:1, and the amber square lifted just enough to show. */
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-brand-mark, color-mix(in srgb, var(--so-color-accent), var(--so-color-on-brand) 20%));
	}
	:where(.cta--tone-inverse) .cta__panel {
		--so-eyebrow-mark: var(--so-color-accent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}
	:where(.cta--tone-muted) .cta__panel {
		--so-eyebrow-mark: var(--so-color-accent);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}
	/* The highlight as the whole board: the loudest close, for a look whose brand colour is its ink. */
	:where(.cta--tone-accent) .cta__panel {
		--so-eyebrow-mark: currentColor;
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, var(--so-color-text));
		--so-surface-ink: var(--so-color-on-accent, var(--so-color-text));
		--so-surface-ink-text: var(--so-color-accent);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-accent, var(--so-color-text)) 88%, var(--so-color-accent));
	}
	.cta__copy { display: grid; gap: var(--so-space-sm); min-width: 0; max-width: 46rem; }
	.cta__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: currentColor;
	}
	/* The amber square marks the eyebrow; its words take the panel's own ink (amber text on a brand panel fails contrast
	 * in the warmer palettes). On the dark panel amber clears 4.5:1 in every palette, so the words take it there. */
	:where(.cta--tone-inverse) .cta__eyebrow { color: var(--so-color-accent); }
	:where(.cta--tone-muted) .cta__eyebrow { color: var(--so-color-brand); }
	.cta__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.cta__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.cta__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	:where(.cta--tone-muted) .cta__lead { color: var(--so-color-muted); }
	.cta__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-lg); }
	/* The call link starts on the button's edge, not inset by a text button's padding. */
	:where(.cta__actions) :global(.cta__link) {
		padding-inline: 0;
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-display-weight);
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 599.98px) {
		.cta__actions { flex-direction: column; align-items: stretch; }
		:where(.cta__actions) :global(.so-btn--primary) { width: 100%; }
	}
	@media (min-width: 900px) {
		.cta__panel { grid-template-columns: minmax(0, 1fr) auto; gap: var(--so-space-2xl); }
		.cta__actions { flex-direction: column; align-items: stretch; gap: var(--so-space-sm); min-width: 14rem; text-align: center; }
		:where(.cta:not(.cta--layout-start) .cta__actions) :global(:is(.cta__action, .cta__link)) { box-sizing: border-box; width: 100%; justify-content: center; }
		:where(.cta--layout-start) .cta__panel { grid-template-columns: minmax(0, 1fr); row-gap: var(--so-space-lg); }
		:where(.cta--layout-start) .cta__actions { flex-direction: row; align-items: center; gap: var(--so-space-lg); min-width: 0; text-align: start; }
	}
</style>
