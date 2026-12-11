<script>
	/**
	 * Split hero: Barrow's campaign band. The heading, copy and one way into the shop beside a picture that runs to the
	 * screen's edge from desktop up, across whole columns of the site's grid (five and seven of twelve by default, or the
	 * split the owner drags), in a band short enough that the category routes under it share the first screen; stacked
	 * picture first, in a wide crop, on phones and tablets. The media-start layout puts the picture on the start side.
	 * With no picture, the published band is the copy alone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Workwear',
		heading = 'Cotton workwear and wool layers, made to last',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A twill overshirt, a merino crew and the trousers that go with them, each shown with its price, sizes and fabric.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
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
	// Barrow keeps one button in its opening: a second route beside the primary is a text link, so the way into the shop
	// is the only thing that reads as a button.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'text' : 'primary');
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!has(image) && 'hero--no-picture',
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
						class={['hero__heading', so_o?.heading]}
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
		<figure class={['hero__figure', so_o?.figure]}>
			<!-- How wide the picture shows, for the browser to pick its size: seven of the grid's twelve columns from desktop
			     up (the default split), capped by the 1200px container, and the whole width below. Written out as it
			     is, so the page's head can ask for the same picture first (the Builder preloads it only from plain sizes);
			     another split and a picture with no copy beside it show within a column or two of it. -->
			<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 690px, (min-width: 1024px) 58vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
		</figure>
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

	/* The Container part: the copy and the picture, a column on a phone. Its row gap spaces them stacked at every size;
	   from tablet up its column gap is the site grid's gutter. Its split is how many of twelve columns the copy takes
	   beside the picture from desktop up: the owner drags it between the two. */
	.hero__inner {
		--hero-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part: as wide as its place, whatever the container aligns, until a maximum width narrows it. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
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
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The Image container part: its width, height and aspect ratio are the picture's, which fills it. */
	.hero__figure {
		width: 100%;
		max-width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}

	/* The picture sits in a soft frame, a faint tint showing until it loads. An unset one keeps its own ground and ink.
	   It takes its container's ratio, fit and focus, so a container sized by height or ratio is filled, and one left
	   at its picture's own ratio shows the picture whole. */
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border: 1px solid color-mix(in srgb, currentColor 9%, transparent);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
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
		/* With no copy, the picture alone spans the frame at a reading width rather than leaving a column empty. */
		.hero__figure:where(:only-child) {
			grid-column: 1 / -1;
			justify-self: center;
			width: min(100%, var(--so-container-reading));
		}
		.hero__lead {
			margin-block-start: var(--so-space-sm);
		}
	}

	/* Barrow's merchandising opening: a short campaign band, so the way into the shop and the catalogue below it share
	   the first screen. The picture runs edge to edge beside the copy, flat on a soft ground. On a phone and a tablet the
	   picture comes first, cropped wide so the copy and the button stay on the first screen; from desktop it takes its
	   share of the band to the screen's edge, and the band stops at about 500px so the category routes under it show. */
	.hero {
		padding-block: 0 var(--so-space-lg);
		padding-inline: 0;
	}
	.hero__inner {
		gap: var(--so-space-lg);
		max-width: none;
	}
	.hero__figure {
		order: -1;
		aspect-ratio: 16 / 10;
	}
	:where(.hero__figure) :global(.hero__media) {
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	.hero__content {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		padding-inline: var(--so-container-gutter);
		margin-inline: auto;
	}
	/* A campaign headline, not a poster: the first heading's scale, so the offer, its line and the button fit beside or
	   under the picture without pushing the catalogue off the screen. */
	.hero__heading {
		max-width: 18ch;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 46ch;
		text-wrap: pretty;
	}
	.hero__actions {
		margin-block-start: var(--so-space-md);
	}
	/* A tablet stacks like a phone, picture first, in a wider crop, rather than the copy above a picture as tall as the
	   screen. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.hero__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
		.hero__figure {
			aspect-ratio: 16 / 7;
		}
	}
	@media (min-width: 1024px) {
		.hero {
			padding-block: 0;
		}
		/* The site's columns: the copy takes its split (five of twelve by default) and the picture the rest, in a band of
		   about 500px. The copy sits where the Container's alignment puts it (centred unless a placement moves it up or
		   down); the picture always fills the band's height. */
		.hero__inner {
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: center;
			gap: 0;
			min-height: clamp(30rem, 62vh, 32.5rem);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			justify-content: center;
			max-width: none;
			margin-inline: 0;
			padding-block: var(--so-space-2xl);
			padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
			padding-inline-end: var(--so-space-2xl);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
			padding-inline-start: var(--so-space-2xl);
			padding-inline-end: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		}
		.hero__figure {
			order: 0;
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			align-self: stretch;
			aspect-ratio: auto;
			min-height: 100%;
			height: 100%;
			/* The picture's own proportions never size the band: it fills whatever height the band and the copy give it. */
			contain: size;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure:where(:only-child) {
			grid-column: 1 / -1;
			width: 100%;
		}
		.hero__actions {
			margin-block-start: var(--so-space-lg);
		}
	}

	/* No picture yet: in the editor the frame stays, to be filled; on the published site the band is the copy alone, in
	   the content's width, with a section's room above it. */
	:global(:where(html:not([data-so-editing]))) .hero:where(.hero--no-picture) {
		padding-block: var(--so-space-section);
	}
	:global(:where(html:not([data-so-editing]))) :where(.hero--no-picture) .hero__figure {
		display: none;
	}
	/* With neither copy nor a picture there is nothing to show, so the published page has no empty band. */
	:global(:where(html:not([data-so-editing]))) .hero:where(.hero--no-picture:not(:has(.hero__content))) {
		display: none;
	}
	@media (min-width: 1024px) {
		:global(:where(html:not([data-so-editing]))) :where(.hero--no-picture) .hero__inner {
			min-height: 0;
		}
		:global(:where(html:not([data-so-editing]))) :where(.hero--no-picture) .hero__heading {
			max-width: 26ch;
		}
		:global(:where(html:not([data-so-editing]))) :where(.hero--no-picture) .hero__content {
			grid-column: 1 / -1;
			padding-block: 0;
			padding-inline: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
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

	/* The second route is a text link, so on a phone it centres under the full-width button with a full touch target
	   instead of stretching into a thin line of words. */
	:where(.hero__actions) :global(.hero__secondary:where(.so-btn--text)) {
		align-self: center;
		min-height: 0;
		padding-block: max(0.2em, calc((44px - 1lh) / 2));
	}
</style>
