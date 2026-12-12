<script>
	/**
	 * The ledger masthead. The eyebrow and heading run wide across the top and close on an ink rule; under the rule the
	 * page's own 4/8 rail begins: the supporting text and the actions in the start rail, and the facts ledger (label and
	 * value cells the owner fills in, each hung from a hairline) with an optional picture in the eight columns beside it,
	 * the same columns the service index below starts on. So the first screen reads as the first page of a brief: what
	 * the firm does, then what to do and what to expect, side by side. With no facts and no picture the text keeps the
	 * start of the grid on its own; every part is optional. On phones it is one column: heading, rule, text, actions,
	 * facts, then the picture. A fact with a link is a route (employers, candidates): the whole cell goes there.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Northline Advisory',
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
	const hasMasthead = $derived(has(eyebrow) || has(heading));
	const hasContent = $derived(has(lead) || hasActions);
	// A row with no value is dead weight, so it never shows; a value with no label still does.
	const rows = $derived((facts ?? []).filter((fact) => has(fact.value)));
	const hasPanel = $derived(rows.length > 0);
	const hasPicture = $derived(has(image));
	const aside = $derived(hasPanel && hasPicture ? 'both' : hasPanel ? 'panel' : hasPicture ? 'picture' : 'none');
	// How many cells the ledger sets across when it has the eight columns to itself: two, three, or two rows of two or three.
	const across = $derived(rows.length <= 3 ? rows.length : rows.length === 4 ? 2 : 3);
	/** A row goes somewhere when its link has a destination. */
	// The picture's width at each screen, for the browser to choose its file: beside the facts it takes four of the
	// twelve columns (half the aside on a tablet); alone it takes the eight.
	const pictureSizes = $derived(
		aside === 'both' ? '(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw' : '(min-width: 1280px) 800px, (min-width: 1024px) 64vw, 100vw'
	);
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
</script>

