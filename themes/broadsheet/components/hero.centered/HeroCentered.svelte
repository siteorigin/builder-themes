<script>
	/**
	 * Broadsheet's lead story: a red kicker, the headline at the largest display size, an italic standfirst one step
	 * below it, the actions, and the note set as a byline in the label face. Centred, it is a front page's lead under
	 * the masthead; start-aligned, the headline spans the full measure from the page's start edge and the standfirst
	 * and byline keep to a reading measure under it. No picture and no rules: space does the work.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The winter issue',
		heading = 'Long reads, short weeks',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Six essays on the crossings that hold a city together: its bridges, its river at night and the reading rooms that stay open late.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Issue 14, published 4 December',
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
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element
				this={headingLevel}
				data-so-text={so_text?.('heading')}
				data-appear={headingEntrance === 'words' ? 'words' : undefined}
				class={['hero__heading', so_o?.heading]}
			>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if has(primaryLabel) || has(secondaryLabel)}
			<div class={['hero__actions', so_o?.actions]}>
				{#if has(primaryLabel)}
					<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
				{/if}
				{#if has(secondaryLabel)}
					<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	/* A front page opens with more air than a section: a section's room and half again above, a section's below. */
	.hero {
		padding-block: calc(var(--so-space-section) * 1.25) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.hero__container {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-start) .hero__container {
		align-items: start;
		text-align: start;
	}

	.hero__eyebrow {
		margin-block-end: var(--so-space-md);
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

	/* The lead headline: centred it keeps to a balanced block; start-aligned it runs the full measure. */
	.hero__heading {
		max-width: 22em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	:where(.hero--layout-start) .hero__heading {
		max-width: 20em;
		text-wrap: pretty;
	}

	/* The standfirst: the reading face in italic, one step below the headline, on a reading measure. */
	.hero__lead {
		max-width: min(var(--so-container-reading), 54ch);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}

	/* Stacked full width on a phone; a row from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}

	/* The note is the dateline: the tracked label face with even figures, quiet, close under the standfirst when no
	 * actions come between. */
	.hero__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.hero__note:where(.hero__lead + *) {
		margin-block-start: var(--so-space-sm);
	}
	/* After the actions the note is practical small print, not a dateline: sentence case on a short measure. */
	.hero__note:where(.hero__actions + *) {
		max-width: min(var(--so-container-reading), 44ch);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/* On the dark and brand grounds the quiet text is the ground's own text colour, softened by mixing, not opacity. */
	:where(.hero--tone-inverse) .hero__lead,
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__lead,
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero--layout-start) .hero__actions {
			justify-content: start;
		}
	}
	/* On a tablet the start-aligned headline nearly fills the page, so its last line could hold one word: balanced there. */
	@media (min-width: 600px) and (max-width: 1023.98px) {
		:where(.hero--layout-start) .hero__heading {
			text-wrap: balance;
		}
	}

	/* Centred, the kicker and headline stand on the axis; the standfirst and the note read from one start edge in a
	 * centred reading column under them. */
	.hero__lead:where(.hero--layout-default *),
	.hero__note:where(.hero--layout-default *) {
		width: min(100%, var(--so-container-reading));
		max-width: none;
		text-align: start;
	}

	/* From desktop, Centred is a front-page deck: the kicker and headline stand on the axis across the measure, and the
	 * deck under them splits either side of it, the standfirst ending at the axis and the actions and dateline starting
	 * from it. A standfirst alone returns to the axis. */
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-default *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		.hero__eyebrow:where(.hero--layout-default *),
		.hero__heading:where(.hero--layout-default *) {
			grid-column: 1 / -1;
			justify-self: center;
		}
		.hero__lead:where(.hero--layout-default *) {
			grid-column: 1;
			grid-row: 3 / span 2;
			justify-self: end;
			margin-block-start: var(--so-space-xl);
		}
		.hero__lead:where(.hero--layout-default *):where(:last-child) {
			grid-column: 1 / -1;
			justify-self: center;
		}
		.hero__actions:where(.hero--layout-default *) {
			grid-column: 2;
			grid-row: 3;
			justify-self: start;
			justify-content: start;
			margin-block-start: var(--so-space-xl);
		}
		.hero__note:where(.hero--layout-default *) {
			grid-column: 2;
			justify-self: start;
		}
		.hero__note:where(.hero--layout-default .hero__lead + *) {
			grid-row: 3;
			margin-block-start: calc(var(--so-space-xl) + var(--so-space-2xs));
		}
		.hero__note:where(.hero--layout-default .hero__actions + *) {
			grid-row: 4;
		}
	}
</style>
