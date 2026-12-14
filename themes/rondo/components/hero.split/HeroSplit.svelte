<script>
	/**
	 * Split hero, Rondo's signature: a statement set at poster scale, then a solid colour field that runs off the page
	 * and steps down behind the picture. The copy stands on the high step, the picture on the low one.
	 * The default layout puts the picture at the end and media-start at the start. Cover turns the poster over: the
	 * copy's field and the picture fill the top and the statement runs beneath them. Column stands the picture the
	 * hero's whole height at the page's end edge, the statement and the copy's field beside it.
	 * Advert shows the picture whole and first, off the page's start edge, and sets everything said beside it on the
	 * hero's own ground, as one advertisement next to another; on a phone the picture still comes first.
	 * The brand tone floods the hero with the field's colour: the copy stands on a block of the dark ground, and the
	 * picture runs off the page beside it and drops one step out of the flood.
	 * With no picture the copy's field steps in from the half-way column and runs off the page. The editor still shows
	 * the empty picture slot in Edit so it can be chosen.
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

	// SoLink keeps an unfinished button available in Edit. Elsewhere it leaves it out, and the step
	// for it must go too. Keep both labels marked so the editor can still flag a missing destination.
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const showActions = $derived((so_editing === true && hasActions) || (has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	const showCopy = $derived(has(lead) || showActions);
	const showContent = $derived(has(eyebrow) || has(heading) || showCopy);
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
	/** A word too long for the advert's narrow column at its full size. */
	const wideWord = $derived(String(heading ?? '').split(/\s+/).some((part) => [...part].length > 10));
</script>

<section
	class={[
		'hero',
		'so-section',
		!showContent && 'hero--picture-only',
		!showCopy && 'hero--no-copy',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!showFigure && 'hero--bare',
		// Its picture runs to its foot, so what follows keeps its own space above it.
		showFigure && variant_layout === 'advert' && 'hero--spacing-none',
		so_o?.root,
		className
	]}
	hidden={so_editing !== true && !showContent && !showFigure} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasContent}
			<div class="hero__content" hidden={!showContent}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						data-so-text={so_text?.('heading')}
						this={headingLevel}
						class={['hero__heading', longHeading && 'hero__heading--long', wideWord && 'hero__heading--wide', so_o?.heading]}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead) || hasActions}
					<!-- The standfirst and buttons, which step down beside the picture. -->
					<div class={['hero__copy', so_o?.content]} hidden={!showCopy}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]} hidden={!showActions}>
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
			     is, so the page's head can ask for the same picture first (Studio preloads it only from plain sizes);
			     another split and a picture with no copy beside it show within a column or two of it. -->
			<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 690px, (min-width: 1024px) 58vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
		</figure>
		{/if}
	</div>
</section>

