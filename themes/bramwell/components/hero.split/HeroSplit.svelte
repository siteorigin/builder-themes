<script>
	/**
	 * The expertise split: text-first copy takes seven of twelve columns and a ruled facts panel (label and value rows
	 * the owner fills in) and/or a framed picture hangs from the other five. With neither, the copy takes the wide
	 * measure on its own, so the opening is as good with no picture and no facts as with both. The copy always comes
	 * first in the document; the media-start layout only swaps the columns from desktop up. The panel is a flat white
	 * box in a hairline, or, open, no box at all: rows hung from one ink rule like the ledger rows further down the page.
	 * A row with a link is a route (employers, candidates): the whole row goes there, with an arrow after its value.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Operations and strategy advisory',
		heading = 'Practical advice for growing independent businesses',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We help owners of established firms make the decisions growth puts in front of them: pricing, hiring, cash and what to stop doing. A small team, a fixed scope and plain answers.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		factsHeading = 'At a glance',
		facts = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_panel = 'ruled',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	// A secondary action that stands alone is the hero's one action, so it is drawn as the primary.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
	// A row with no value is dead weight, so it never shows; a value with no label still does.
	const rows = $derived((facts ?? []).filter((fact) => has(fact.value)));
	const hasPanel = $derived(rows.length > 0);
	const hasPicture = $derived(has(image));
	const aside = $derived(hasPanel && hasPicture ? 'both' : hasPanel ? 'panel' : hasPicture ? 'picture' : 'none');
	/** A row goes somewhere when its link has a destination. */
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--aside-${aside}`,
		`hero--panel-${variant_panel}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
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
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if has(primaryLabel)}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if aside !== 'none'}
			<div class={['hero__aside', so_o?.aside]}>
				{#if hasPicture}
					<figure class={['hero__figure', so_o?.figure]}>
						<!-- Five of the grid's twelve columns from desktop up (the default split), capped by the 1200px container. -->
						<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 480px, (min-width: 1024px) 42vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
					</figure>
				{/if}
				{#if hasPanel}
					<div class={['hero__panel', has(factsHeading) && 'hero__panel--titled', so_o?.panel]}>
						{#if has(factsHeading)}<p data-so-text={so_text?.('factsHeading')} class={['hero__panel-title', so_o?.panelTitle]}>{factsHeading}</p>{/if}
						<dl class="hero__facts">
							{#each rows as fact (fact.id)}
								<div class={['hero__fact', goes(fact.link) && 'hero__fact--linked', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									{#if has(fact.label)}<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>{/if}
									<dd data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{#if goes(fact.link)}<SoLink link={fact.link} appearance="plain" class="hero__fact-link" aria-label={has(fact.label) ? `${fact.label}: ${fact.value}` : undefined}>{fact.value}</SoLink>{:else}{fact.value}{/if}</dd>
								</div>
							{/each}
						</dl>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens. */
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the copy, then the picture and panel, a column until desktop. Its split is how many of
	   twelve columns the copy takes beside them from desktop up. */
	.hero__inner {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}

	/* A small gold square marks the start of the eyebrow: decoration, never the only signal. */
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.hero__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}

	.hero__heading {
		margin-block-start: var(--so-space-md);
		max-width: 16em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Lines of even length, so a phrase is not left alone on the last line or broken from its noun. */
		text-wrap: balance;
	}

	.hero__lead {
		margin-block-start: var(--so-space-lg);
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* Stacked and full width on a phone, a row from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The picture and the panel hang in one column, the picture above the panel. */
	.hero__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* The Image container part: its ratio is the picture's, which fills it. */
	.hero__figure {
		width: 100%;
		max-width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.hero--aside-both) .hero__figure {
		aspect-ratio: 3 / 2;
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-lg);
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 5%, transparent);
	}

	/* The facts panel: a ruled definition list on a flat surface, hairlines between its rows. */
	.hero__panel {
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) .hero__panel {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.hero__panel-title {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding: var(--so-space-md) var(--so-space-lg);
		border-block-end: 1px solid var(--so-color-border);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.hero__panel-title::before {
		content: '';
		flex: none;
		width: 6px;
		height: 6px;
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__panel-title {
		border-block-end-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.hero__facts {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	/* The label stacks over its value on a phone, and sits beside it from 480px. */
	.hero__fact {
		display: grid;
		gap: var(--so-space-xs);
		padding: var(--so-space-md) var(--so-space-lg);
	}
	.hero__fact:where(:not(:last-child)) {
		border-block-end: 1px solid var(--so-color-border);
	}
	:where(.hero--tone-inverse) .hero__fact:where(:not(:last-child)) {
		border-block-end-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__fact-label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}
	/* A value's weight sits between its label's 400 and a title's 600, so the row reads as a pair. */
	/* design-lint-allow literal-font-weight: the fact value's 500 sits between its label's 400 and a title's 600 */
	.hero__fact-value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: 500;
		letter-spacing: var(--so-text-body-tracking);
	}

	/* Open: no box, the rows hung from one ink rule, as the service and process rows below it are. */
	:where(.hero--panel-open) .hero__panel {
		border-width: 1px 0 0;
		border-color: currentColor;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	:where(.hero--panel-open) .hero__panel-title,
	:where(.hero--panel-open) .hero__fact {
		padding-inline: 0;
	}
	:where(.hero--panel-open) .hero__fact:where(:last-child) {
		border-block-end: 1px solid var(--so-color-border);
	}
	:where(.hero--panel-open.hero--tone-muted) .hero__panel-title,
	:where(.hero--panel-open.hero--tone-muted) .hero__fact {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.hero--panel-open.hero--tone-inverse) .hero__fact:where(:last-child) {
		border-block-end-color: color-mix(in srgb, currentColor 22%, transparent);
	}

	/* A route: the whole row is the link. Its label is the choice, set as a title in ink with an arrow in the action
	   colour at the row's end; its value says what happens next, in the quiet colour. */
	.hero__fact:where(.hero__fact--linked) {
		position: relative;
		padding-inline-end: calc(2 * var(--so-space-lg) + 1.25em);
	}
	:where(.hero--panel-open) .hero__fact:where(.hero__fact--linked) {
		padding-inline-end: calc(var(--so-space-lg) + 1.25em);
	}
	:where(.hero--panel-open .hero__fact--linked) .hero__fact-value::after {
		inset-inline-end: 0;
	}
	:where(.hero__fact--linked) .hero__fact-label {
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.hero__fact--linked) .hero__fact-value {
		font-weight: var(--so-text-body-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse .hero__fact--linked) .hero__fact-value {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.hero__fact-value) :global(.hero__fact-link) {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	:where(.hero__fact-value) :global(.hero__fact-link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.hero__fact-value) :global(.hero__fact-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.hero__fact-value) :global(.hero__fact-link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	:where(.hero__fact--linked) .hero__fact-value::after {
		content: '→';
		content: '→' / '';
		position: absolute;
		inset-block-start: var(--so-space-md);
		inset-inline-end: var(--so-space-lg);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-weight: var(--so-text-h3-weight);
	}
	:where(.hero__fact--linked) .hero__fact-value:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__fact--linked:hover) :global(.hero__fact-link) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.hero__fact--linked) .hero__fact-value::after {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.hero__fact--linked:hover) .hero__fact-value::after {
			translate: 3px 0;
		}
		:where(.hero__fact--linked:hover) .hero__fact-value:where(:dir(rtl))::after {
			translate: -3px 0;
		}
	}
	/* A route row is a fingertip tall on a touch screen. */
	@media (pointer: coarse) {
		.hero__fact:where(.hero__fact--linked) {
			min-height: 44px;
		}
	}

	@media (min-width: 480px) {
		.hero__fact {
			grid-template-columns: minmax(6rem, 34%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
		.hero__fact:where(:not(:has(.hero__fact-label))) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* From tablet up the actions sit in a row; a picture with a panel puts the two side by side while stacked. */
	@media (min-width: 768px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
		:where(.hero--aside-both) .hero__aside {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.hero--aside-both) .hero__figure {
			aspect-ratio: 4 / 5;
		}
	}

	/* From desktop the copy and the aside sit on the site's grid, the copy's share of twelve scaled to its column
	   count and rounded once: seven and five by default. The media-start layout gives the aside the start columns. With
	   no picture and no facts the copy takes the first ten columns and the heading its own measure. */
	@media (min-width: 1024px) {
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-media-start) .hero__inner {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		.hero__aside {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__aside {
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--aside-none) .hero__content {
			grid-column: 1 / span 10;
		}
		/* A picture and a panel together stay within the copy's height: a wider picture and a closer panel. */
		:where(.hero--aside-both) .hero__aside {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
		}
		:where(.hero--aside-both) .hero__figure {
			aspect-ratio: 16 / 9;
		}
		:where(.hero--aside-both) .hero__fact,
		:where(.hero--aside-both) .hero__panel-title {
			padding-block: var(--so-space-sm);
		}
	}

	@media print and (not (min-width: 1024px)) {
		.hero__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
	}
</style>
