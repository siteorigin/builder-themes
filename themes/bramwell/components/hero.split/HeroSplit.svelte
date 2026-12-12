<script>
	/**
	 * The evidence field. The eyebrow and heading run wide across the top; under them the page's own 4/8 rail begins:
	 * the supporting text and the actions hang from an ink rule in the start rail, and beside it a wide field on a
	 * ground of its own runs out to the window's edge and down to the section's foot, holding what a prospective client
	 * came to check. The Evidence option says how the facts are set there: a numbered index, numbered steps side by
	 * side, two or more doors for different visitors, or a short record under a title. A picture joins them in the
	 * field, flush to its edges: beside the index and the record, as a strip above the steps and the doors. With the
	 * Full height layout the heading joins the rail and the field runs the whole height of the opening; Along the foot
	 * makes the field a band across the window under a full-width heading; Panorama opens on the picture, edge to edge;
	 * and Picture in the rail gives the picture the rail, top to bottom, with everything else beside it.
	 * Every part is optional, and with no facts and no picture the text keeps the start of the grid on its own. On
	 * phones it is one column: heading, text, actions, then the field from edge to edge. A fact with a link is a route:
	 * the whole row or door goes there.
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
		variant_panel = 'ledger',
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
	// A row with neither a value nor somewhere to go is dead weight, so it never shows.
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
	const rows = $derived((facts ?? []).filter((fact) => has(fact.value) || (has(fact.label) && goes(fact.link))));
	const hasPanel = $derived(rows.length > 0);
	const hasPicture = $derived(has(image));
	const aside = $derived(hasPanel && hasPicture ? 'both' : hasPanel ? 'panel' : hasPicture ? 'picture' : 'none');
	// Five or six rows of an index with the field to itself run in two columns, so the field keeps its height.
	const paired = $derived(variant_panel === 'index' && ((aside === 'panel' && (variant_layout === 'default' || variant_layout === 'media-start') && rows.length > 4) || (variant_layout === 'picture-rail' && rows.length > 3)));
	// A band across the page sets up to four rows side by side, five in one line and six in two.
	const across = $derived(rows.length > 5 ? 3 : Math.max(rows.length, 1));
	// A panorama, or a picture in the rail, is only that with its picture; without one the record keeps its usual place.
	const layout = $derived((variant_layout === 'panorama' || variant_layout === 'picture-rail') && aside !== 'both' && aside !== 'picture' ? 'default' : variant_layout);
	// The picture's width at each screen, for the browser to choose its file.
	const strip = $derived(variant_panel === 'steps' || variant_panel === 'routes' || variant_layout === 'column' || variant_layout === 'foot');
	const pictureSizes = $derived(variant_layout === 'panorama' ? '100vw' : (aside === 'both' && !strip) || variant_layout === 'picture-rail' ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 1024px) 67vw, 100vw');
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${layout}`,
		`hero--panel-${variant_panel}`,
		`hero--aside-${aside}`,
		!hasContent && 'hero--no-content',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]} style:--hero-across={across}>
		{#if hasMasthead}
			<div class={['hero__masthead', so_o?.masthead]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', String(heading).length > 64 && 'hero__heading--long', so_o?.heading]}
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
						<!-- Each fact is a term and its description; one with a single line of words is a plain line. -->
						<div class={['hero__facts', `hero__facts--count-${rows.length}`, paired && 'hero__facts--paired']}>
							{#each facts ?? [] as fact (fact.id)}
								{#if rows.includes(fact)}
									{@const labelled = has(fact.label) && has(fact.value)}
									<svelte:element this={labelled ? 'dl' : 'div'} class={['hero__fact', goes(fact.link) && 'hero__fact--linked', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if has(fact.label)}<svelte:element this={labelled ? 'dt' : 'p'} data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{#if goes(fact.link)}<SoLink link={fact.link} appearance="plain" class="hero__fact-link">{fact.label}</SoLink>{:else}{fact.label}{/if}</svelte:element>{/if}
										{#if has(fact.value)}<svelte:element this={labelled ? 'dd' : 'p'} data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{#if goes(fact.link) && !labelled}<SoLink link={fact.link} appearance="plain" class="hero__fact-link">{fact.value}</SoLink>{:else}{fact.value}{/if}</svelte:element>{/if}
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
	/* Each tone paints its ground from the core tokens, and the field beside the rail takes the other one: the theme's
	   evidence colours where it has them, the dark section's or the card's on any other theme. */
	.hero {
		--hero-field: var(--so-color-field, var(--so-color-inverse));
		--hero-on-field: var(--so-color-on-field, var(--so-color-on-inverse));
		--hero-mark: var(--so-color-field-mark, var(--so-color-accent));
		--hero-quiet: var(--so-color-muted);
		/* How far the field runs past the container to the window's edge. */
		--hero-bleed: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-xl) 0;
		padding-inline: var(--so-container-gutter);
		/* The field runs to the window's edge, scrollbar and all, and is cut there. */
		overflow-x: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-field: var(--so-color-plate, var(--so-color-surface));
		--hero-on-field: var(--so-color-on-plate, var(--so-color-text));
		--hero-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--aside-none) {
		padding-block-end: var(--so-space-2xl);
	}
	/* Japanese and other unspaced scripts break between phrases, never inside a word. */
	.hero:where(:lang(ja)) {
		word-break: auto-phrase;
	}

	/* The Container part: masthead, then the text and the field, one column until desktop. Its split is how many of
	   twelve columns the text takes beside the field from desktop up. */
	.hero__inner {
		--hero-split: 4;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.hero__masthead {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* A small ochre square marks the start of the eyebrow: decoration, never the only signal. */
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
		width: 8px;
		height: 8px;
		margin-block: calc((1lh - 8px) / 2);
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: inherit;
	}
	.hero__heading {
		margin-block-start: var(--so-space-md);
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	/* A long heading (past about sixty characters) steps down to the page heading's size, so the field under it keeps
	   its place on the first screen. */
	.hero__heading:where(.hero__heading--long) {
		max-width: 18em;
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.hero__eyebrow:where(:only-child),
	.hero__heading:where(:first-child) {
		margin-block-start: 0;
	}

	/* The Copy part: the supporting text and the actions, in the rail. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		padding-block: var(--so-space-md) var(--so-space-xl);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--hero-quiet);
		text-wrap: pretty;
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

	/* The field: its ground runs past the container on both sides of a phone, and past its end from desktop up. What is
	   drawn straight on it (links, focus rings) takes the field's own ink. */
	.hero__aside {
		--so-surface-ink: var(--hero-on-field);
		--so-surface-ink-text: var(--hero-field);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--hero-hairline: color-mix(in srgb, currentColor 24%, transparent);
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin-inline: calc(-1 * var(--so-container-gutter));
		background: var(--hero-field);
		color: var(--hero-on-field);
	}
	.hero__panel {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	.hero__panel-title {
		font-stretch: var(--so-space-heading-width, 100%);
		padding-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.hero__facts {
		container-type: inline-size;
		display: grid;
		flex: 1 1 auto;
		column-gap: var(--so-grid-gutter);
		font-variant-numeric: tabular-nums;
		counter-reset: hero-fact;
	}
	.hero__fact {
		position: relative;
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--hero-hairline);
		counter-increment: hero-fact;
	}
	.hero__fact-label {
		margin: 0;
		font-stretch: var(--so-space-heading-width, 100%);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.hero__fact-value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: color-mix(in srgb, var(--hero-on-field) 80%, var(--hero-field));
		text-wrap: pretty;
	}

	/* A route: the link's own box stretches over the whole row or door, with an arrow at its end. */
	.hero__fact:where(.hero__fact--linked) {
		padding-inline-end: var(--so-space-2xl);
	}
	.hero__fact:where(.hero__fact--linked)::after {
		content: '→';
		content: '→' / '';
		position: absolute;
		inset-block-start: var(--so-space-md);
		inset-inline-end: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		pointer-events: none;
	}
	.hero__fact:where(.hero__fact--linked:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.hero__fact) :global(.hero__fact-link) {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	:where(.hero__fact) :global(.hero__fact-link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.hero__fact) :global(.hero__fact-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.hero__fact) :global(.hero__fact-link:where(:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: -4px;
	}
	@media (hover: hover) {
		:where(.hero__fact--linked:hover) :global(.hero__fact-link) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.18em;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.hero__fact:where(.hero__fact--linked)::after {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.hero__fact:where(.hero__fact--linked:hover)::after {
			translate: 4px 0;
		}
		.hero__fact:where(.hero__fact--linked:hover:dir(rtl))::after {
			translate: -4px 0;
		}
	}

	/* The index: the number in a column of its own, the title, its line under it or beside it where there is room. */
	:where(.hero--panel-index) .hero__fact {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-content: center;
		row-gap: var(--so-space-2xs);
	}
	:where(.hero--panel-index, .hero--panel-steps) .hero__fact::before {
		content: counter(hero-fact, decimal-leading-zero);
		content: counter(hero-fact, decimal-leading-zero) / '';
		font-family: var(--so-text-numeral-family, var(--so-text-h3-family));
		font-size: var(--so-text-numeral-size, var(--so-text-lead-size));
		line-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		font-weight: var(--so-text-numeral-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-numeral-tracking, normal);
		color: var(--hero-mark);
	}
	/* Ochre would be faint on a light field, so the numbers take the field's ink there. */
	.hero:where(.hero--tone-inverse) {
		--hero-mark: color-mix(in srgb, var(--hero-on-field) 72%, var(--hero-field));
	}
	:where(.hero--panel-index) .hero__fact-label,
	:where(.hero--panel-index) .hero__fact-value {
		grid-column: 2;
	}
	:where(.hero--panel-index) .hero__fact:where(.hero__fact--linked)::after {
		inset-block: 0;
		align-content: center;
	}
	@container (min-width: 560px) {
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact {
			grid-template-columns: 3rem minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: center;
		}
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact-value {
			grid-column: 3;
		}
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact-label:where(:only-child) {
			grid-column: 2 / -1;
		}
	}

	/* The record: a title, then small labels over their values. */
	:where(.hero--panel-ledger) .hero__panel-title {
		padding-block-end: var(--so-space-lg);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.88);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.hero--panel-ledger) .hero__fact {
		padding-block: var(--so-space-sm) var(--so-space-md);
	}
	:where(.hero--panel-ledger) .hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: color-mix(in srgb, var(--hero-on-field) 76%, var(--hero-field));
	}
	:where(.hero--panel-ledger) .hero__fact-value {
		/* design-lint-allow literal-font-weight: the value's 500 sits between its label's 400 and a title's 600 */
		font-weight: 500;
		color: inherit;
	}
	:where(.hero--panel-ledger) .hero__fact-label:where(:only-child) {
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-button-weight);
		color: inherit;
	}
	:where(.hero--panel-ledger) .hero__fact:where(.hero__fact--linked)::after {
		inset-block-start: var(--so-space-sm);
		font-size: var(--so-text-body-size);
	}

	/* The steps: a large number over each, side by side from tablet up. */
	:where(.hero--panel-steps) .hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}

	/* The doors: each route a ground of its own, its words as large as a section's heading, the whole door the link. */
	:where(.hero--panel-routes) .hero__panel {
		flex: 1 1 auto;
		padding: 0;
	}
	:where(.hero--panel-routes) .hero__panel-title {
		padding: var(--so-space-md) var(--so-container-gutter);
	}
	:where(.hero--panel-routes) .hero__facts {
		gap: 0;
	}
	:where(.hero--panel-routes) .hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg) var(--so-container-gutter);
		border-block-start: 0;
	}
	:where(.hero--panel-routes) .hero__fact:where(:nth-child(2n)) {
		--hero-on-field: var(--so-color-on-door, var(--so-color-inverse));
		--hero-field: var(--so-color-door, var(--so-color-accent));
		background: var(--hero-field);
		color: var(--hero-on-field);
	}
	:where(.hero--panel-routes) .hero__fact-label {
		padding-inline-end: var(--so-space-2xl);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.hero--panel-routes) .hero__fact-value {
		max-width: 22em;
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	:where(.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
		inset-block-start: var(--so-space-lg);
		inset-inline-end: var(--so-container-gutter);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
	}

	/* The picture, flush to the field's edges. Its ratio is the Image container part's, and it grows to fill the field. */
	.hero__figure {
		position: relative;
		flex: 1 0 auto;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 2 / 1;
		object-fit: cover;
	}
	:where(.hero__figure) :global(.hero__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: inherit;
		object-position: inherit;
	}
	/* On a phone the picture opens the field, under the actions, and the words follow it. */
	:where(.hero--aside-both) .hero__figure {
		order: -1;
	}
	:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__figure {
		aspect-ratio: 5 / 2;
	}

	/* A panorama opens the page on a phone too, over the heading. */
	@media (max-width: 1023.98px) {
		:where(.hero--layout-panorama) .hero__aside {
			order: -1;
			margin-block: calc(-1 * var(--so-space-xl)) var(--so-space-xl);
		}
		:where(.hero--layout-panorama.hero--aside-both) .hero__figure {
			aspect-ratio: 2 / 1;
		}
	}

	@media (min-width: 768px) {
		.hero {
			padding-block-start: var(--so-space-2xl);
		}
		:where(.hero--layout-panorama) .hero__aside {
			margin-block-start: calc(-1 * var(--so-space-2xl));
		}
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
		.hero__facts:where(.hero__facts--paired),
		:where(.hero--panel-ledger.hero--aside-panel) .hero__facts:where(:not(.hero__facts--count-1)),
		:where(.hero--panel-routes, .hero--panel-steps) .hero__facts:where(:not(.hero__facts--count-1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.hero--panel-steps) .hero__facts:where(.hero__facts--count-3, .hero__facts--count-5, .hero__facts--count-6),
		:where(.hero--panel-routes) .hero__facts:where(.hero__facts--count-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.hero__panel {
			padding-block: var(--so-space-xl);
		}
		:where(.hero--panel-routes) .hero__fact {
			justify-content: space-between;
			min-height: 16rem;
		}
	}

	/* From desktop the rail begins under the masthead: the text takes its share of the columns (four of twelve by
	   default, rounded once to the grid's count) and the field the rest, out to the window's edge. The opening is as tall
	   as the first screen under a 64px header, up to 46rem, so the field's foot is the fold. */
	@media (min-width: 1024px) {
		.hero {
			min-height: min(calc(100vh - 4.0625rem), 46rem);
			padding-block-start: calc(var(--so-space-2xl) + var(--so-space-2xs));
		}
		/* Text alone, or a short record with no picture, is as tall as what it says. */
		.hero:where(.hero--aside-none, .hero--aside-panel.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot)) {
			min-height: 0;
		}
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: auto minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.hero__masthead {
			grid-row: 1;
			grid-column: 1 / -1;
			/* A look with larger openings takes the room back here, so the field's last row stays above the fold. */
			padding-block-end: max(var(--so-space-lg), calc(var(--so-space-2xl) - 2 * max(0px, var(--so-text-display-size) - 4.75rem)));
		}
		/* The rail opens on one ink rule, level with the field's top edge. */
		.hero__content {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
			padding-block: var(--so-space-lg) var(--so-space-xl);
			border-block-start: 1px solid currentColor;
		}
		/* Alone in the rail beside a field, the text is set a step larger. */
		.hero__lead {
			font-size: calc(var(--so-text-lead-size) * 1.15);
			line-height: 1.45;
		}
		.hero__actions:where(.hero__lead + *) {
			margin-block-start: var(--so-space-xl);
		}
		.hero__aside {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			margin-inline: 0 calc(-1 * var(--hero-bleed));
		}
		.hero__panel {
			flex: 1 1 auto;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-xl) var(--hero-bleed);
		}
		/* With no title over them the first row hangs from the field's own edge. */
		.hero__panel:where(.hero__panel--untitled) {
			padding-block: 0;
		}
		:where(.hero__panel--untitled .hero__facts:not(.hero__facts--paired)) > .hero__fact:where(:first-child),
		:where(.hero__panel--untitled .hero__facts--paired) > .hero__fact:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
		:where(.hero--aside-none) .hero__content {
			grid-column: 1 / -1;
		}
		:where(.hero--no-content) .hero__aside {
			grid-column: 1 / -1;
			margin-inline-start: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--no-content) .hero__panel {
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			flex: 1 1 auto;
		}
		:where(.hero--aside-none) :where(.hero__actions) :global(:is(.hero__primary, .hero__secondary)) {
			flex: 0 1 auto;
		}
		:where(.hero--panel-index) .hero__facts {
			grid-auto-rows: 1fr;
		}
		:where(.hero--panel-ledger) .hero__facts {
			align-content: start;
		}
		:where(.hero--panel-ledger) .hero__panel {
			padding-block: var(--so-space-xl);
		}
		:where(.hero--panel-steps) .hero__fact {
			padding-block-start: var(--so-space-lg);
		}
		:where(.hero--panel-routes) .hero__panel {
			padding: 0;
		}
		:where(.hero--panel-routes) .hero__fact {
			padding: var(--so-space-lg) var(--so-space-xl) var(--so-space-xl);
		}
		:where(.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			inset-inline-end: var(--so-space-xl);
		}

		.hero__figure {
			aspect-ratio: auto;
			min-height: 16rem;
		}
		/* Beside the index the picture fills its side of the field. */
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__aside {
			flex-direction: row;
		}
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__figure {
			flex: 1 1 50%;
			order: 1;
		}
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__panel {
			flex: 1 1 50%;
			padding-inline-end: var(--so-space-xl);
		}
		:where(.hero--aside-both.hero--layout-media-start.hero--panel-index) .hero__figure {
			order: -1;
		}
		/* The window's edge is not part of the share: the words keep half of the columns at any width. */
		:where(.hero--aside-both.hero--layout-media-start.hero--panel-index) .hero__panel {
			flex-basis: calc(50% + var(--hero-bleed) / 2);
			padding-inline-end: var(--hero-bleed);
		}
		/* The record is one ground from end to end: its title runs across the whole field, and under it the picture stands
		   at the field's foot, flush to one edge, with the record beside it. */
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__aside {
			display: grid;
			grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__panel {
			display: grid;
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			grid-template-rows: subgrid;
			grid-template-columns: subgrid;
			padding-block: var(--so-space-lg) 0;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__panel-title {
			grid-row: 1;
			grid-column: 1 / -1;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__facts {
			grid-row: 2;
			grid-column: 1;
			padding-inline-end: var(--so-space-xl);
			padding-block-end: var(--so-space-md);
			grid-template-rows: auto;
			grid-auto-rows: auto;
			align-content: space-between;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__fact-value {
			font-size: var(--so-text-lead-size);
			line-height: 1.4;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail)) .hero__figure {
			grid-row: 2;
			grid-column: 2;
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__aside {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(21rem + var(--hero-bleed)));
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__facts {
			grid-column: 2;
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__figure {
			grid-column: 1;
		}
		/* Above the steps or the doors it is a narrow strip. */
		:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__figure {
			flex: 1 1 9rem;
			min-height: 9rem;
		}
		:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__panel {
			flex: 0 0 auto;
		}

		/* Full height: the heading joins the rail, a column wider unless the owner sets the split, and the field runs the
		   whole height of the opening, from the header down. */
		:where(.hero--layout-column) .hero__inner {
			--hero-line: calc(min(var(--hero-columns), var(--hero-span) + 1) + 1);
		}
		:where(.hero--layout-column) .hero__masthead {
			grid-column: 1 / var(--hero-line);
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--layout-column) .hero__heading {
			font-size: calc(var(--so-text-display-size) * 0.82);
		}
		:where(.hero--layout-column) .hero__aside {
			grid-row: 1 / -1;
			margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
		}
		/* The heading holds the head of the rail, and the text and actions its foot. */
		:where(.hero--layout-column) .hero__content {
			align-self: end;
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__fact {
			padding-block: 0;
			border-block-start: 0;
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__panel {
			padding-block: var(--so-space-lg);
		}
		:where(.hero--layout-column.hero--aside-both) .hero__figure {
			flex: 1 1 auto;
		}
		:where(.hero--layout-column.hero--aside-both) .hero__panel {
			flex: 0 0 auto;
		}
		/* An index with the full height to itself is the opening: its titles are as large as a page's heading. */
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact {
			grid-template-columns: 4rem minmax(0, 1fr);
			align-items: baseline;
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact::before {
			font-size: calc(var(--so-text-h2-size) * 0.72);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact-label {
			font-family: var(--so-text-h1-family);
			font-size: calc(var(--so-text-h1-size) * 0.84);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact-value {
			grid-column: 2;
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact:where(.hero__fact--linked)::after {
			font-size: calc(var(--so-text-h1-size) * 0.84);
		}

		/* A short index beside the text is the firm's register: each title as large as a section's heading, its line under it. */
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact {
			grid-template-columns: 4rem minmax(0, 1fr);
			column-gap: 0;
			align-items: baseline;
			padding-block: var(--so-space-sm);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact::before {
			font-size: calc(var(--so-text-h2-size) * 0.68);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact-label {
			font-family: var(--so-text-h2-family);
			font-size: calc(var(--so-text-h2-size) * 0.92);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact-value {
			grid-column: 2;
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact:where(.hero__fact--linked)::after {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}

		/* Along the foot: the heading has the whole width, the text stands in the wide column under it, and the field is a
		   band from one edge of the window to the other, its rows side by side. */
		:where(.hero--layout-foot) .hero__inner {
			grid-template-rows: auto minmax(0, 1fr) auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__inner {
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-foot) .hero__masthead {
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--layout-foot) .hero__heading {
			max-width: 13em;
		}
		:where(.hero--layout-foot:not(.hero--panel-routes)) .hero__heading:where(:not(.hero__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 1.24);
		}
		:where(.hero--layout-foot) .hero__content {
			grid-column: var(--hero-line) / -1;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: end;
			justify-content: space-between;
			gap: var(--so-space-lg) var(--so-space-xl);
			padding-block: 0 var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.hero--layout-foot) .hero__lead {
			flex: 1 1 22rem;
		}
		:where(.hero--layout-foot) .hero__actions {
			flex: 0 0 auto;
			margin-block-start: 0;
		}
		:where(.hero--layout-foot) .hero__aside {
			grid-row: 3;
			grid-column: 1 / -1;
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-foot) .hero__panel {
			padding-inline: var(--hero-bleed);
		}
		:where(.hero--layout-foot:is(.hero--panel-index, .hero--panel-steps, .hero--panel-ledger)) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-foot:is(.hero--panel-index, .hero--panel-steps)) .hero__fact {
			padding-block: var(--so-space-sm) var(--so-space-lg);
			border-block-start: 0;
		}
		:where(.hero--layout-foot.hero--panel-index) .hero__fact {
			display: flex;
			flex-direction: column;
			align-items: start;
			align-content: start;
			gap: var(--so-space-2xs);
		}
		:where(.hero--layout-foot.hero--panel-index) .hero__fact:where(.hero__fact--linked)::after {
			inset-block: var(--so-space-sm) auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__panel {
			padding: 0;
		}
		/* Two doors for the two kinds of visitor the page is for, as large as the heading over them. */
		:where(.hero--layout-foot.hero--panel-routes) .hero__facts {
			flex: 1 1 auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact-label {
			padding-inline-end: 1.1em;
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact:where(:first-child) {
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact:where(:last-child) {
			padding-inline-end: var(--hero-bleed);
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact:where(.hero__fact--linked:last-child)::after {
			inset-inline-end: var(--hero-bleed);
		}

		/* Panorama: the picture opens the page from edge to edge, and under it the text takes the rail and the heading the
		   wide column. Any evidence is a band at the picture's foot. */
		:where(.hero--layout-panorama) .hero__inner {
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--layout-panorama) .hero__aside {
			grid-row: 1;
			grid-column: 1 / -1;
			margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-panorama) .hero__figure {
			flex: 0 0 auto;
			/* A look with larger openings takes the room from the picture, so the heading stays on the first screen. */
			height: calc(clamp(18rem, 44vh, 26rem) - 4 * max(0px, var(--so-text-display-size) - 4.75rem));
			min-height: 0;
		}
		:where(.hero--layout-panorama) .hero__panel {
			flex: 0 0 auto;
			padding-inline: var(--hero-bleed);
		}
		:where(.hero--layout-panorama:not(.hero--panel-routes)) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-panorama) .hero__masthead {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.hero--layout-panorama) .hero__content {
			grid-row: 2;
			margin-block-start: var(--so-space-xl);
			padding-block: var(--so-space-md) var(--so-space-2xl);
		}

		/* Picture in the rail: a tall picture from the window's start edge fills the rail, and the heading, the text and the
		   field stand beside it in the wide column. */
		:where(.hero--layout-picture-rail) .hero__inner {
			position: relative;
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-picture-rail) .hero__masthead {
			grid-column: var(--hero-line) / -1;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--layout-picture-rail) .hero__heading {
			font-size: calc(var(--so-text-display-size) * 0.94);
		}
		:where(.hero--layout-picture-rail) .hero__content {
			grid-column: var(--hero-line) / -1;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: end;
			justify-content: space-between;
			gap: var(--so-space-lg) var(--so-space-xl);
			padding-block: 0 var(--so-space-xl);
			border-block-start: 0;
		}
		:where(.hero--layout-picture-rail) .hero__lead {
			flex: 1 1 22rem;
			font-size: var(--so-text-lead-size);
		}
		:where(.hero--layout-picture-rail) .hero__actions {
			flex: 0 0 auto;
			margin-block-start: 0;
		}
		:where(.hero--layout-picture-rail) .hero__aside {
			position: static;
			grid-row: 3;
		}
		:where(.hero--layout-picture-rail.hero--panel-index) .hero__panel {
			flex: 1 1 auto;
			padding-inline-end: var(--hero-bleed);
		}
		:where(.hero--layout-picture-rail.hero--panel-index) .hero__fact {
			align-items: center;
		}
		:where(.hero--layout-picture-rail) .hero__figure {
			position: absolute;
			inset-block: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs))) 0;
			inset-inline-start: calc(-1 * var(--hero-bleed));
			width: calc((100% + var(--so-grid-gutter)) * var(--hero-span) / var(--hero-columns) - var(--so-grid-gutter) + var(--hero-bleed));
			max-width: none;
			min-height: 0;
		}
		:where(.hero--layout-picture-rail:not(.hero--aside-both, .hero--aside-picture)) :is(.hero__masthead, .hero__content, .hero__aside) {
			grid-column: 1 / -1;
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
