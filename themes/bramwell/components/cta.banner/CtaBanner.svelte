<script>
	/**
	 * A closing invitation. A button, a second route (often a direct line) and a note on what follows.
	 * In a wide panel a rule divides the words from the actions. A short page can use the compact line.
	 * The closing band meets the footer without a second rule between them.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Northline Advisory',
		heading = 'Tell us what is happening in the business',
		headingLevel = 'h2',
		lead = 'Start with the decision you need to make and when you need to make it. We’ll tell you whether we can help and who would do the work.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		secondaryStyle = 'text',
		note = 'If you have a deadline, include it in your message.',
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
	const hasPrimary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const hasSecondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasButtons = $derived(hasPrimary || hasSecondary);
	const hasActions = $derived(hasButtons || has(note));
	// A direct line that stands alone is the section's one action, so it is drawn as the button.
	const lineAppearance = $derived(has(primaryLabel) && has(primaryLink) ? secondaryStyle : 'primary');
</script>

{#snippet actions()}
	<div class={['cta__actions', so_o?.actions]}>
		{#if hasPrimary}
			<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
		{/if}
		{#if hasSecondary}
			<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={lineAppearance} class={['cta__link', lineAppearance === 'text' && 'cta__link--text', so_o?.link]}>{secondaryLabel}</SoLink>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['cta__note', so_o?.note]}>{note}</p>{/if}
	</div>
{/snippet}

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
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				{#if variant_layout === 'line'}
					{@render actions()}
				{:else}
					<div class={['cta__actions-column', so_o?.actionsColumn]}>{@render actions()}</div>
				{/if}
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* The band is the page's ground, or the soft ground, or the dark one: whatever the tone, the base stylesheet sets
	   the colours drawn on it (buttons, links, focus rings) from the tone class on this root. */
	.cta {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(.cta--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The closing band has a ground of its own. A brand-coloured band keeps the site's brand pair. */
	.cta:where(.cta--tone-close) {
		--cta-close: var(--so-color-close, var(--so-color-brand));
		--cta-on-close: var(--so-color-on-close, var(--so-color-on-brand));
	}
	.cta:where(.cta--tone-brand) {
		--cta-close: var(--so-color-brand);
		--cta-on-close: var(--so-color-on-brand);
	}
	.cta:where(.cta--tone-brand, .cta--tone-close) {
		--so-surface-ink: var(--cta-on-close);
		--so-surface-ink-text: var(--cta-close);
		--so-surface-ink-hover: color-mix(in srgb, var(--cta-on-close) 88%, var(--cta-close));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background: var(--cta-close);
		color: var(--cta-on-close);
	}

	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The panel part: a flat white box in a hairline, copy then actions, a column until desktop. */
	.cta__panel {
		--cta-split: 8;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		/* A minimum height taller than the copy and actions centres them in the panel. */
		justify-content: center;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		text-align: start;
	}
	/* The dark, brand and closing tones are the band itself: no box, one hairline ruling the content from the top. */
	:where(.cta--tone-inverse, .cta--tone-brand, .cta--tone-close) .cta__panel {
		padding-inline: 0;
		padding-block: var(--so-space-md) 0;
		border-width: 1px 0 0;
		border-color: color-mix(in srgb, currentColor 45%, transparent);
		border-radius: 0;
		background: none;
		color: inherit;
	}
	/* The closing band is the page's closing ask, directly above the footer's firm rule: the change of ground is its
	   edge, so it draws no rule of its own and the footer's rule stays the only one there. */
	:where(.cta--tone-close) .cta__panel {
		padding-block-start: 0;
		border-width: 0;
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.cta__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	/* The label takes the band's own ink. */
	:where(.cta--tone-brand, .cta--tone-close) .cta__eyebrow {
		color: var(--cta-on-close);
	}

	.cta__heading {
		margin-block-start: var(--so-space-sm);
		max-width: 13em;
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.cta__heading:where(:first-child) {
		margin-block-start: 0;
	}
	.cta__lead {
		margin-block-start: var(--so-space-lg);
		max-width: 32em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.cta--tone-brand, .cta--tone-close) .cta__lead {
		color: color-mix(in srgb, var(--cta-on-close) 86%, var(--cta-close));
	}

	/* The button, the direct line and the microcopy: stacked and full width on a phone. */
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.cta__actions) :global(.cta__action),
	:where(.cta__actions) :global(.cta__link:where(:not(.cta__link--text))) {
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__link--text) {
		align-self: start;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	.cta__note {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.cta--tone-brand, .cta--tone-close) .cta__note {
		color: color-mix(in srgb, var(--cta-on-close) 82%, var(--cta-close));
	}

	@media (min-width: 768px) {
		.cta__panel {
			padding-block: var(--so-space-2xl);
			padding-inline: var(--so-space-2xl);
		}
		:where(.cta--tone-inverse, .cta--tone-brand, .cta--tone-close) .cta__panel {
			padding-inline: 0;
			padding-block: var(--so-space-xl) 0;
		}
		:where(.cta--tone-close) .cta__panel {
			padding-block-start: 0;
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		:where(.cta__actions) :global(.cta__action),
		:where(.cta__actions) :global(.cta__link:where(:not(.cta__link--text))) {
			width: fit-content;
		}
		/* The microcopy always takes a line of its own under the actions, however much room the row has. */
		.cta__note {
			flex-basis: 100%;
			max-width: none;
		}
	}

	/* From desktop the Beside layout hangs the actions from a hairline beside the copy, level with its last line.
	   The copy starts with eight of twelve columns, its last one clear. */
	@media (min-width: 1024px) {
		:where(.cta--layout-default) .cta__panel {
			display: grid;
			--cta-columns: max(2, var(--so-grid-columns));
			--cta-span: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-split) / 12)), 1);
			grid-template-columns: repeat(var(--cta-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		:where(.cta--layout-default) .cta__copy {
			container-type: inline-size;
			grid-column: 1 / span var(--cta-span);
			/* Leave the last track clear only when there are five others left for the heading. */
			--cta-inset: clamp(0, var(--cta-span) - 5, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--cta-inset) / var(--cta-span));
		}
		:where(.cta--layout-default) .cta__heading {
			font-size: clamp(var(--so-text-h2-size), 13cqi, var(--so-text-h1-size));
		}
		:where(.cta--layout-default) .cta__actions-column {
			grid-column: calc(var(--cta-span) + 1) / -1;
			min-width: 0;
		}
		:where(.cta--layout-default) .cta__actions {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 1px solid var(--so-color-border);
		}
		:where(.cta--layout-default:is(.cta--tone-inverse, .cta--tone-brand, .cta--tone-close)) .cta__actions {
			border-inline-start-color: color-mix(in srgb, currentColor 28%, transparent);
		}
		/* With no copy beside it, the actions keep the first columns. */
		:where(.cta--layout-default) .cta__actions-column:where(:first-child, :not(:has(:global(.cta__action), :global(.cta__link)))) {
			grid-column: 1 / span round(var(--cta-columns) * 7 / 12, 1);
		}
		:where(.cta--layout-default .cta__actions-column:first-child) .cta__actions {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.cta--layout-default) .cta__copy:where(:only-child) {
			grid-column: 1 / span round(var(--cta-columns) * 9 / 12, 1);
			padding-inline-end: 0;
		}
		/* A note with no button beside it is a line of the copy, not an action: no hairline, on the copy's edge. */
		:where(.cta--layout-default) .cta__actions:where(:not(:has(:global(.cta__action), :global(.cta__link)))) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}
	/* One line: a small invitation for the foot of a short page, the question and the button level with each other. */
	.cta:where(.cta--layout-line) {
		padding-block: var(--so-space-xl);
	}
	:where(.cta--layout-line) .cta__heading {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.cta--layout-line) .cta__lead {
		margin-block-start: var(--so-space-sm);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.cta__lead:where(:first-child) {
		margin-block-start: 0;
	}
	@media (min-width: 1024px) {
		:where(.cta--layout-line) .cta__panel {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			padding-block: var(--so-space-lg);
		}
		:where(.cta--layout-line:is(.cta--tone-close, .cta--tone-inverse, .cta--tone-brand)) .cta__panel {
			padding-block: 0;
			border-block-start-width: 0;
		}
		:where(.cta--layout-line) .cta__copy {
			flex: 1 1 auto;
		}
		/* A long second destination can wrap without crowding the question off the line.
		   Keep the note visible here too, particularly when it explains what a visitor can send. */
		:where(.cta--layout-line) .cta__actions:where(:not(:only-child)) {
			flex: 0 1 auto;
			max-width: 48%;
		}
	}
</style>
