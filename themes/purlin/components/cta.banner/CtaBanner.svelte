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
	 * Purlin's closing call: one panel, one dominant action. Copy at the start, the action at the end of the same row
	 * from 900 px, a plain second link under it. The dark and brand tones paint the panel; the default sits on the page.
	 */
	:where(.cta--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.cta--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.cta--tone-inverse) { background-color: var(--so-color-background); color: var(--so-color-text); }

	.cta { align-content: center; padding-block: var(--so-space-xl) var(--so-space-section); }
	.cta__inner { max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); margin-inline: auto; padding-inline: var(--so-container-gutter); }
	.cta__panel {
		position: relative;
		display: grid;
		gap: var(--so-space-lg);
		align-items: center;
		padding: var(--so-space-xl);
		border-radius: var(--so-radius-lg);
		/* The panel is its own ground (brand by default): the theme's colours for what is drawn straight on it. */
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		/* As on the theme's brand sections: an edge that holds 3:1, and the amber square lifted just enough to show. */
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: color-mix(in srgb, var(--so-color-accent), var(--so-color-on-brand) 20%);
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
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}
	.cta__copy { display: grid; gap: var(--so-space-sm); min-width: 0; max-width: 40rem; }
	.cta__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: currentColor;
	}
	/* The amber square marks the eyebrow; its words take the panel's own ink (amber text on a brand panel fails contrast
	 * in the warmer palettes). On the dark panel amber clears 4.5:1 in every palette, so the words take it there. */
	:where(.cta--tone-inverse) .cta__eyebrow { color: var(--so-color-accent); }
	:where(.cta--tone-muted) .cta__eyebrow { color: var(--so-color-brand); }
	.cta__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.cta__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	:where(.cta--tone-muted) .cta__lead { color: var(--so-color-muted); }
	.cta__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-lg); }
	/* The call link starts on the button's edge, not inset by a text button's padding. */
	:where(.cta__actions) :global(.cta__link) { padding-inline: 0; }
	@media (max-width: 599.98px) {
		.cta__panel { padding: var(--so-space-lg); }
		.cta__actions { flex-direction: column; align-items: stretch; }
		:where(.cta__actions) :global(.so-btn--primary) { width: 100%; }
	}
	@media (min-width: 900px) {
		.cta__panel { grid-template-columns: minmax(0, 1fr) auto; gap: var(--so-space-2xl); padding: var(--so-space-2xl); }
		.cta__actions { flex-direction: column; align-items: flex-start; }
		:where(.cta--layout-start) .cta__panel { grid-template-columns: minmax(0, 1fr); row-gap: var(--so-space-lg); }
		:where(.cta--layout-start) .cta__actions { flex-direction: row; align-items: center; }
	}
</style>
