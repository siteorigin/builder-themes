<script>
	/**
	 * Work-first hero: a display heading across the page on a line of its own, then its copy and buttons on the row
	 * beneath, stepped in to the end columns (from the fifth of twelve by default, or the step the owner drags), over
	 * ONE wide picture of a selected project set on a solid colour field, the picture running off the field's end and
	 * foot like a print slid into a board. The window frame adds a hairline bar with the project's title in the marker
	 * face; the plain frame leaves it out. A caption strip under a heavy rule, a sentence in the small text style,
	 * closes the picture. The full frame turns the order round: the picture runs edge to edge under the header and the
	 * page's own ground steps up into it carrying the heading, with the copy beside its foot. The stacked layout runs the copy flush under the heading instead of stepping it in.
	 * With no picture published, the field, its bar and its caption go with it (the editor still shows the empty slot in
	 * Edit), and a solid bar under the copy, on the copy's columns and ending with them, keeps the
	 * field's colour as the statement's counterweight.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Selected project',
		heading = 'The work first, shown at full size',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'One project in full: the brief, what we made and what changed. The rest of the work is a click away.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'Printed identity, packaging and a website for one project, laid out together' },
		frameTitle = 'Project title, year',
		caption = 'Sample project. Replace this picture and caption with your own work.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasCopy = $derived(has(lead) || hasActions);
	// The picture, its field and its caption: drawn when there is a picture, and in the editor's Edit view so an empty one
	// can be chosen. A published hero with no picture shows no empty frame and no caption about a picture that is not there.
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
		`hero--frame-${variant_frame}`,
		!showFigure && 'hero--bare',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasTitle || hasCopy}
			<div class={['hero__intro', so_o?.content]}>
				{#if hasTitle}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								data-so-text={so_text?.('heading')}
								this={headingLevel}
								class={['hero__heading', longHeading && 'hero__heading--long', so_o?.heading]}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if so_editing && hasTitle && has(lead) && variant_layout === 'default'}
					<!-- The divider measures two boxes on the same row. Give the canvas the space beside the copy,
					     leaving the full-width title on its own row and the empty space out of the export. -->
					<div class={['hero__inset', so_o?.inset]} aria-hidden="true"></div>
				{/if}
				{#if hasCopy}
					<div class={['hero__copy', !has(lead) && 'hero__copy--actions', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if !showFigure}
					<!-- The bare field: decoration only, after the words in reading order. -->
					<div class="hero__board" aria-hidden="true"></div>
				{/if}
			</div>
		{/if}
		{#if showFigure}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<div class="hero__chrome">
						{#if has(frameTitle)}<span data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</span>{/if}
					</div>
				{/if}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		/* The opening's own ground where the theme has one, else the page's. */
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-default) {
		--so-surface-ink: var(--so-color-on-opening, var(--so-color-text));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-opening, var(--so-color-text)) 88%, var(--so-color-opening, var(--so-color-background)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--so-color-on-opening, var(--so-color-text)));
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction over the picture, a column on a phone, where a column span means
	   nothing. Its row gap spaces them stacked at every size; from tablet up its column gap is the site grid's gutter. */
	.hero__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part: the title over the copy at every size (its row gap is the one to change); as wide as its
	   place until a maximum width narrows it. Its split is how many of twelve columns the copy steps in under the
	   title from desktop up: the owner drags it, and the copy takes the rest. */
	.hero__intro {
		--hero-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
	}

	.hero__inset {
		display: none;
	}
	.hero__title {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* The marker: a square in the brand colour (lime on a dark band) and a mono label. The square sits level with the
	   label's first line, so a label that wraps keeps it at its start rather than between its lines. */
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
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-opening-accent, var(--so-color-brand));
	}
	:where(.hero--tone-muted) .hero__eyebrow::before {
		background: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow::before {
		background: var(--so-color-accent);
	}

	.hero__heading {
		max-width: 100%;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Balanced, so a short statement never ends on a word by itself. */
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.hero__heading:where(.hero__heading--long) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}
	/* On a phone the second action is a line of text under the first, so the opening has one button. */
	@media (max-width: 767.98px) {
		:where(.hero__actions) :global(.hero__secondary:where(.so-btn--secondary)) {
			align-self: start;
			width: fit-content;
			min-height: 44px;
			padding: 0;
			border-color: transparent;
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.3em;
		}
	}

	/* The Screenshot part: the field and its caption strip. Given a height or an aspect ratio, the bar and the caption
	   keep theirs and the picture fills the rest, at the fit and focus chosen here. */
	.hero__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		max-width: 100%;
		min-height: 0;
		object-fit: cover;
		position: relative;
	}

	/* The Frame part: the solid field, in the theme's field colour where it has one, else the brand's (lime on a dark
	   band). It pads only its start and top edges, so the picture runs off its end and foot. Its text is the field's own
	   ink, whatever the section's tone. */
	.hero__frame {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		padding-block-start: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		border-radius: 0;
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
		object-fit: inherit;
		object-position: inherit;
	}
	:where(.hero--tone-inverse) .hero__frame {
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}

	/* The window's bar: a hairline under the project's title in the marker face, on the field. */
	.hero__chrome {
		flex: none;
		padding-block-end: var(--so-space-sm);
		padding-inline-end: var(--so-space-lg);
		margin-block-end: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 45%, transparent);
	}
	.hero__frame-title {
		display: block;
		overflow: hidden;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		/* A long title wraps inside the bar rather than being cut off; the hairline follows it down. */
		overflow-wrap: anywhere;
	}

	:where(.hero__frame) :global(.hero__media) {
		flex: 1 1 auto;
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		border-radius: 0;
		object-fit: inherit;
		object-position: inherit;
	}
	/* A faint tint until the picture loads. */
	:where(.hero__frame) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: var(--so-color-surface-alt);
	}

	/* The caption strip: the project's note under a heavy ink rule that runs the figure's full width, as every heavy
	   rule in the theme does, the sentence in the small text style held to a readable measure by its end padding. The
	   mono face stays with the frame's short label above the picture. */
	.hero__caption {
		flex: none;
		padding-block-start: var(--so-space-sm);
		padding-inline-end: max(0px, calc(100% - 34em));
		border-block-start: var(--so-space-rule, 2px) solid var(--so-color-text);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
		overflow-wrap: break-word;
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		border-block-start-color: var(--so-color-on-inverse);
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* The bare field, with no picture published: a solid bar under the copy in the field's colour, on the copy's own
	   columns and ending where the content does (never off the page, so it leads the eye back to the words), with one
	   small square in the accent stepped down off its start (its end where the copy runs flush). On a phone it is a
	   thin rule under the buttons, as hero.split's is. Decoration only. */
	.hero__board {
		--hero-field: var(--so-color-field, var(--so-color-brand));
		position: relative;
		block-size: var(--so-space-xs);
		margin-block-start: var(--so-space-sm);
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

	/* From tablet up the introduction and the picture sit on the site's grid, each across all of it and on a row of
	   its own until desktop, so a span chosen for either lands on the same columns as the sections around it and they
	   still stack. The copy steps in under the title to the far eight columns; the stacked layout runs it flush. */
	@media (min-width: 768px) {
		.hero__inner {
			/* The copy's line: a third of the way across the site's own grid (the fifth of twelve). */
			--hero-step: calc(round(down, max(2, var(--so-grid-columns)) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(max(2, var(--so-grid-columns)), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__intro {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.hero__figure {
			grid-row: 2;
			grid-column: 1 / -1;
		}
		.hero__figure:where(:only-child) {
			grid-row: 1;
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
		.hero__frame {
			padding-block-start: var(--so-space-lg);
			padding-inline-start: var(--so-space-lg);
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 9;
		}
		.hero__intro {
			grid-template-columns: repeat(max(2, var(--so-grid-columns)), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__copy {
			grid-column: var(--hero-step) / -1;
		}
		.hero__title,
		.hero__copy:where(:first-child),
		:where(.hero--layout-centered) .hero__copy {
			grid-column: 1 / -1;
		}
		.hero__board {
			grid-column: var(--hero-step) / -1;
			block-size: var(--so-space-2xl);
			margin-block-end: var(--so-space-lg);
		}
		.hero__board::after {
			inline-size: var(--so-space-lg);
			block-size: var(--so-space-lg);
		}
		:where(.hero--layout-centered) .hero__board {
			grid-column: 1 / -1;
		}
		/* Actions with no lead have nothing to step beside: they sit on the title's edge. */
		.hero__copy:where(.hero__copy--actions) {
			grid-column: 1 / -1;
		}
	}

	/* From desktop the introduction lays out on the site's columns too: the title across all of them but the last, on a
	   line of its own, and the copy on the row beneath, stepped in by the split's share of twelve scaled to the site's
	   column count and rounded (four by default, so it starts on the fifth), never all of it. The stacked layout runs
	   the copy flush under the title. A shorter lead-in, as the header sits right above, and closer rows, so the
	   picture reaches the first screen. */
	@media (min-width: 1024px) {
		.hero {
			padding-block-start: var(--so-space-3xl);
		}
		.hero__inner {
			row-gap: var(--so-space-xl);
		}
		.hero__intro,
		.hero__figure {
			grid-row: auto;
		}
		.hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
			/* A display line's descenders reach the foot of its box, so the copy keeps a full step clear of them. */
			row-gap: var(--so-space-xl);
		}
		.hero__title {
			grid-column: 1 / -2;
		}
		.hero__inset {
			display: block;
			grid-column: 1 / var(--hero-line);
			grid-row: 2;
			align-self: stretch;
		}
		.hero__copy:where(:not(:first-child)) {
			grid-row: 2;
		}
		.hero__copy {
			grid-column: var(--hero-line) / -1;
		}
		.hero__board {
			grid-column: var(--hero-line) / -1;
		}
		/* Flush at the start, as wide as it would be stepped in. */
		.hero__copy:where(:first-child),
		:where(.hero--layout-centered) .hero__copy,
		:where(.hero--layout-centered) .hero__board {
			grid-column: 1 / calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__copy:where(.hero__copy--actions) {
			grid-column: 1 / -1;
		}
		/* Under copy that runs flush, the square steps off the bar's end. */
		:where(.hero--layout-centered) .hero__board::after {
			inset-inline: auto 0;
		}
	}
	/* Full: the picture edge to edge under the header, and the section's own ground stepping up into it with the heading.
	   The heading's ground is the section's, so a longer one only climbs further up the picture. */
	.hero:where(.hero--frame-full:not(.hero--bare)) {
		padding-block-start: 0;
	}
	.hero__figure:where(.hero--frame-full *) {
		order: -1;
		grid-row: 1;
		/* Out to both edges of the page without widening it. */
		width: calc(100% + 2 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
		max-width: none;
		margin-inline: calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
	}
	.hero__frame:where(.hero--frame-full *) {
		padding: 0;
		background: none;
	}
	:where(.hero--frame-full .hero__frame) :global(.hero__media) {
		aspect-ratio: 5 / 4;
	}
	.hero__caption:where(.hero--frame-full *) {
		position: absolute;
		inset-block-start: var(--so-space-sm);
		inset-inline-end: var(--so-space-sm);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero__inner:where(.hero--frame-full:not(.hero--bare) *) {
		gap: 0;
	}
	.hero__intro:where(.hero--frame-full:not(.hero--bare) *) {
		position: relative;
		z-index: 1;
		margin-block-start: -3.5rem;
	}
	.hero__title:where(.hero--frame-full:not(.hero--bare) *) {
		--hero-title-ground: var(--so-color-opening, var(--so-color-background));
		padding-block-start: var(--so-space-lg);
		padding-inline-end: var(--so-space-lg);
		/* The ground runs off the page's start edge with it; drawn past the box, it never widens the page. */
		border-image: linear-gradient(var(--hero-title-ground) 0 0) fill 0 / 0 / 0 0 0 100vmax;
	}
	.hero__title:where(:dir(rtl)):where(.hero--frame-full:not(.hero--bare) *) {
		border-image-outset: 0 100vmax 0 0;
	}
	.hero__title:where(.hero--tone-muted *) {
		--hero-title-ground: var(--so-color-surface-alt);
	}
	.hero__title:where(.hero--tone-inverse *) {
		--hero-title-ground: var(--so-color-inverse);
	}
	@media (max-width: 767.98px) {
		.hero__title:where(.hero--frame-full:not(.hero--bare) *) {
			margin-inline-end: var(--so-space-2xl);
			padding-inline-end: 0;
		}
	}
	@media (min-width: 768px) {
		.hero__intro:where(.hero--frame-full:not(.hero--bare) *) {
			grid-row: 2;
		}
		:where(.hero--frame-full .hero__frame) :global(.hero__media) {
			aspect-ratio: 2 / 1;
		}
		.hero__title:where(.hero--frame-full:not(.hero--bare) *) {
			grid-column: 1 / -2;
		}
	}
	@media (min-width: 1024px) {
		.hero__intro:where(.hero--frame-full:not(.hero--bare) *) {
			--hero-rise: var(--so-space-rise, 9rem);
			margin-block-start: calc(-1 * var(--hero-rise));
		}
		:where(.hero--frame-full .hero__frame) :global(.hero__media) {
			aspect-ratio: auto;
			height: min(34vw, 40rem);
		}
		/* The heading keeps its share of the columns and the copy stands beside it. */
		.hero__title:where(.hero--frame-full.hero--layout-default:not(.hero--bare) *) {
			grid-column: 1 / var(--hero-line);
		}
		/* Clear of the picture's foot, however tall the heading grows beside it. */
		.hero__copy:where(.hero--frame-full.hero--layout-default:not(.hero--bare) *) {
			grid-row: 1;
			padding-block-start: calc(var(--hero-rise) + var(--so-space-lg));
			padding-inline-start: var(--so-space-lg);
		}
		.hero__inset:where(.hero--frame-full.hero--layout-default:not(.hero--bare) *) {
			grid-row: 1;
		}
		.hero__inset:where(.hero--frame-full *) {
			z-index: -1;
		}
	}
</style>
