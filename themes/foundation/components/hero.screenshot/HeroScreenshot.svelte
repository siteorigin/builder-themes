<script>
	/**
	 * A screenshot, a print or a photograph across the window. The title and
	 * supporting copy can share the site's columns above or below the picture.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The design pack',
		heading = 'Every room drawn, specified and priced before work begins',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Take one set of plans to your builder. It includes elevations, a list of finishes and a price for each fitting.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'A floor plan laid out with fabric, timber and stone samples for one room' },
		frameTitle = 'Living room · Materials',
		caption = 'Oak, linen and stone laid out beside the floor plan to see how the colours work together.',
		imageCrop = 'adaptive',
		captionPosition = 'auto',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasTitle = $derived(has(eyebrow) || has(heading));
	// Edit keeps the label selectable while its destination is being chosen. A missing action leaves no row behind.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasCopy = $derived(has(lead) || hasActions);
	// On the site, a picture not chosen yet is left out and the words take its place; the editor keeps its empty frame to fill.
	const pictured = $derived(has(image) || so_editing);
	// Choose enough pixels to fill a narrow crop without requesting a large
	// source for a diagram shown whole.
	const phoneRatio = $derived(imageCrop === 'square' ? 1 : imageCrop === 'panorama' ? 2 : 4 / 3);
	const phoneWidth = $derived(imageCrop === 'natural' ? 100 : Math.round(Math.max(1, image?.width / image?.height / phoneRatio || 1) * 100));
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--crop-${imageCrop}`,
		`hero--caption-${captionPosition}`,
		so_o?.root,
		className
	]}
	hidden={!so_editing && !hasTitle && !hasCopy && !pictured}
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
								class={['hero__heading', so_o?.heading]}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasCopy}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={primary ? 'secondary' : 'primary'} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window'}
						<div class={['hero__chrome', so_o?.chrome]}>
							<span class="hero__dots">
								<span class="hero__dot"></span>
								<span class="hero__dot"></span>
								<span class="hero__dot"></span>
							</span>
							{#if has(frameTitle)}<span data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</span>{/if}
						</div>
					{/if}
					<SoImage
						{image}
						eager={so_eager}
						sizes="(min-width: 1280px) {variant_frame === 'edge' ? '100vw' : '1200px'}, (min-width: 768px) 100vw, {phoneWidth}vw"
						class={['hero__media', so_o?.media]}
					/>
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		padding-block: clamp(2rem, 1.4rem + 2.6vw, 3.5rem) clamp(3rem, 2rem + 4vw, 6rem);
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

	/* The Container part: the introduction over the screenshot, a column on a phone, where a column span means
	   nothing. Its row gap spaces them stacked at every size; from tablet up its column gap is the site grid's gutter. */
	.hero__inner {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part: the title over the copy on a phone, side by side from desktop up (a grid gutter apart,
	   so its row gap is the one to change); as wide as its place, whatever the container aligns, until a maximum width
	   narrows it, centred in the centred layout. Its split is how many of twelve columns the title takes beside the
	   copy from desktop up: the owner drags it between the two. */
	.hero__intro {
		--hero-split: 7;
		display: grid;
		container: showcase-intro / inline-size;
		flex-basis: 100%;
		min-width: 0;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
	}
	:where(.hero--layout-centered) .hero__intro {
		margin-inline: auto;
	}

	.hero__title {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
		margin-inline: auto;
		text-align: center;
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

	.hero__heading {
		max-width: 12em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	:where(.hero--layout-centered) .hero__heading {
		margin-inline: auto;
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
	}
	:where(.hero--layout-centered) .hero__lead {
		margin-inline: auto;
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The crop belongs to the image. The bar and caption add their own height,
	   even on a narrow window with enlarged text. */
	.hero__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: 1fr;
		row-gap: var(--so-space-sm);
		min-width: 0;
		width: 100%;
		max-width: 100%;
		object-fit: cover;
	}

	/* A light window, whatever the section's tone. */
	.hero__frame {
		display: flex;
		flex-direction: column;
		object-fit: inherit;
		object-position: inherit;
		overflow: clip;
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}

	/* With no window round it the picture is a stage: the width of the page, in the theme's picture corners and edge. */
	.hero__frame:where(.hero--frame-plain *) {
		border: var(--so-border-mat, 1px solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
	}

	/* The window's bar: the dots at the start, the title centred, an empty column of the dots' width at the end. */
	.hero__chrome {
		display: grid;
		flex: none;
		grid-template-columns: min(2.25rem, 15%) minmax(0, 1fr) min(2.25rem, 15%);
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 40px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		background: color-mix(in srgb, currentColor 3%, transparent);
	}
	.hero__dots {
		display: flex;
		align-items: center;
		gap: min(var(--so-space-xs), 12%);
	}
	.hero__dot {
		width: 8px;
		height: 8px;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, currentColor 16%, transparent);
	}
	.hero__frame-title {
		min-width: 0;
		overflow-wrap: anywhere;
		text-wrap: balance;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-align: center;
	}

	:where(.hero__frame) :global(.hero__media) {
		flex: none;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: inherit;
		object-position: inherit;
	}
	/* A faint tint until the screenshot loads; an unset one keeps the theme's own ground and ink. */
	:where(.hero__frame) :global(.hero__media):where(:not(:global(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 4%, transparent);
	}

	.hero__caption {
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	/* A plain picture's caption names the work, so from tablet up it stands over the picture, where the first screen
	   shows it. On a phone the picture comes first, close under the introduction. */
	.hero__inner:where(.hero--frame-plain *) {
		row-gap: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		.hero__figure:where(.hero--frame-plain.hero--caption-auto *):where(:has(figcaption)) {
			grid-template-rows: auto 1fr;
		}
		.hero__frame:where(.hero--frame-plain.hero--caption-auto *) {
			grid-row: -2 / -1;
		}
	}
	:where(.hero--caption-above) .hero__figure:where(:has(figcaption)) {
		grid-template-rows: auto 1fr;
	}
	:where(.hero--caption-above) .hero__frame {
		grid-row: -2 / -1;
	}
	:where(.hero--frame-plain) .hero__caption {
		max-width: 76ch;
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* From tablet up the introduction and the screenshot sit on the site's grid, each across all of it and on a row of
	   its own until desktop, so a span chosen for either lands on the same columns as the sections around it and they
	   still stack. */
	@media (min-width: 768px) {
		.hero__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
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
		:where(.hero--layout-centered) .hero__intro {
			justify-content: center;
		}
		.hero__chrome {
			grid-template-columns: min(3.5rem, 16%) minmax(0, 1fr) min(3.5rem, 16%);
			gap: var(--so-space-sm);
		}
		.hero__dots {
			gap: var(--so-space-xs);
		}
		.hero__dot {
			width: 10px;
			height: 10px;
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
		:where(.hero--frame-plain .hero__frame) :global(.hero__media) {
			aspect-ratio: 2 / 1;
		}
	}

	/* From desktop the introduction lays out on the site's columns too: the title's share of twelve scaled to the
	   site's column count and rounded, never all of it, and the copy across the rest (seven and five by default), both
	   resting on the same line. Centred, or with only one of them, it takes the whole width. */
	@media (min-width: 1024px) {
		.hero__inner {
			row-gap: var(--so-space-2xl);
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
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		.hero__title {
			grid-column: 1 / var(--hero-line);
		}
		.hero__copy {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-centered) .hero__title,
		:where(.hero--layout-centered) .hero__copy,
		.hero__title:where(:only-child),
		.hero__copy:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* A chosen column span or a large reading size can leave less than a
	   desktop width. Give the title and copy one row each in that space. */
	@container showcase-intro (max-width: 44rem) {
		.hero__title,
		.hero__copy {
			grid-column: 1 / -1;
		}
	}
	@container showcase-intro (max-width: 26rem) {
		.hero__heading {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
		}
	}
	:where(.hero--layout-stacked) .hero__title,
	:where(.hero--layout-stacked) .hero__copy {
		grid-column: 1 / -1;
	}
	:where(.hero--layout-below) .hero__figure {
		order: -1;
		grid-row: 1;
	}
	:where(.hero--layout-below) .hero__intro {
		grid-row: auto;
	}

	/* A photograph as wide as the window has no surround. The introduction
	   and the caption still start on the same grid line as the next section. */
	.hero:where(.hero--frame-edge:has(.hero__figure)) {
		padding-inline: 0;
		padding-block-end: 0;
	}
	.hero:where(.hero--frame-edge.hero--layout-below:has(.hero__figure)) {
		padding-block: 0 var(--so-space-2xl);
	}
	.hero:where(.hero--frame-edge:has(.hero__figure:only-child)) {
		padding-block: 0;
	}
	/* The intro keeps the component's own gap to the picture (space.2xl from desktop): round 1, 1.7, a heading set
	   closer to a picture the window's width reads as its caption rather than the section's title. */
	:where(.hero--frame-edge) .hero__inner:where(:has(.hero__figure)) {
		max-width: 100%;
	}
	:where(.hero--frame-edge) .hero__intro:where(:has(+ .hero__figure)),
	:where(.hero--frame-edge) .hero__caption {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		padding-inline: var(--so-container-gutter);
		margin-inline: auto;
		width: 100%;
	}
	:where(.hero--frame-edge:not(.hero--layout-below, .hero--caption-above)) .hero__caption {
		padding-block-end: var(--so-space-lg);
	}
	:where(.hero--frame-edge.hero--caption-above) .hero__caption {
		padding-block-start: var(--so-space-lg);
	}
	:where(.hero--frame-edge) .hero__frame {
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	:where(.hero--frame-edge) .hero__heading {
		max-width: 100%;
	}
	:where(.hero--frame-edge .hero__frame) :global(.hero__media) {
		aspect-ratio: 3 / 2;
	}
	@media (min-width: 768px) {
		:where(.hero--frame-edge .hero__frame) :global(.hero__media) {
			aspect-ratio: 2 / 1;
		}
	}
	:where(.hero--crop-natural .hero__frame) :global(.hero__media) {
		aspect-ratio: auto;
		object-fit: contain;
	}
	:where(.hero--crop-landscape .hero__frame) :global(.hero__media) {
		aspect-ratio: 4 / 3;
	}
	:where(.hero--crop-panorama .hero__frame) :global(.hero__media) {
		aspect-ratio: 2 / 1;
	}
	:where(.hero--crop-square .hero__frame) :global(.hero__media) {
		aspect-ratio: 1;
	}

	/* With no picture the introduction is the whole section, with a section's room above and below it. */
	.hero:where(:not(:has(.hero__figure))) {
		padding-block: var(--so-space-section);
	}
</style>