{#snippet factValue(fact)}{#if goes(fact.link)}<SoLink link={fact.link} appearance="plain" class="hero__fact-link" aria-label={has(fact.label) ? `${fact.label}: ${fact.value}` : undefined}>{fact.value}</SoLink>{:else}{fact.value}{/if}{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--aside-${aside}`,
		!hasContent && 'hero--no-content',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasMasthead}
			<div class={['hero__masthead', (hasContent || aside !== 'none') && 'hero__masthead--ruled', so_o?.masthead]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', String(heading).length > 80 && 'hero__heading--long', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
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
				{#if hasPanel}
					<div class={['hero__panel', !has(factsHeading) && 'hero__panel--untitled', so_o?.panel]}>
						{#if has(factsHeading)}<p data-so-text={so_text?.('factsHeading')} class={['hero__panel-title', so_o?.panelTitle]}>{factsHeading}</p>{/if}
						<!-- Each cell is a term and its description; a value with no label is a plain line of its own. -->
						<div class={['hero__facts', `hero__facts--across-${across}`]}>
							{#each facts ?? [] as fact (fact.id)}
								{#if rows.includes(fact)}
									{@const labelled = has(fact.label)}
									<svelte:element this={labelled ? 'dl' : 'div'} class={['hero__fact', goes(fact.link) && 'hero__fact--linked', !labelled && 'hero__fact--bare', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if labelled}<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>{/if}
										<svelte:element this={labelled ? 'dd' : 'p'} data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{@render factValue(fact)}</svelte:element>
									</svelte:element>
								{/if}
							{/each}
						</div>
					</div>
				{/if}
				{#if hasPicture}
					<figure class={['hero__figure', so_o?.figure]}>
						<SoImage {image} eager={so_eager} sizes={pictureSizes} frame={so_px?.media} class={['hero__media', so_o?.media]} />
					</figure>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens. The hero sits right under the header, so it opens closer than a
	   section does and closes closer still, leaving the next band in view. */
	.hero {
		--hero-hairline: var(--so-color-border);
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		--hero-hairline: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-hairline: color-mix(in srgb, currentColor 24%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: masthead, then the text and the facts, one column until desktop. Its split is how many of
	   twelve columns the text takes beside the facts and picture from desktop up. */
	/* Japanese and other unspaced scripts break between phrases, never inside a word. */
	.hero:where(:lang(ja)) {
		word-break: auto-phrase;
	}
	.hero__inner {
		--hero-split: 4;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The masthead: eyebrow and heading across the top, closed by an ink rule when anything follows it. */
	.hero__masthead {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.hero__masthead:where(.hero__masthead--ruled) {
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid currentColor;
	}

	/* A small gold square marks the start of the eyebrow: decoration, never the only signal. */
	.hero__eyebrow {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* The square centres on the first line, so a label that wraps keeps it beside its first word. */
	.hero__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}

	.hero__heading {
		margin-block-start: var(--so-space-md);
		max-width: 18em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Lines of even length, so a phrase is not left alone on the last line or broken from its noun. */
		text-wrap: balance;
	}
	/* A long heading (past about eighty characters) steps down to the page heading's size on a phone, keeping the
	   display face's tight leading, so the first screen still reaches the action. */
	@media (max-width: 639.98px) {
		.hero__heading:where(.hero__heading--long) {
			font-size: var(--so-text-h1-size);
			letter-spacing: var(--so-text-h1-tracking);
		}
	}
	.hero__eyebrow:where(:only-child),
	.hero__heading:where(:first-child) {
		margin-block-start: 0;
	}

	/* The Copy part: the supporting text and the actions, under the rule. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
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
	}
	.hero__actions:where(.hero__lead + *) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The facts, then the picture. */
	.hero__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-xl);
	}
	:where(.hero--no-content) .hero__aside {
		padding-block-start: var(--so-space-lg);
	}

	/* The Image container part: its ratio is the picture's, which fills it. */
	.hero__figure {
		width: 100%;
		max-width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-md);
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 5%, transparent);
	}

	/* The facts panel: no box, a short label over a ledger of cells, each hung from a hairline. */
	.hero__panel {
		min-width: 0;
	}
	.hero__panel-title {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.hero__facts {
		display: grid;
		align-content: start;
		column-gap: var(--so-grid-gutter);
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid var(--hero-hairline);
	}
	.hero__fact-label {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__fact-label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* A value's weight sits between its label's 400 and a title's 600, so the cell reads as a pair. */
	/* design-lint-allow literal-font-weight: the fact value's 500 sits between its label's 400 and a title's 600 */
	.hero__fact-value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: 500;
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}

	/* A route: the whole cell is the link. Its label is the choice, set as a title in ink with an arrow in the action
	   colour after it; its value says what happens next, in the quiet colour. */
	.hero__fact:where(.hero__fact--linked) {
		position: relative;
	}
	:where(.hero__fact--linked) .hero__fact-label {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.hero__fact--linked) .hero__fact-label::after,
	:where(.hero__fact--linked.hero__fact--bare) .hero__fact-value::after {
		content: '→';
		content: '→' / '';
		color: var(--so-surface-ink, var(--so-color-brand));
		pointer-events: none;
	}
	:where(.hero--tone-inverse .hero__fact--linked) .hero__fact-label::after,
	:where(.hero--tone-inverse .hero__fact--linked.hero__fact--bare) .hero__fact-value::after {
		color: inherit;
	}
	:where(.hero__fact--linked.hero__fact--bare) .hero__fact-value::after {
		margin-inline-start: var(--so-space-xs);
	}
	:where(.hero__fact--linked) .hero__fact-label:where(:dir(rtl))::after,
	:where(.hero__fact--linked.hero__fact--bare) .hero__fact-value:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.hero__fact--linked:not(.hero__fact--bare)) .hero__fact-value {
		font-weight: var(--so-text-body-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse .hero__fact--linked:not(.hero__fact--bare)) .hero__fact-value {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.hero__fact-value) :global(.hero__fact-link) {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	/* The link's own box stretches over the whole cell, so the label, the arrow and the space around them all go there. */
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
	@media (hover: hover) {
		:where(.hero__fact--linked:hover) .hero__fact-label,
		:where(.hero__fact--linked.hero__fact--bare:hover) :global(.hero__fact-link) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.hero__fact--linked) .hero__fact-label::after {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.hero__fact--linked:hover) .hero__fact-label::after {
			translate: 3px 0;
		}
		:where(.hero__fact--linked:hover) .hero__fact-label:where(:dir(rtl))::after {
			translate: -3px 0;
		}
	}
	/* A route is a fingertip tall on a touch screen. */
	@media (pointer: coarse) {
		.hero__fact:where(.hero__fact--linked) {
			min-height: 44px;
		}
	}

	/* From tablet the actions sit in a row, the ledger sets its cells two across, and a picture with facts sits beside
	   them in the second column. */
	@media (min-width: 768px) {
		.hero {
			padding-block: var(--so-space-2xl);
		}
	}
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
		.hero__facts:where(:not(.hero__facts--across-1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three facts with the width to themselves set three across, so none is left alone on a second row. */
		:where(.hero--aside-panel) .hero__facts:where(.hero__facts--across-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Beside facts, the picture hangs from the facts' first hairline, below their label: the two share rows. */
		:where(.hero--aside-both) .hero__aside {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: auto auto;
			gap: 0 var(--so-grid-gutter);
			align-items: start;
		}
		:where(.hero--aside-both) .hero__panel {
			display: grid;
			grid-row: 1 / span 2;
			grid-template-rows: subgrid;
		}
		:where(.hero--aside-both) .hero__panel-title {
			grid-row: 1;
		}
		:where(.hero--aside-both) .hero__facts {
			grid-row: 2;
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.hero--aside-both) .hero__figure {
			grid-row: 2;
		}
		/* Picture first: it takes the first of the two columns and the facts the second; on a phone the facts still
		   come first, beside the actions they explain. */
		:where(.hero--aside-both.hero--layout-media-start) .hero__figure {
			grid-column: 1;
		}
		:where(.hero--aside-both.hero--layout-media-start) .hero__panel {
			grid-column: 2;
		}
		:where(.hero--aside-picture) .hero__figure {
			aspect-ratio: 21 / 9;
		}
	}

	/* From desktop the masthead spans the site's grid and the rail begins under its rule: the text takes its share of
	   the columns (four of twelve by default, rounded once to the grid's count) and the facts and picture take the
	   rest, the columns the service index below starts on. Three cells set three across, four two by two, five or six
	   three across. */
	@media (min-width: 1024px) {
		.hero {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.hero__masthead {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.hero__content {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
		}
		.hero__aside {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			padding-block-start: var(--so-space-lg);
		}
		/* With nothing beside it the text keeps the start of the grid at its reading measure. */
		:where(.hero--aside-none) .hero__content {
			grid-column: 1 / -1;
		}
		/* In the rail the actions share its width, and take a row each when they do not fit side by side. */
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			flex: 1 1 auto;
		}
		:where(.hero--aside-none) :where(.hero__actions) :global(:is(.hero__primary, .hero__secondary)) {
			flex: 0 1 auto;
		}
		/* With no text under the rule the facts take the whole width. */
		:where(.hero--no-content) .hero__aside {
			grid-column: 1 / -1;
		}
		/* A single fact spans the ledger, its hairline the full width of the rule above, never stopping mid-air. */
		:where(.hero--aside-panel) .hero__facts:where(.hero__facts--across-1) {
			grid-template-columns: minmax(0, 1fr);
		}
		/* With no label over the facts, their first row hangs from the masthead's own rule rather than a second hairline
		   a step below it. */
		:where(.hero--aside-panel .hero__panel--untitled .hero__facts) > .hero__fact:where(:first-child),
		:where(.hero--aside-panel .hero__panel--untitled .hero__facts:not(.hero__facts--across-1)) > .hero__fact:where(:nth-child(2)),
		:where(.hero--aside-panel .hero__panel--untitled .hero__facts--across-3) > .hero__fact:where(:nth-child(3)) {
			padding-block-start: 0;
			border-block-start: 0;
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
