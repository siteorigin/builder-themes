<script>
	/**
	 * Call to action, Octavo's way. The move: a band like every other headed band on the page, not a banner or a card.
	 * The kicker and heading hang in the start rail under its ink rule, and the lead and one primary action (with an
	 * optional text link) start on the seam the page's lists and text share; nothing is centred. Its tone paints the
	 * whole band: the page's own ground, the soft one or the dark one. `start` stacks the lead over its actions, `row`
	 * sets the actions at the far end of the lead on a wide band.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Field Notes Quarterly',
		heading = 'Four issues a year, sent when they are ready',
		headingLevel = 'h2',
		lead = 'Each issue gathers six essays on everyday design and the places we live in. Start with the current one, or read back through the archive.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'start',
		so_editing,
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Edit keeps unfinished buttons visible so the owner can give them a destination.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasCopy = $derived(has(eyebrow) || has(heading));
	const hasBody = $derived(has(lead) || hasActions);
</script>

{#if hasCopy || hasBody || so_px?.panel || so_editing}
	<section
		class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['cta__inner', so_o?.container]}>
			<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
				{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
				{#if hasCopy}
					<div class={['cta__copy', so_o?.content]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasBody}
					<div class={['cta__body', variant_tone.startsWith('cover') ? so_o?.coverBody : so_o?.body]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['cta__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The tone paints the whole band; the band's width and gutters are the page's. */
	.cta {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.cta:where(.cta--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * A cover ink: the band is a printed field, with no rule, and the ask is set at the first heading's size across the
	 * start of it, its words and actions at the far end of the same line.
	 */
	.cta:where(.cta--tone-cover) {
		--cta-field: var(--so-color-cover, var(--so-color-brand));
		--cta-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.cta:where(.cta--tone-cover-2) {
		--cta-field: var(--so-color-cover-2, var(--so-color-inverse));
		--cta-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.cta:where(.cta--tone-cover-3) {
		--cta-field: var(--so-color-cover-3, var(--so-color-accent));
		--cta-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.cta:where(.cta--tone-cover, .cta--tone-cover-2, .cta--tone-cover-3) {
		background-color: var(--cta-field);
		color: var(--cta-on-field);
		--so-surface-ink: var(--cta-on-field);
		--so-surface-ink-text: var(--cta-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--cta-on-field) 86%, var(--cta-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.cta__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.cta__panel {
		--cta-split: 3;
		--cta-cover-split: 7;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	/* The kicker and heading under the rail's ink rule, as every headed band's are. */
	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 40rem;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.cta__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-inline-size: 0;
	}
	.cta__eyebrow {
		margin-block: 0 calc(-1 * var(--so-space-2xs));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	.cta__heading {
		margin: 0;
		max-width: 22em;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.cta__lead {
		margin: 0;
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: var(--so-color-on-inverse);
	}

	:where(.cta--tone-cover, .cta--tone-cover-2, .cta--tone-cover-3) .cta__lead {
		color: inherit;
	}
	:where(.cta--tone-cover, .cta--tone-cover-2, .cta--tone-cover-3) .cta__copy {
		max-width: none;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.cta--tone-cover, .cta--tone-cover-2, .cta--tone-cover-3) .cta__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}

	/* The action and its text link share a baseline and wrap together; every target is at least 44 px. */
	.cta__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		max-inline-size: 100%;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/* The buttons are SoLink's elements, so they are reached through :global() from the row that holds them. */
	:where(.cta__actions) :global(.cta__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/*
	 * The section grid every headed band shares, from a band 56 rem wide inside its gutters: the site's columns and
	 * gutter, the kicker and heading in the rail (a quarter of the columns by default), the lead and actions from the next column
	 * line, with the lead's first line level with the kicker. The row layout sets the actions at the lead's far end.
	 */
	@container (min-width: 56rem) {
		.cta__panel {
			--cta-columns: max(2, var(--so-grid-columns));
			--cta-rail: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--cta-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.cta__copy {
			grid-column: 1 / span var(--cta-rail);
			max-width: none;
		}
		.cta__body {
			grid-column: calc(var(--cta-rail) + 1) / -1;
		}
		.cta__copy:where(:last-child),
		.cta__body:where(:not(.cta__copy + .cta__body)) {
			grid-column: 1 / -1;
		}
		.cta__panel:where(:is(.cta--tone-cover, .cta--tone-cover-2, .cta--tone-cover-3) .cta__panel) {
			--cta-rail: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-cover-split) / 12)), 1);
			align-items: end;
		}
		:where(.cta__copy) + .cta__body {
			padding-block-start: calc(var(--so-space-sm) + 1px);
		}
		:where(.cta--layout-row) .cta__body {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			flex-wrap: wrap;
			gap: var(--so-space-lg);
		}
		:where(.cta--layout-row) .cta__lead {
			flex: 1 1 18rem;
			min-inline-size: 0;
		}
	}
</style>
