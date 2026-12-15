<script>
	/**
	 * The headline is the picture. Keep its practical line on a rule beneath it. A longer statement can
	 * stand beside the ways to take part, but only while there is something on each side.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open Hands Initiative',
		heading = 'A place at the table',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Bring a neighbour or come on your own. We cook together on Wednesdays and sit down to eat at noon.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Lunch from noon to 2 pm at Millbrook Community Hall, 12 Cedar Lane',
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

	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	const hasCopy = $derived(has(lead) || hasActions || has(note));
	const hasContent = $derived(has(eyebrow) || has(heading) || hasCopy);
	const split = $derived(variant_layout === 'split' && has(heading) && hasCopy);
	// Cleared of everything (and with no background picture), a published page leaves the section out; the editor keeps it.
	const shown = $derived(hasContent || !!so_px?.root || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', split && 'hero__content--paired', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['hero__title', so_o?.titleColumn]}>
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
							class={['hero__heading', so_o?.heading]}
						>{heading}</svelte:element>
					</div>
				{/if}
				{#if hasCopy}
					<div class={['hero__copy', so_o?.copyColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if hasPrimary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if hasSecondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['hero__action', 'hero__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		/* The opening ground of the look, as under the board. */
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-default) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* All three arrangements sit inside the same page margins. */
	.hero__container {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Content part: a column. Its gap is the label to heading step; every larger step is the element's own top
	   margin, so each gap has one owner. */
	.hero__content {
		--centered-heading-share: 7;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		max-width: 52rem;
		overflow-wrap: anywhere;
	}
	:where(.hero--layout-centered) .hero__content {
		margin-inline: auto;
		align-items: center;
		text-align: center;
	}
	:where(.hero--layout-centered) .hero__heading,
	:where(.hero--layout-centered) .hero__lead {
		text-wrap: balance;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}

	/* One over the other, the heading and the copy are lines of the one column; beside each other, columns of their own. */
	.hero__title,
	.hero__copy {
		display: contents;
	}

	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}

	.hero__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.hero__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-brand) 90%, var(--so-color-brand));
	}

	/* The primary action, then the route: a plain link with an arrow. A phone stretches the primary across the page. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		max-width: 100%;
		gap: var(--so-space-xs) var(--so-space-lg);
		width: 100%;
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__route) {
		display: inline-block;
		align-self: start;
		width: auto;
		max-width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
		text-align: start;
	}
	:where(.hero__actions) :global(.hero__route)::after {
		display: inline-block;
		content: '→';
		content: '→' / '';
		margin-inline-start: var(--so-space-xs);
	}
	:where(.hero__actions) :global(.hero__route:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__actions) :global(.hero__route:where(:hover)) {
			color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The practical line: one small sentence on a hairline, the way a noticeboard states its hours. */
	.hero__note {
		width: 100%;
		max-width: 34em;
		margin-block-start: var(--so-space-lg);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--so-color-border);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-muted) .hero__note {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.hero--tone-inverse) .hero__note {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__note {
		border-color: color-mix(in srgb, currentColor 30%, transparent);
		color: color-mix(in srgb, var(--so-color-on-brand) 90%, var(--so-color-brand));
	}

	/* A section reduced to one note or one button needs no gap before it. */
	:where(.hero__copy:only-child) .hero__actions:where(:first-child),
	:where(.hero__copy:only-child) .hero__note:where(:first-child),
	:where(.hero__copy:only-child) .hero__lead:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.hero__copy:only-child) .hero__note:where(:first-child) {
		padding-block-start: 0;
		border: none;
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero__actions) :global(.hero__route) {
			align-self: auto;
		}
	}

	/* Statement beside routes: the heading in the first columns of the page, and the lead, the actions and the note in the
	   last, from the heading's first line. Each column is as tall as its own words, so a tall heading never stretches the
	   gaps between the lead, the actions and the note. */
	@media (min-width: 1024px) {
		.hero__content:where(.hero__content--paired) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--centered-heading-share) / 12) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			max-width: none;
		}
		:where(.hero__content--paired) .hero__eyebrow {
			grid-column: 1;
			grid-row: 1;
			margin-block-end: var(--so-space-xs);
		}
		:where(.hero__content--paired) .hero__title {
			display: block;
			grid-column: 1;
			grid-row: 2;
			min-width: 0;
		}
		:where(.hero__content--paired) .hero__copy {
			display: flex;
			flex-direction: column;
			row-gap: inherit;
			grid-column: 2;
			grid-row: 2;
			min-width: 0;
		}
		:where(.hero__content--paired) .hero__heading {
			max-width: 12em;
		}
		:where(.hero__content--paired) .hero__lead {
			margin-block-start: var(--so-space-xs);
		}
	}

	/* The words that stand on the opening ground take its inks. */
	:where(.hero--tone-default) .hero__eyebrow {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	:where(.hero--tone-default) .hero__note,
	:where(.hero--tone-default) .hero__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.hero--layout-centered .hero__actions) :global(.hero__route) {
		align-self: center;
		text-align: center;
	}
</style>
