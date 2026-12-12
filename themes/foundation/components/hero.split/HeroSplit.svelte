<script>
	/**
	 * Split hero: a framed editorial spread. A display heading, copy and buttons beside one picture held in a wide
	 * coloured surround, as a framer mats a print, from desktop up, each across whole
	 * columns of the site's grid (five and seven of twelve by default, or the split the owner drags), so its edges meet
	 * the sections around it; stacked on smaller screens with the picture last. The media-start layout puts the picture
	 * first.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Interior design studio',
		heading = 'Calm, considered rooms for the way you actually live',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We plan, design and furnish homes and small workplaces, from the first measured drawing to the last cushion.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'A calm, light-filled studio workspace' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	// The only action on the hero is its primary one, whichever field the owner filled: a primary with no destination
	// yet is left out of the published site, so it does not count.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	/** A sentence for a heading steps down a size, so it holds to three or four lines beside the picture. */
	const longHeading = $derived(String(heading ?? '').length > 34);
	// On the site, a picture not chosen yet is left out and the words take its place; the editor keeps its empty frame to fill.
	const pictured = $derived(Boolean(image?.src || so_text));
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!pictured && 'hero--grounded',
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
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<!-- How wide the picture shows, for the browser to pick its size: seven of the grid's twelve columns from desktop
				     up (the default split), capped by the 1200px container, and the whole width below. Written out as it
				     is, so the page's head can ask for the same picture first (the Builder preloads it only from plain sizes);
				     another split and a picture with no copy beside it show within a column or two of it. -->
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 640px, (min-width: 1024px) 58vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		/* The spread is tall, so the page shows as an even margin round it rather than a section's whole interval. */
		padding-block: var(--so-space-hero, clamp(2rem, 1rem + 3.9vw, 4.25rem));
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		/* The surround runs past the section's edges and is cut off there. */
		overflow: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The soft hero turns the frame round: the section takes the surround's colour and the surround the brand's. */
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the copy and the picture, a column on a phone. Its row gap spaces them stacked at every size;
	   from tablet up its column gap is the site grid's gutter. Its split is how many of twelve columns the copy takes
	   beside the picture from desktop up: the owner drags it between the two. */
	.hero__inner {
		--hero-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part: as wide as its place, whatever the container aligns, until a maximum width narrows it. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		width: 100%;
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
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	.hero__heading:where(.hero__heading--long) {
		font-size: calc(var(--so-text-display-size) * 0.92);
	}
	@media (min-width: 1024px) {
		.hero__heading:where(.hero__heading--long) {
			font-size: calc(var(--so-text-display-size) * 0.8);
		}
	}

	.hero__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 560px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-muted) .hero__lead {
		color: color-mix(in srgb, var(--so-color-text) 82%, var(--so-color-mat, var(--so-color-surface-alt)));
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Side by side wherever both labels fit, sharing a phone's width, else stacked across it; from tablet up, a row. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		flex: 1 1 auto;
		padding-inline: max(0px, calc(1.1em - var(--so-btn-edge-give, 0px)));
	}

	/* On the surround's deeper colour the second button's edge is drawn a step stronger. */
	:where(.hero--tone-muted .hero__actions) :global(.hero__secondary) {
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}

	/* The Image container part stands on the coloured surround, which is part of the page rather than a card on it: from
	   the picture's side of the section out to its edges, so the hero is two grounds meeting on a line. The surround
	   takes no width from the picture on a phone, where it is the lower ground of the two. */
	.hero__figure {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		max-width: 100%;
		aspect-ratio: 8 / 7;
		object-fit: cover;
		position: relative;
		isolation: isolate;
		padding-block-start: var(--so-space-xl);
	}
	.hero__figure::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 0 -100vh;
		inset-inline: -100vw;
		border: var(--so-border-mat, 0 solid transparent);
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.hero--tone-muted) .hero__figure::before {
		background: var(--so-color-mat-strong, var(--so-color-brand));
	}

	/* A faint tint shows until the picture loads. An unset one keeps its own ground and ink. It takes its container's
	   fit and focus and fills it, so a container sized by height or ratio is filled, and one left at its picture's own
	   ratio shows the picture whole. */
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: inherit;
		object-position: inherit;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 4%, transparent);
	}

	/* From tablet up the copy and the picture sit on the site's grid, each across all of it and on a row of its own
	   until desktop. */
	@media (min-width: 768px) {
		.hero__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.hero__figure {
			grid-row: 2;
			grid-column: 1 / -1;
			aspect-ratio: 4 / 3;
		}
		.hero__figure:where(:only-child) {
			grid-row: 1;
		}
		.hero__actions {
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			flex: none;
			padding-inline: max(0px, calc(1.35em - var(--so-btn-edge-give, 0px)));
		}
	}

	/* From desktop the copy and the picture sit side by side across whole columns, the copy's share of twelve scaled to
	   the site's column count and rounded once, never all of it: five and seven by default, so their outer and inner
	   edges meet the grid's lines. The media-start layout puts the copy's columns last, the same count. */
	@media (min-width: 1024px) {
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
		}
		:where(.hero--layout-media-start) .hero__inner {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure {
			aspect-ratio: var(--so-ratio-hero, 8 / 7);
			padding-block-start: 0;
			padding-inline-start: var(--so-space-2xl);
		}
		.hero__figure::before {
			inset-block: -100vh;
			inset-inline: 0 -100vw;
		}
		:where(.hero--layout-media-start) .hero__figure {
			padding-inline: 0 var(--so-space-2xl);
		}
		:where(.hero--layout-media-start) .hero__figure::before {
			inset-inline: -100vw 0;
		}
		/* The surround is heavy: the words stand a step further off it than a grid gutter. */
		.hero__content {
			padding-inline-end: var(--so-space-sm);
		}
		:where(.hero--layout-media-start) .hero__content {
			padding-inline: var(--so-space-lg) 0;
		}
		/* With no copy, the picture alone spans the frame at a reading width rather than leaving a column empty. */
		.hero__figure:where(:only-child) {
			grid-column: 1 / -1;
			justify-self: center;
			width: min(100%, var(--so-container-reading));
			padding-inline: 0;
		}
		.hero__figure:where(:only-child)::before {
			inset-inline: -100vw;
		}
		.hero__lead {
			margin-block-start: var(--so-space-sm);
		}
	}

	/* Printed stacked, the copy and the picture are a column, not a one-column grid. Chromium never breaks between a
	   grid's rows when only the section's padding below them runs past the sheet, so a hero that just misses the first
	   sheet with the header moved whole to the next one and left the site name alone on the first (#1432). A column
	   breaks between the copy and the picture. The side-by-side layout stays a grid. */
	@media print and (not (min-width: 1024px)) {
		.hero__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
	}

	/* With no picture the surround's ground is the whole opening's, and from desktop the words spread across it: the
	   title to the start, what follows it to the end, both resting on one line. */
	.hero:where(.hero--grounded) {
		padding-block: var(--so-space-section);
	}
	.hero:where(.hero--grounded.hero--tone-default) {
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.hero--grounded.hero--tone-default) .hero__lead {
		color: color-mix(in srgb, var(--so-color-text) 82%, var(--so-color-mat, var(--so-color-surface-alt)));
	}
	:where(.hero--grounded.hero--tone-default .hero__actions) :global(.hero__secondary) {
		border-color: color-mix(in srgb, currentColor 62%, transparent);
	}
	@media (min-width: 1024px) {
		.hero__inner:where(.hero--grounded *) {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--grounded) .hero__content {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
		.hero__content:where(.hero--grounded *):where(:has(> .hero__heading):has(> .hero__lead, > .hero__actions)) {
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: auto 1fr auto;
		}
		:where(.hero--grounded) .hero__eyebrow {
			grid-area: 1 / 1 / 2 / -1;
		}
		:where(.hero--grounded) .hero__heading {
			grid-area: 2 / 1 / 4 / var(--hero-line);
			padding-inline-end: var(--so-space-lg);
			align-self: end;
		}
		:where(.hero--grounded) .hero__lead {
			grid-area: 2 / var(--hero-line) / 3 / -1;
			align-self: end;
		}
		:where(.hero--grounded) .hero__actions {
			grid-area: 3 / var(--hero-line) / 4 / -1;
			margin-block-start: var(--so-space-sm);
		}
	}
</style>