<style>
	/* The hero's four colours, chosen by its tone: its ground and ink, and the stepped field and the ink on it. A theme
	   may give its openings colours of their own (color.opening and the rest); without them they are the page's. */
	.hero {
		--hero-step-scale: 100;
		--hero-overlap: calc(var(--so-space-2xl) + var(--so-space-xl));
		--hero-ground: var(--so-color-opening, var(--so-color-background));
		--hero-ink: var(--so-color-on-opening, var(--so-color-text));
		--hero-field: var(--so-color-opening-field, var(--so-color-field, var(--so-color-brand)));
		--hero-field-ink: var(--so-color-on-opening-field, var(--so-color-on-field, var(--so-color-on-brand)));
		/* One step of the field, and the edge it bleeds over: everything else in the section keeps to the page's grid. */
		--hero-step: calc(var(--so-space-xl) * var(--hero-step-scale) / 100);
		--hero-bleed-start: 0 0 0 100vmax;
		--hero-bleed-end: 0 100vmax 0 0;
		padding-block: var(--so-space-2xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--hero-ground);
		color: var(--hero-ink);
	}
	/* An opening ground of its own stops behind the picture's foot, so the picture hangs out of it onto the page. */
	.hero:where(.hero--tone-default:not(.hero--bare, .hero--layout-cover, .hero--layout-column)) {
		background: linear-gradient(var(--hero-ground) 0 0) 0 0 / 100% calc(100% - var(--so-space-section) - 2 * var(--so-space-step, var(--so-space-2xl))) no-repeat var(--so-color-background);
	}
	/* With the picture down the edge or hung above, it stops where the content does: the space after it is the page's. */
	.hero:where(.hero--tone-default:is(.hero--layout-cover, .hero--layout-column):not(.hero--bare)) {
		background: linear-gradient(var(--hero-ground) 0 0) 0 0 / 100% calc(100% - var(--so-space-section)) no-repeat var(--so-color-background);
	}
	.hero:where(:global([dir='rtl'] *)) {
		--hero-bleed-start: 0 100vmax 0 0;
		--hero-bleed-end: 0 0 0 100vmax;
	}
	.hero:where(.hero--tone-muted) {
		--hero-ground: var(--so-color-surface-alt);
		--hero-ink: var(--so-color-text);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-ground: var(--so-color-inverse);
		--hero-ink: var(--so-color-on-inverse);
	}
	/* Flooded: the field is the ground, and the copy stands on a block of the dark ground. */
	.hero:where(.hero--tone-brand) {
		--hero-ground: var(--so-color-field, var(--so-color-brand));
		--hero-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--hero-field: var(--so-color-inverse);
		--hero-field-ink: var(--so-color-on-inverse);
	}

	/* The Container part: the statement over the copy and the picture. Its split is how many of twelve columns the copy
	   takes, from desktop up. */
	.hero__inner {
		--hero-split: 5;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		isolation: isolate;
	}

	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		width: 100%;
	}

	/* The eyebrow: a short line in the display face over the heading. */
	.hero__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}

	.hero__heading {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Balanced, so a short statement never ends on a word by itself. */
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	/* A long statement, and one sharing its row with a standing picture, steps down to the first heading's size. */
	.hero__heading:where(.hero__heading--long, .hero--layout-column *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* The copy stands on the field, which runs off both edges of a phone or a tablet and down behind the picture. What is
	   drawn on it (the buttons, links and focus rings) takes the field's ink. */
	.hero__copy {
		--so-surface-ink: var(--hero-field-ink);
		--so-surface-ink-text: var(--hero-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--hero-field-ink) 88%, var(--hero-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--so-surface-action: var(--so-color-field-action, var(--so-color-on-brand));
		--so-surface-action-text: var(--so-color-on-field-action, var(--so-color-brand-strong));
		--so-surface-action-hover: color-mix(in srgb, var(--so-color-field-action, var(--so-color-on-brand)) 88%, var(--hero-field));
		position: relative;
		z-index: 0;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		width: 100%;
		margin-block-start: var(--so-space-xl);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		color: var(--hero-field-ink);
	}
	.hero__copy::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--hero-field);
		border-image: linear-gradient(var(--hero-field) 0 0) fill 0 / 0 / var(--hero-bleed, 0 100vmax);
			}
	.hero__copy:where(.hero--tone-brand *) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
	}

	.hero__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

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
		.hero__copy {
			padding-block-start: var(--so-space-lg);
			gap: var(--so-space-md);
		}
	}

	/* The Image container part: the picture, standing on the field's low step. */
	.hero__figure {
		min-height: 0;
		position: relative;
		z-index: 1;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: inherit;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: var(--so-radius-media, 0);
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: var(--so-color-surface-alt);
	}

	/* Below desktop the field carries on behind the picture's upper part, which steps in from the start edge and out of
	   the field's foot. */
	@media (max-width: 1023.98px) {
		.hero__copy:where(:not(.hero--bare *, .hero--layout-cover *)) {
			padding-block-end: calc(var(--so-space-xl) + 2 * var(--so-space-2xl));
		}
		.hero__figure:where(:not(.hero--layout-cover *)) {
			margin-block-start: calc(-2 * var(--so-space-2xl));
			padding-inline-start: var(--hero-step);
		}
		.hero__figure:where(:only-child) {
			margin-block-start: 0;
		}
		/* Flooded: the picture follows the statement, inset at the start and off the page at the end, and the copy's block
		   closes the opening. */
		.hero:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column)) {
			padding-block-end: 0;
		}
		.hero__content:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column) *) {
			display: contents;
		}
		.hero__figure:where(.hero--tone-brand:not(.hero--layout-cover, .hero--layout-column) *) {
			order: 1;
			width: calc(100% + var(--so-container-gutter));
			max-width: none;
			aspect-ratio: 3 / 2;
			margin-block-start: var(--so-space-xl);
			margin-inline-end: calc(-1 * var(--so-container-gutter));
			padding-inline-start: 0;
		}
		.hero__copy:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column) *) {
			order: 2;
			margin-block-start: 0;
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		/* Cover leads with its picture, then the statement, then the field. */
		.hero__figure:where(.hero--layout-cover *) {
			order: -1;
			width: calc(100% + 2 * var(--so-container-gutter));
			max-width: none;
			margin-block-end: var(--so-space-xl);
			margin-inline: calc(-1 * var(--so-container-gutter));
		}
		.hero:where(.hero--layout-cover:not(.hero--bare)) {
			padding-block-start: 0;
		}
		:where(.hero--layout-cover .hero__figure) :global(.hero__media) {
			aspect-ratio: 3 / 2;
		}
		/* Column: the picture runs edge to edge between the statement and the copy, whose field rises into its foot. */
		.hero__content:where(.hero--layout-column:not(.hero--bare) *) {
			display: contents;
		}
		.hero__figure:where(.hero--layout-column *) {
			order: 1;
			width: calc(100% + 2 * var(--so-container-gutter));
			max-width: none;
			aspect-ratio: 3 / 2;
			margin-block-start: var(--so-space-xl);
			margin-inline: calc(-1 * var(--so-container-gutter));
			padding: 0;
		}
		.hero__copy:where(.hero--layout-column:not(.hero--bare) *) {
			order: 2;
			z-index: 2;
			width: calc(100% - var(--so-space-xl));
			margin-block-start: calc(-1 * var(--so-space-2xl));
			padding-block-end: var(--so-space-xl);
			padding-inline-end: var(--so-space-lg);
			--hero-bleed: var(--hero-bleed-start);
		}
	}

	@media (min-width: 768px) {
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
	@media (max-width: 767.98px) {
		.hero:where(.hero--tone-default:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand)) {
			padding-block-end: var(--so-space-section);
			background: var(--so-color-background) linear-gradient(var(--hero-ground) 0 0) 0 0 / 100% calc(100% - var(--so-space-section)) no-repeat;
		}
		/* The work comes before the explanation: the picture under the statement, standing into the field. */
		.hero__content:where(.hero--tone-default:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			display: contents;
		}
		.hero__figure:where(.hero--tone-default:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			order: 1;
			z-index: 1;
			margin-block-start: var(--so-space-lg);
			aspect-ratio: 3 / 2;
		}
		.hero__copy:where(.hero--tone-default:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			order: 2;
			margin-block-start: calc(-1 * var(--hero-overlap));
			padding-block: calc(var(--hero-overlap) + var(--so-space-lg)) var(--so-space-xl);
		}

		/* With the picture first, a phone keeps the stair: the picture runs off the start edge, the field climbs past it at
		   the far end, and its foot drops one more step back at the start. */
		.hero:where(.hero--layout-media-start.hero--tone-default:not(.hero--bare)) {
			--hero-riser: 4.5rem;
			--hero-rise: calc((100vw - var(--hero-riser)) * 0.75 - var(--hero-overlap) + var(--so-space-xl));
		}
		.hero__figure:where(.hero--layout-media-start.hero--tone-default:not(.hero--bare) *) {
			width: calc(100% + 2 * var(--so-container-gutter) - var(--hero-riser));
			margin-block-start: calc(var(--so-space-lg) + var(--so-space-xl));
			margin-inline-start: calc(-1 * var(--so-container-gutter));
			padding-inline-start: 0;
			aspect-ratio: 4 / 3;
			max-width: none;
		}
		.hero__copy:where(.hero--layout-media-start.hero--tone-default:not(.hero--bare) *) {
			margin-block-end: var(--hero-step);
		}
		.hero__copy:where(.hero--layout-media-start.hero--tone-default:not(.hero--bare) *)::before {
			inset: calc(-1 * var(--hero-rise)) calc(-1 * var(--so-container-gutter)) calc(-1 * var(--hero-step));
			border-image-source: none;
			clip-path: polygon(
				calc(100% - var(--hero-riser)) 0,
				100% 0,
				100% calc(100% - var(--hero-step)),
				50% calc(100% - var(--hero-step)),
				50% 100%,
				0 100%,
				0 var(--hero-rise),
				calc(100% - var(--hero-riser)) var(--hero-rise)
			);
		}
		.hero__copy:where(.hero--layout-media-start.hero--tone-default:not(.hero--bare) *):where(:global([dir='rtl'] *))::before {
			transform: scaleX(-1);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.hero {
			--hero-step: calc(16.667% * var(--hero-step-scale) / 100);
		}
	}

	/* From desktop the statement runs across the page and the field steps down under it: high behind the copy, running off
	   the page on the copy's side, then two steps lower behind the picture, running off the other, and one step further
	   down at the foot. */
	@media (min-width: 1024px) {
		.hero {
			--hero-step: calc(var(--so-space-step, var(--so-space-2xl)) * var(--hero-step-scale) / 100);
			padding-block-start: var(--so-space-2xl);
		}
		.hero:where(:has(.hero__figure)) {
			padding-block-end: calc(var(--so-space-section) + var(--hero-step));
		}
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: auto auto auto;
			column-gap: min(var(--so-grid-gutter), 85% / var(--hero-columns));
		}
		.hero__inner:where(.hero--layout-media-start *) {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			column-gap: normal;
		}
		.hero__eyebrow {
			grid-row: 1;
			grid-column: 1 / -1;
			justify-self: start;
		}
		.hero__heading {
			grid-row: 2;
			grid-column: 1 / -2;
		}
		.hero__heading:where(.hero__heading--long) {
			grid-column: 1 / -1;
		}

		/* The high step. */
		.hero__copy {
			grid-row: 3;
			grid-column: 1 / var(--hero-line);
			/* Down to one step above the picture's foot. */
			align-self: stretch;
			justify-content: start;
			margin-block: var(--so-space-xl) var(--hero-step);
			padding-block: var(--so-space-2xl);
			padding-inline-end: var(--so-space-xl);
		}
		.hero__copy::before {
			/* Over the gutter to the picture, so the two steps are one field. */
			inset-inline-end: calc(var(--so-grid-gutter) * -1);
			--hero-bleed: var(--hero-bleed-start);
		}
		.hero__copy:where(.hero--layout-media-start *) {
			grid-column: var(--hero-line) / -1;
			padding-inline: var(--so-space-xl) 0;
		}
		.hero__copy:where(.hero--layout-media-start *)::before {
			inset-inline: calc(var(--so-grid-gutter) * -1) 0;
			--hero-bleed: var(--hero-bleed-end);
		}

		/* With the picture first, the field makes one more step: a narrow riser climbs its far end into the space beside the
		   statement, which keeps to nine of the twelve columns. */
		.hero__heading:where(:not(.hero__heading--long)):where(.hero--layout-media-start:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			grid-column: 1 / calc(round(var(--hero-columns) * 3 / 4, 1) + 1);
			/* Short of the riser in the looks with the largest type. */
			font-size: var(--so-text-poster-size, var(--so-text-display-size));
		}
		.hero__copy:where(.hero--layout-media-start:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			margin-block-start: var(--so-space-lg);
		}
		.hero__copy:where(.hero--layout-media-start:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *)::after {
			content: '';
			position: absolute;
			inset-block-end: calc(100% - 1px);
			inset-inline-end: 0;
			z-index: -1;
			/* Three of the twelve columns, up past the statement's last line. */
			width: calc((min(100vw - 2 * var(--so-container-gutter), var(--so-container-content)) - 11 * var(--so-grid-gutter)) / 4 + 2 * var(--so-grid-gutter));
			height: calc(var(--so-space-lg) + var(--so-text-poster-size, var(--so-text-display-size)) * 0.95);
			background: var(--hero-field);
			border-image: linear-gradient(var(--hero-field) 0 0) fill 0 / 0 / var(--hero-bleed-end);
		}
		/* A long statement needs the whole width, so nothing climbs beside it. */
		.hero__copy:where(.hero__heading--long ~ *)::after {
			content: none;
		}
		.hero__figure:where(.hero--layout-media-start:not(.hero--bare, .hero--layout-cover, .hero--layout-column, .hero--tone-brand) *) {
			margin-block-start: calc(var(--so-space-lg) + var(--hero-step));
		}

		/* The low step, and the picture on it. */
		.hero__figure {
			grid-row: 3;
			grid-column: var(--hero-line) / -1;
			align-self: start;
			/* One step below the copy's field. */
			margin-block-start: calc(var(--so-space-xl) + var(--hero-step));
			aspect-ratio: 3 / 2;
		}
		.hero__figure::before {
			content: '';
			position: absolute;
			inset-block: var(--hero-step) calc(var(--hero-step) * -1);
			inset-inline: 0;
			z-index: -1;
			background: var(--hero-field);
			border-image: linear-gradient(var(--hero-field) 0 0) fill 0 / 0 / var(--hero-bleed, 0 100vmax);
			--hero-bleed: var(--hero-bleed-end);
		}
		.hero__figure:where(.hero--layout-media-start *) {
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure:where(.hero--layout-media-start *)::before {
			--hero-bleed: var(--hero-bleed-start);
		}

		/* Cover: the field and the picture hang from the header, the picture one step longer, and the statement runs
		   beneath. */
		.hero:where(.hero--layout-cover:not(.hero--bare)) {
			padding-block: 0 calc(var(--so-space-section) + var(--so-space-lg));
		}
		.hero__copy:where(.hero--layout-cover:not(.hero--bare) *) {
			grid-row: 1;
			margin-block: 0 var(--hero-step);
			padding-block: var(--so-space-xl);
		}
		.hero__figure:where(.hero--layout-cover *) {
			grid-row: 1;
			align-self: stretch;
			margin-block-start: 0;
			aspect-ratio: auto;
			min-height: 22rem;
		}
		:where(.hero--layout-cover .hero__figure) :global(.hero__media) {
			position: absolute;
			inset: 0;
			/* Off the page's end edge, as a poster is trimmed. */
			width: calc(100% + max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
			max-width: none;
		}
		.hero__figure:where(.hero--layout-cover *)::before {
			display: none;
		}
		.hero__eyebrow:where(.hero--layout-cover:not(.hero--bare) *) {
			grid-row: 2;
			margin-block-start: var(--so-space-lg);
		}
		.hero__heading:where(.hero--layout-cover:not(.hero--bare) *) {
			grid-row: 3;
			grid-column: 1 / -1;
			/* A poster's two lines, never one thin one in a look with smaller type. */
			max-width: 10em;
		}

		/* Column: the picture stands at the page's end edge for the hero's whole height and a step beyond it; the statement
		   and then the copy on its field fill the rest. */
		.hero:where(.hero--layout-column:not(.hero--bare)) {
			padding-block-start: 0;
		}
		.hero__content:where(.hero--layout-column:not(.hero--bare) *) {
			grid-column: 1 / var(--hero-line);
		}
		.hero__eyebrow:where(.hero--layout-column:not(.hero--bare) *) {
			margin-block-start: var(--so-space-2xl);
		}
		.hero__heading:where(.hero--layout-column:not(.hero--bare) *) {
			grid-column: 1 / -1;
			padding-inline-end: var(--so-space-lg);
		}
		.hero__copy:where(.hero--layout-column:not(.hero--bare) *) {
			grid-column: 1 / -1;
			margin-block-start: var(--so-space-2xl);
		}
		.hero__figure:where(.hero--layout-column *) {
			grid-row: 1 / -1;
			align-self: stretch;
			margin-block: 0 calc(var(--hero-step) * -1);
			aspect-ratio: auto;
			min-height: 45.5rem;
		}
		:where(.hero--layout-column .hero__figure) :global(.hero__media) {
			position: absolute;
			inset: 0;
			width: calc(100% + max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
			max-width: none;
		}
		.hero__figure:where(.hero--layout-column *)::before {
			display: none;
		}

		/* Flooded: the picture hangs beside the copy's block, off the page's edge and one step below the flood. */
		.hero:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column)) {
			padding-block-end: var(--so-space-lg);
			background: linear-gradient(var(--hero-ground) 0 0) 0 0 / 100% calc(100% - var(--so-space-lg) - var(--hero-step)) no-repeat var(--so-color-background);
		}
		.hero__copy:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column) *) {
			margin-block-start: calc(var(--so-space-xl) + var(--hero-step));
		}
		.hero__figure:where(.hero--tone-brand:not(.hero--layout-cover, .hero--layout-column) *) {
			align-self: stretch;
			margin-block-start: var(--so-space-xl);
			aspect-ratio: auto;
			min-height: 31rem;
		}
		:where(.hero--tone-brand:not(.hero--layout-cover, .hero--layout-column) .hero__figure) :global(.hero__media) {
			position: absolute;
			inset-block: 0;
			inset-inline: 0 auto;
			width: calc(100% + max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
			max-width: none;
		}
		:where(.hero--tone-brand.hero--layout-media-start .hero__figure) :global(.hero__media) {
			inset-inline: auto 0;
		}
		.hero__figure:where(.hero--tone-brand *)::before {
			display: none;
		}

		.hero__heading:where(.hero--tone-brand:not(.hero--bare, .hero--layout-cover, .hero--layout-column) *) {
			grid-column: 1 / -1;
		}

		/* No picture: the field steps in from the half-way column and runs off the page. */
		.hero__copy:where(.hero--bare *) {
			grid-column: calc(round(var(--hero-columns) * 5 / 12, 1) + 1) / -1;
			padding-block: var(--so-space-2xl);
			padding-inline: var(--so-space-2xl) 0;
		}
		.hero__copy:where(.hero--bare *)::before {
			inset-inline: 0;
			--hero-bleed: var(--hero-bleed-end);
		}

		.hero__figure:where(:only-child) {
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			margin-block-start: 0;
		}
	}

	/* Advert: the picture whole and first, and the statement and the copy on the hero's ground beside it, with no field.
	   The heading is measured against its own column, so its longest word always fits. */
	.hero:where(.hero--layout-advert:not(.hero--bare)) {
		padding-block: 0;
		background: var(--hero-ground);
	}
	.hero__content:where(.hero--layout-advert:not(.hero--bare) *) {
		display: flex;
		flex-direction: column;
		order: 2;
		container-type: inline-size;
		padding-block: var(--so-space-lg) var(--so-space-xl);
	}
	.hero__heading:where(.hero--layout-advert:not(.hero--bare) *) {
		margin-block-start: 0;
		/* Two words to a line, so a sentence breaks where it is said. */
		font-size: min(var(--so-text-display-size), 12.4cqi);
		line-height: 1;
	}
	.hero__eyebrow:where(.hero--layout-advert:not(.hero--bare) *) {
		margin-block-end: var(--so-space-sm);
	}
	.hero__heading:where(.hero--layout-advert:not(.hero--bare) .hero__heading--wide) {
		font-size: min(var(--so-text-h1-size), 11cqi);
		line-height: 1.02;
	}
	.hero__heading:where(.hero--layout-advert:not(.hero--bare) .hero__heading--long) {
		font-size: min(var(--so-text-h2-size), 8cqi);
		line-height: var(--so-text-h2-line-height);
	}
	.hero__copy:where(.hero--layout-advert *) {
		margin-block: 0;
		padding: var(--so-space-lg) 0 0;
		color: inherit;
	}
	.hero__copy:where(.hero--layout-advert *)::before,
	.hero__copy:where(.hero--layout-advert *)::after {
		content: none;
	}
	/* Keep the same panel and action colours when the picture is cleared. */
	.hero__copy:where(.hero--layout-advert.hero--tone-brand *) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.hero__copy:where(.hero--layout-advert.hero--tone-default *) {
		--so-surface-ink: var(--hero-ink);
		--so-surface-ink-text: var(--hero-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--hero-ink) 88%, var(--hero-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--hero-ink));
	}
	.hero__copy:where(.hero--layout-advert.hero--tone-muted *) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
	}
	.hero__copy:where(.hero--layout-advert.hero--tone-inverse *) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
	}
	.hero__figure:where(.hero--layout-advert *) {
		order: 1;
		width: calc(100% + 2 * var(--so-container-gutter));
		max-width: none;
		margin: 0 calc(-1 * var(--so-container-gutter));
		padding: 0;
		aspect-ratio: 3 / 2;
	}
	.hero__figure:where(.hero--layout-advert *)::before {
		content: none;
	}
	@media (min-width: 1024px) {
		.hero__inner:where(.hero--layout-advert *) {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
			--hero-edge: max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
		}
		.hero__content:where(.hero--layout-advert:not(.hero--bare) *) {
			grid-column: var(--hero-line) / -1;
			grid-row: 1 / -1;
			padding-block: var(--so-space-lg);
			padding-inline-start: var(--so-space-sm);
		}
		/* What is asked stands at the foot, level with the bottom of the picture. */
		.hero__copy:where(.hero--layout-advert:not(.hero--bare) *) {
			flex: 1;
			justify-content: end;
		}
		.hero__figure:where(.hero--layout-advert *) {
			grid-column: 1 / var(--hero-line);
			grid-row: 1 / -1;
			align-self: stretch;
			width: auto;
			min-height: 0;
			aspect-ratio: auto;
			margin: 0;
			margin-inline-start: calc(-1 * var(--hero-edge));
		}
		/* Holds three by two at the width it has; a longer panel makes the picture taller, never wider. */
		.hero__figure:where(.hero--layout-advert *)::before {
			content: '';
			display: block;
			position: static;
			aspect-ratio: 3 / 2;
			--hero-field: transparent;
		}
		:where(.hero--layout-advert .hero__figure) :global(.hero__media) {
			position: absolute;
			inset: 0;
			width: 100%;
			max-width: none;
		}
		.hero__figure:where(.hero--layout-advert *):where(:only-child) {
			grid-column: 1 / -1;
			margin-inline-end: calc(-1 * var(--hero-edge));
		}
	}

	@media print and (not (min-width: 1024px)) {
		.hero__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
	}

	/* Only the copy's field can sit behind a picture. Without that field, keep the title clear
	   and leave the picture on its own step. */
	@media (max-width: 1023.98px) {
		:where(.hero--no-copy:not(.hero--layout-cover, .hero--layout-advert)) .hero__figure {
			margin-block-start: var(--so-space-xl);
		}
	}
	.hero__figure:where(.hero--picture-only *) {
		grid-column: 1 / -1;
		grid-row: 1;
		width: 100%;
		margin: 0;
		padding: 0;
		min-height: 0;
		aspect-ratio: 16 / 9;
	}
	:where(.hero--picture-only .hero__figure) :global(.hero__media) {
		inset: 0;
		width: 100%;
	}
	.hero__figure:where(.hero--picture-only *)::before {
		display: none;
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.hero:where([hidden]),
	.hero :where([hidden]) {
		display: none;
	}
</style>
