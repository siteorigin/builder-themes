<script>
	/**
	 * Call to action, Cruet's printed card: a closing panel (rust, paper or the dark brown) with a keyline drawn inside its
	 * edge like a printed ticket, the copy hung from the start edge and the actions at its end beside it (below it on
	 * a phone, and centred under Centred). Its tone colours the panel rather than the band, so the band stays the page.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Private dining',
		heading = 'Book the long table for your next dinner',
		headingLevel = 'h2',
		lead = 'Tell us the date and how many people are coming. We’ll send a menu for the whole table.',
		note = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_editing,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || has(note));
	const hasActions = $derived((has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
</script>

<!-- With nothing filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
<section
	hidden={!hasCopy && !hasActions && !so_editing}
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			<span class="cta__keyline" aria-hidden="true"></span>
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['cta__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
			<div hidden={!hasActions} class={['cta__actions', so_o?.actions]}>
				{#if has(primaryLabel) && has(primaryLink)}
					<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
				{/if}
				{#if has(secondaryLabel) && has(secondaryLink)}
					<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	/*
	 * The tone paints the panel, not the band. Each sets the panel's own ground and the colours drawn on it (the base
	 * stylesheet only knows the section's own tone classes, which here belong to the band), so buttons and links take
	 * the ink of the panel they sit on: the light paper on rust and on the dark brown, the brand colour on paper.
	 */
	:where(.cta--tone-default) {
		--cta-edge: color-mix(in srgb, var(--so-color-on-brand) 42%, transparent);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	:where(.cta--tone-muted) {
		--cta-edge: var(--so-color-border);
	}
	:where(.cta--tone-inverse) {
		--cta-edge: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}

	.cta {
		align-content: center;
		overflow-wrap: anywhere;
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
		justify-content: center;
		gap: var(--so-space-lg);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--cta-edge);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.cta--tone-default) .cta__panel {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		border-color: transparent;
	}
	/* A dark panel keeps a faint lit edge, so on a dark style variation (a brown page, a near-black panel) it still reads
	   as a ticket laid on the page rather than a hole in it; on a light page the edge is lost in the panel's own dark. */
	:where(.cta--tone-inverse) .cta__panel {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 18%, var(--so-color-inverse));
	}
	.cta__keyline {
		position: absolute;
		inset: var(--so-space-xs);
		border: 1px solid var(--cta-edge);
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
	:where(.cta--tone-muted) .cta__keyline {
		border-style: dotted;
	}
	.cta__copy,
	.cta__actions {
		min-width: 0;
		max-width: 100%;
		position: relative;
	}
	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	/* The text link is a 44 px target: the base's text button has none of its own. */
	:where(.cta__actions) :global(.cta__link) {
		min-height: 2.75rem;
		min-width: min(100%, 2.75rem);
		padding-block: var(--so-space-sm);
		padding-inline: 0;
	}

	.cta__eyebrow {
		margin: 0;
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.cta__heading {
		margin: 0;
		text-wrap: balance;
		max-width: 14em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	.cta__lead {
		margin: 0;
		max-width: 30em;
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}
	.cta__note {
		margin: 0;
		margin-block-start: var(--so-space-sm);
		max-width: 38em;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-wrap: balance;
	}
	.cta__note:where(:first-child),
	.cta__lead:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.cta--tone-default) .cta__eyebrow,
	:where(.cta--tone-default) .cta__lead,
	:where(.cta--tone-default) .cta__note {
		color: var(--so-color-on-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.cta--tone-inverse) .cta__lead,
	:where(.cta--tone-inverse) .cta__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.cta__actions:where(:not([hidden])) {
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

	/* Ruled: no panel. The invitation sits on the page under the masthead rule, in the page's own colours. */
	:where(.cta--layout-ruled) {
		--cta-edge: var(--so-color-border);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}
	:where(.cta--layout-ruled) .cta__eyebrow {
		color: var(--so-color-brand);
	}
	:where(.cta--layout-ruled) .cta__lead,
	:where(.cta--layout-ruled) .cta__note {
		color: var(--so-color-muted);
	}
	:where(.cta--layout-ruled) .cta__panel {
		color: var(--so-color-text);
		background-color: transparent;
		padding: var(--so-space-xl) 0 0;
		border: 0;
		border-radius: 0;
	}
	:where(.cta--layout-ruled) .cta__keyline {
		inset: 0 0 auto;
		block-size: 6px;
		border: 0;
		border-block-start: 2px solid var(--so-color-text);
		border-block-end: 1px solid var(--cta-edge);
		border-radius: 0;
	}

	/* Band: the panel's ground runs across the window, the heading at a poster's size. */
	.cta:where(.cta--layout-band) {
		padding-block: 0;
	}
	.cta__inner:where(.cta--layout-band *) {
		max-width: none;
		padding-inline: 0;
	}
	.cta__panel:where(.cta--layout-band *) {
		padding-block: var(--so-space-3xl);
		padding-inline: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		border: 0;
		border-radius: 0;
	}
	:where(.cta--layout-band) .cta__keyline {
		display: none;
	}
	:where(.cta--layout-band) .cta__heading {
		max-width: 11em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}

	/* The reply stub separates the action from the invitation along a dotted fold. */
	:where(.cta--layout-ticket) .cta__actions {
		align-self: stretch;
		flex-direction: column;
		justify-content: center;
	}
	:where(.cta--layout-ticket .cta__copy) + .cta__actions {
		padding-block-start: var(--so-space-lg);
		border-block-start: 2px dotted var(--cta-edge);
	}
	@media (max-width: 767.98px) {
		.cta__panel:where(.cta--layout-band *) {
			padding-block: var(--so-space-xl);
		}
		:where(.cta__actions) :global(.cta__action) {
			width: 100%;
		}
		.cta__actions {
			align-self: stretch;
		}
	}

	@media (min-width: 768px) {
		.cta__panel:where(.cta--layout-start *, .cta--layout-centered *) {
			padding: var(--so-space-3xl) min(8%, var(--so-space-xl));
		}
		:where(.cta--layout-ticket) .cta__panel {
			flex-flow: row wrap;
			align-items: center;
			padding: var(--so-space-xl) min(6%, var(--so-space-xl));
		}
		:where(.cta--layout-ticket) .cta__copy {
			flex: 3 1 18rem;
		}
		:where(.cta--layout-ticket .cta__copy) + .cta__actions {
			flex: 2 1 12rem;
			padding-block-start: 0;
			border-block-start: 0;
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 2px dotted var(--cta-edge);
		}
		/* Start-aligned: the copy at the start edge takes the free width, so the action stands at the end, level with
		   the middle of it. */
		:where(.cta--layout-start, .cta--layout-ruled, .cta--layout-band) .cta__panel {
			flex-flow: row wrap;
			align-content: center;
			align-items: center;
			justify-content: flex-start;
			gap: var(--so-space-xl);
		}
		:where(.cta--layout-start, .cta--layout-ruled, .cta--layout-band) .cta__copy {
			flex: 1 1 24em;
		}
		:where(.cta--layout-start, .cta--layout-ruled, .cta--layout-band) .cta__actions {
			flex: 0 1 auto;
			min-width: 0;
			justify-content: flex-end;
		}
	}
</style>
