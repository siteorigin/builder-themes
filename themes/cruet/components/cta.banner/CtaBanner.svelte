<script>
	/**
	 * Call to action, Cruet's printed card: a closing panel (rust, paper or the dark brown) with a keyline drawn inside its
	 * edge like a printed ticket, the copy hung from the start edge and the one action at its end beside it (below it on
	 * a phone, and centred under Centred). Its tone colours the panel rather than the band, so the band stays the page.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Private dining',
		heading = 'Book the long table for your next dinner',
		headingLevel = 'h2',
		lead = 'Birthdays, rehearsal dinners and office suppers: tell us the date and how many are coming, and we will reply with a menu.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
</script>

<!-- With nothing filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if hasCopy || hasActions || so_editing}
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
{/if}

<style>
	/*
	 * The tone paints the panel, not the band. Each sets the panel's own ground and the colours drawn on it (the base
	 * stylesheet only knows the section's own tone classes, which here belong to the band), so buttons and links take
	 * the ink of the panel they sit on: the light paper on rust and on the dark brown, the brand colour on paper.
	 */
	:where(.cta--tone-default) {
		--cta-edge: color-mix(in srgb, var(--so-color-on-brand) 42%, transparent);
		--cta-eyebrow: var(--so-color-on-brand);
		--cta-muted: var(--so-color-on-brand);
		--cta-ground: var(--so-color-brand);
		--cta-text: var(--so-color-on-brand);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	:where(.cta--tone-muted) {
		--cta-edge: var(--so-color-border);
		--cta-eyebrow: var(--so-color-brand);
		--cta-muted: var(--so-color-muted);
		--cta-ground: var(--so-color-surface);
		--cta-text: var(--so-color-text);
	}
	:where(.cta--tone-inverse) {
		--cta-edge: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--cta-eyebrow: var(--so-color-accent);
		--cta-muted: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--cta-ground: var(--so-color-inverse);
		--cta-text: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}

	.cta {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.cta__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The panel: its ground, and a keyline inside its edge (a hairline one gutter in) like a printed ticket's. */
	.cta__panel {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--cta-edge);
		border-radius: var(--so-radius-md);
		background: var(--cta-ground);
		color: var(--cta-text);
	}
	:where(.cta--tone-default) .cta__panel {
		border-color: transparent;
	}
	/* A dark panel keeps a faint lit edge, so on a dark style variation (a brown page, a near-black panel) it still reads
	   as a ticket laid on the page rather than a hole in it; on a light page the edge is lost in the panel's own dark. */
	:where(.cta--tone-inverse) .cta__panel {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 18%, var(--so-color-inverse));
	}
	.cta__panel::before {
		content: '';
		position: absolute;
		inset: var(--so-space-xs);
		border: 1px solid var(--cta-edge);
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
	:where(.cta--tone-muted) .cta__panel::before {
		border-style: dotted;
	}
	.cta__copy,
	.cta__actions {
		position: relative;
	}
	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	/* The text link is a 44 px target: the base's text button has none of its own. */
	:where(.cta__actions) :global(.cta__link) {
		min-height: 44px;
		padding-block: var(--so-space-sm);
		padding-inline: 0;
	}

	.cta__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--cta-eyebrow);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.cta__heading {
		max-width: 14em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	.cta__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--cta-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.cta__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}

	/* Centred: the same panel with its copy and action on one centre line. */
	:where(.cta--layout-centered) .cta__panel {
		align-items: center;
		text-align: center;
	}
	:where(.cta--layout-centered) .cta__copy {
		align-items: center;
	}
	:where(.cta--layout-centered) .cta__actions {
		justify-content: center;
	}

	@media (max-width: 767.98px) {
		:where(.cta__actions) :global(.cta__action) {
			width: 100%;
		}
		.cta__actions {
			align-self: stretch;
		}
	}

	@media (min-width: 768px) {
		.cta__panel {
			padding: var(--so-space-3xl) var(--so-space-2xl);
		}
		/* Start-aligned: the copy at the start edge, the action at the end, on the copy's last line. */
		:where(.cta--layout-start) .cta__panel {
			flex-flow: row wrap;
			align-items: flex-end;
			justify-content: space-between;
			gap: var(--so-space-xl);
		}
		:where(.cta--layout-start) .cta__copy {
			flex: 1 1 24em;
		}
		:where(.cta--layout-start) .cta__actions {
			flex: 0 1 auto;
			min-width: 0;
			justify-content: flex-end;
		}
	}
</style>
