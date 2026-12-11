<script>
	/**
	 * Split hero, Rondo's graphic statement: the heading runs across the page, then the picture (on a solid field it
	 * steps off) and the copy sit side by side beneath it, across whole columns of the site's grid (the copy five of
	 * twelve by default, or the split the owner drags), with the copy one step lower than the picture's top edge.
	 * Stacked on smaller screens with the picture last. The media-start layout puts the picture at the start.
	 * With no picture the published hero keeps the board the picture would have stepped off, bare: the copy rises to
	 * a step under the statement, stepped in, and a solid bar follows on the next step on the copy's own columns, with
	 * one small mark stepped off its start (the sequence the work-first hero keeps with no picture). The editor still shows the empty picture slot in Edit so it can be chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Brand and web studio',
		heading = 'Identity, packaging and a website that all look related',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We design the whole of a small brand, from the first sketch of the logo to the last page of the website, and hand it over ready to use.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'Printed identity, packaging and stationery laid out together on one table' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	// The only action on the hero is its primary one, whichever field the owner filled: a primary with no destination
	// yet is left out of the published site, so it does not count.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
	// The picture slot: drawn when there is a picture, and in the editor's Edit view so an empty one can be selected.
	const showFigure = $derived(has(image) || so_editing === true);
	/**
	 * A heading past about ninety characters, or with a run of more than sixteen it cannot break (an address, a long
	 * compound), steps down to the Heading 1 size: still the page's statement, without nine lines of display type or a
	 * word split across lines.
	 */
	const longHeading = $derived([...String(heading ?? '')].length > 90 || String(heading ?? '').split(/\s+/).some((part) => [...part].length > 16));
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!showFigure && 'hero--bare',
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
						data-so-text={so_text?.('heading')}
						this={headingLevel}
						class={['hero__heading', longHeading && 'hero__heading--long', so_o?.heading]}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead) || hasActions}
					<!-- The standfirst and buttons, which step down beside the picture. -->
					<div class="hero__copy">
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
			</div>
		{/if}
		<!-- With no picture set the published hero is its statement alone: no empty frame, no field behind nothing. -->
		{#if showFigure}
		<figure class={['hero__figure', so_o?.figure]}>
			<!-- How wide the picture shows, for the browser to pick its size: seven of the grid's twelve columns from desktop
			     up (the default split), capped by the 1200px container, and the whole width below. Written out as it
			     is, so the page's head can ask for the same picture first (the Builder preloads it only from plain sizes);
			     another split and a picture with no copy beside it show within a column or two of it. -->
			<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 690px, (min-width: 1024px) 58vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
		</figure>
		{:else if hasContent}
			<!-- The bare board: decoration only, after the words in reading order. -->
			<div class="hero__board" aria-hidden="true"></div>
		{/if}
	</div>
</section>

<style>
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

	/* The Container part: a statement, then a picture stepped to one side. Its row gap spaces them stacked at every
	   size. Its split is how many of twelve columns the standfirst and buttons take, from desktop up. */
	.hero__inner {
		--hero-split: 5;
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
		gap: var(--so-space-sm);
		width: 100%;
	}

	/* The marker: a square in the action colour and a mono label. A label that wraps keeps its square on its first line. */
	.hero__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.hero__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((var(--so-text-eyebrow-line-height) * 1em - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow::before {
		background: var(--so-color-accent);
	}

	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Pretty, not balanced: the lines run long across the span, as the signature line should. */
		text-wrap: pretty;
		overflow-wrap: break-word;
	}
	.hero__heading:where(.hero__heading--long) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* On a phone the display line runs three to five short lines, where pretty still leaves one word alone on the
	   last; balanced, every line carries its share. */
	@media (max-width: 767.98px) {
		.hero__heading {
			text-wrap: balance;
		}
	}

	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		width: 100%;
		margin-block-start: var(--so-space-md);
	}

	.hero__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The Image container part: the picture on a solid field it steps off, like a print laid on a coloured board. */
	.hero__figure {
		/* How far the solid field steps off the picture: a little on a phone, where the page's gutter is narrow. */
		--hero-offset: var(--so-space-xs);
		position: relative;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		isolation: isolate;
	}
	.hero__figure::before {
		content: '';
		position: absolute;
		inset-block: var(--hero-offset) calc(var(--hero-offset) * -1);
		inset-inline: calc(var(--hero-offset) * -1) var(--hero-offset);
		z-index: -1;
		background: var(--so-color-field, var(--so-color-brand));
	}
	:where(.hero--tone-inverse) .hero__figure::before {
		background: var(--so-color-accent);
	}
	:where(.hero--layout-media-start) .hero__figure::before {
		inset-inline: var(--hero-offset) calc(var(--hero-offset) * -1);
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: 0;
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: var(--so-color-surface-alt);
	}
	/* Below desktop the field steps off inside the column, so the page's edge stays a straight line: the picture gives
	   up the offset at its end and foot, and the field fills from the offset to the corner. */
	@media (max-width: 1023.98px) {
		.hero__figure {
			padding-block-end: var(--hero-offset);
			padding-inline-end: var(--hero-offset);
		}
		.hero__figure::before,
		:where(.hero--layout-media-start) .hero__figure::before {
			inset-block: var(--hero-offset) 0;
			inset-inline: var(--hero-offset) 0;
		}
	}
	/* A picture that is still its placeholder keeps its own tint: the field behind would only repeat it. */
	.hero__figure:where(:has(.so-img--placeholder))::before {
		display: none;
	}

	/* The bare board, with no picture published: the solid field the picture would have stepped off, as a bar on the
	   copy's own columns, ending where the content does (never running off the page, so it leads the eye back to the
	   words, not away from them), with one small square in the accent stepped down off its start. On a phone it is a
	   thin rule under the buttons rather than a block that could pass for a third one. Decoration only. */
	.hero__board {
		--hero-field: var(--so-color-field, var(--so-color-brand));
		position: relative;
		block-size: var(--so-space-xs);
		/* A step under the actions rather than the picture's whole gap, so it reads as the foot of the copy. */
		margin-block-start: calc(var(--so-space-lg) - var(--so-space-2xl));
		/* The square hangs below the bar; this keeps it inside the section rather than in the gap after it. */
		margin-block-end: var(--so-space-sm);
		background: var(--hero-field);
	}
	.hero__board::after {
		content: '';
		position: absolute;
		inset-block-start: 100%;
		inset-inline-start: 0;
		inline-size: var(--so-space-sm);
		block-size: var(--so-space-sm);
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__board {
		--hero-field: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__board::after {
		background: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		.hero__inner {
			/* The copy's line on a tablet: the half-way column, worked out from the site's own grid (the sixth of twelve). */
			--hero-tablet-step: round(down, max(2, var(--so-grid-columns)) / 2, 1);
			display: grid;
			grid-template-columns: repeat(max(2, var(--so-grid-columns)), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-2xl);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
			align-items: start;
			row-gap: var(--so-space-sm);
		}
		/* With no picture on a tablet, the content takes the container's own gutter, so the copy starts on exactly the
		   line the bare board does. */
		.hero__content:where(.hero--bare *) {
			column-gap: normal;
		}
		.hero__eyebrow,
		.hero__heading {
			grid-column: 1 / -1;
		}
		/* The standfirst and buttons step in from the edge. */
		.hero__copy {
			grid-column: var(--hero-tablet-step) / -1;
		}
		.hero__figure {
			grid-row: 2;
			grid-column: 2 / -1;
		}
		.hero__figure:where(:only-child) {
			grid-row: 1;
		}
		/* The default layout keeps the desktop's sides on a tablet too: the copy hangs from the start edge, seven columns
		   wide, and the picture below it steps in from the end, so the two layouts no longer open the same way. */
		.hero__copy:where(.hero--layout-default:not(.hero--bare) *) {
			grid-column: 1 / calc(var(--hero-tablet-step) + 2);
		}
		.hero__figure:where(.hero--layout-default *) {
			grid-column: 1 / -2;
		}
		/* Under the copy, from its line. */
		.hero__board {
			grid-row: 2;
			grid-column: var(--hero-tablet-step) / -1;
			align-self: start;
			block-size: var(--so-space-xl);
			margin-block-end: var(--so-space-lg);
		}
		.hero__board::after {
			inline-size: var(--so-space-lg);
			block-size: var(--so-space-lg);
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
	}

	/* From desktop the statement runs across the page, then the picture and the copy share the row beneath it: the
	   copy takes its share of the twelve columns (five by default) and starts one step below the picture's top edge,
	   so the page descends heading, picture, copy. The default layout puts the picture at the end, media-start at the
	   start; either way its solid field steps toward the copy, inside the page's edges. The content subgrids the
	   rows too, so the copy can sit in the picture's row. */
	@media (min-width: 1024px) {
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: auto auto auto;
			row-gap: 0;
		}
		/* The header sits right above: a shorter lead-in, so the picture and the actions reach the first screen. */
		.hero {
			padding-block-start: var(--so-space-3xl);
		}
		/* From desktop it keeps its own narrower gap, which gives the copy beside the picture or the board its measure. */
		.hero__content {
			grid-row: 1 / -1;
			grid-template-rows: subgrid;
			column-gap: var(--so-space-sm);
			row-gap: 0;
		}
		/* With no picture, the copy keeps the page's own gutter, so it starts on exactly the line the bare bar does. */
		.hero__content:where(.hero--bare *) {
			column-gap: normal;
		}
		.hero__eyebrow {
			grid-row: 1;
		}
		.hero__heading {
			grid-row: 2;
			grid-column: 1 / -2;
			margin-block-start: var(--so-space-sm);
		}
		.hero__copy {
			grid-row: 3;
			grid-column: 1 / calc(var(--hero-span) + 1);
			margin-block-start: calc(var(--so-space-xl) + var(--so-space-2xl));
		}
		.hero__figure {
			--hero-offset: var(--so-space-md);
			grid-row: 3;
			grid-column: calc(var(--hero-span) + 1) / -1;
			margin-block-start: var(--so-space-xl);
			/* The field behind steps toward the copy: out past the start edge, short of the end. */
		}
		/* Clear of the field that steps off the picture toward the copy. */
		.hero__copy {
			padding-inline-end: var(--so-space-md);
		}
		:where(.hero--layout-media-start) .hero__copy {
			grid-column: var(--hero-line) / -1;
			padding-inline: var(--so-space-md) 0;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		/* With no picture there is no picture's side to hold: the copy rises to a step under the statement, stepped in
		   to the columns a five-column standfirst leaves, and the bar takes the next step on the copy's own columns,
		   whichever layout, so the page still descends heading, copy, field with nothing waiting beside it. */
		.hero__copy:where(.hero--bare *) {
			grid-column: calc(round(var(--hero-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-xl);
			padding-inline: 0;
		}
		.hero__board {
			grid-row: 4;
			grid-column: calc(round(var(--hero-columns) * 5 / 12, 1) + 1) / -1;
			align-self: start;
			block-size: var(--so-space-2xl);
			/* A step under the actions, close enough to read as the foot of the copy, not a frame left waiting. */
			margin-block-start: var(--so-space-lg);
		}
		.hero__board::after {
			inset-inline: 0 auto;
		}
		.hero__figure:where(:only-child) {
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			margin-block-start: 0;
			justify-self: center;
			width: min(100%, var(--so-container-reading));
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
