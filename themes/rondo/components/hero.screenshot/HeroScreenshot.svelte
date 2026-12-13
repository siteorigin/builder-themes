<script>
	/**
	 * Work-first hero: a display heading across the page on a line of its own, then its copy and buttons on the row
	 * beneath, stepped in to the end columns (from the fifth of twelve by default, or the step the owner drags), over
	 * ONE wide picture of a selected project set on a solid colour field, the picture running off the field's end and
	 * foot like a print slid into a board. The window frame adds a hairline bar with the project's title in the marker
	 * face; the plain frame leaves it out. A caption strip under a heavy rule, a sentence in the small text style,
	 * closes the picture. The full frame turns the order round: the picture runs edge to edge under the header and the
	 * page's own ground steps up into it carrying the heading, with the copy beside its foot. The stacked layout runs the copy flush under the heading instead of stepping it in.
	 * The copy can stand on a step of its own, right up to the end edge. With no picture the title and copy
	 * keep their ground. Only the printed frame and its caption go away.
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
		variant_panel = 'plain',
		captionBelow = false,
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
	// SoLink keeps an unfinished button available in Edit. Elsewhere it leaves it out, and the step
	// for it must go too. Keep both labels marked so the editor can still flag a missing destination.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const showActions = $derived((so_editing === true && hasActions) || (has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	const showCopy = $derived(has(lead) || showActions);
	const showContent = $derived(has(eyebrow) || has(heading) || showCopy);
	const hasCopy = $derived(has(lead) || hasActions);
	// The picture, its field and its caption: drawn when there is a picture, and in the editor's Edit view so an empty one
	// can be chosen. A published hero with no picture shows no empty frame and no caption about a picture that is not there.
	const showFigure = $derived(has(image) || so_editing === true);
	// At a narrow copy step the title may have just four columns. Estimate the space its longest word
	// needs, even when the owner changes the step. A long statement also uses the smaller heading face.
	const longestRun = $derived(Math.max(1, ...String(heading ?? '').split(/[\s\u200b\p{Ideographic}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}-]+/u).map((part) => [...part].length)));
	const longHeading = $derived([...String(heading ?? '')].length > 90 || longestRun > 16);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--panel-${variant_panel}`,
		!showFigure && 'hero--bare',
		variant_frame === 'full' && has(caption) && (captionBelow || [...caption].length > 72) && 'hero--caption-below',
		!hasTitle && 'hero--no-title',
		!has(lead) && 'hero--no-lead',
		so_o?.root,
		className
	]}
	hidden={so_editing !== true && !showContent && !showFigure} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasTitle || hasCopy}
			<div class={['hero__intro', so_o?.content]} hidden={!showContent}>
				{#if hasTitle}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								data-so-text={so_text?.('heading')}
								this={headingLevel}
								style:--hero-run={longestRun}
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
					<div class={['hero__copy', !has(lead) && 'hero__copy--actions', so_o?.copy]} hidden={!showCopy}>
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
		{#if showFigure}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<div class="hero__chrome">
						<span data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</span>
					</div>
				{/if}
				<div class="hero__crop">
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
				</div>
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
		--hero-picture-rise: 100;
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
		container-type: inline-size;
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
		max-width: 100%;
		font-family: var(--so-text-display-family);
		--hero-fit: max(var(--so-text-h3-size), 100cqi / (var(--hero-run, 1) * 0.58));
		font-size: min(var(--so-text-display-size), var(--hero-fit));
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
		font-size: min(var(--so-text-h1-size), var(--hero-fit));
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

	/* The window's bar: a hairline under the project's title in the label face, on the field. */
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

	.hero__crop {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		object-fit: inherit;
		object-position: inherit;
		overflow: clip;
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
	   label face stays with the frame's short label above the picture. */
	.hero__caption {
		flex: none;
		padding-block-start: var(--so-space-sm);
		padding-inline-end: max(0px, calc(100% - 34em));
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
		overflow-wrap: break-word;
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	:where(.hero--tone-inverse) .hero__caption {
		border-block-start-color: var(--so-color-on-inverse);
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* From tablet up the introduction and the picture sit on the site's grid, each across all of it and on a row of
	   its own until desktop, so a span chosen for either lands on the same columns as the sections around it and they
	   still stack. The copy steps in under the title to the far eight columns; the stacked layout runs it flush. */
	@media (min-width: 768px) {
		.hero__inner {
			/* The copy's line: a third of the way across the site's own grid (the fifth of twelve). */
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-step: calc(round(down, var(--hero-columns) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--hero-columns));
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
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--hero-columns));
		}
		.hero__copy {
			grid-column: var(--hero-step) / -1;
		}
		.hero__title,
		.hero__copy:where(:first-child),
		:where(.hero--layout-centered) .hero__copy {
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
			padding-block-start: var(--so-space-2xl);
		}
		.hero__inner {
			row-gap: var(--so-space-lg);
		}
		.hero__intro,
		.hero__figure {
			grid-row: auto;
		}
		.hero__intro {
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			align-items: start;
			/* A display line's descenders reach the foot of its box, so the copy keeps a full step clear of them. */
			row-gap: var(--so-space-lg);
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
		/* Flush at the start, as wide as it would be stepped in. */
		.hero__copy:where(:first-child),
		:where(.hero--layout-centered) .hero__copy,
		.hero__copy:where(.hero__copy--actions) {
			grid-column: 1 / -1;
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
		margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-xs)) * var(--hero-picture-rise) / 100);
	}
	.hero__title:where(.hero--frame-full:not(.hero--bare) *) {
		--hero-title-ground: var(--so-color-opening, var(--so-color-background));
		padding-block-start: var(--so-space-lg);
		padding-inline-end: var(--so-space-lg);
		/* The ground runs off the page's start edge with it; drawn past the box, it never widens the page. */
		border-image: linear-gradient(var(--hero-title-ground) 0 0) fill 0 / 0 / 0 0 0 100vmax;
	}
	.hero__title:where(:global([dir='rtl'] *)):where(.hero--frame-full:not(.hero--bare) *) {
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
			--hero-rise: calc(var(--so-space-rise, 9rem) * var(--hero-picture-rise) / 100);
			margin-block-start: calc(-1 * var(--hero-rise));
		}
		/* A third of the page's width, and no taller than 40rem on the widest screens. */
		:where(.hero--frame-full .hero__frame) :global(.hero__media) {
			aspect-ratio: 100 / 34;
		}
		/* With a lead, the heading keeps its share of the columns. A row of actions alone follows a full title. */
		.hero__title:where(.hero--frame-full.hero--layout-default:not(.hero--bare, .hero--no-lead) *) {
			grid-column: 1 / var(--hero-line);
		}
		/* Clear of the picture's foot, however tall the heading grows beside it. */
		.hero__copy:where(.hero--frame-full.hero--layout-default:not(.hero--bare, .hero--no-lead) *) {
			grid-row: 1;
			padding-block-start: calc(var(--hero-rise) + var(--so-space-lg));
			padding-inline-start: var(--so-space-lg);
		}
		.hero__inset:where(.hero--frame-full.hero--layout-default:not(.hero--bare, .hero--no-lead) *) {
			grid-row: 1;
		}
		.hero__inset:where(.hero--frame-full *) {
			z-index: -1;
		}
		/* The heading still takes the full row when the picture goes away. */
		.hero__title:where(.hero--frame-full.hero--bare *) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1883px) {
		:where(.hero--frame-full .hero__frame) :global(.hero__media) {
			aspect-ratio: auto;
			height: 40rem;
		}
	}

	/* A short credit can sit on a picture. A long one takes a strip to itself, even with
	   the largest rise set. A lead without a title has no solid step behind it. */
	:where(.hero--caption-below) .hero__caption {
		position: static;
		padding: var(--so-space-sm) max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
	}
	:where(.hero--caption-below) .hero__figure {
		gap: 0;
	}
	:where(.hero--frame-full.hero--no-title, .hero--caption-below) .hero__intro {
		--hero-rise: 0px;
		margin-block-start: 0;
	}
	:where(.hero--frame-full.hero--no-title) .hero__copy {
		padding-block-start: var(--so-space-lg);
		padding-inline-start: 0;
	}

	/* The colour belongs to the copy and travels with it, even without the print above. */
	.hero__copy:where(.hero--panel-field *, .hero--panel-inverse *) {
		--hero-panel: var(--so-color-field, var(--so-color-brand));
		--hero-panel-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink: var(--hero-panel-ink);
		--so-surface-ink-text: var(--hero-panel);
		--so-surface-ink-hover: color-mix(in srgb, var(--hero-panel-ink) 88%, var(--hero-panel));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--so-surface-action: initial;
		--so-surface-action-text: initial;
		--so-surface-action-hover: initial;
		padding-block: var(--so-space-lg);
		padding-inline-start: min(var(--so-space-lg), 8%);
		background: var(--hero-panel);
		color: var(--hero-panel-ink);
		border-image: linear-gradient(var(--hero-panel) 0 0) fill 0 / 0 / 0 100vmax 0 0;
	}
	.hero__copy:where(.hero--panel-inverse *) {
		--hero-panel: var(--so-color-inverse);
		--hero-panel-ink: var(--so-color-on-inverse);
	}
	.hero__copy:where(.hero--panel-field *, .hero--panel-inverse *):where(:global([dir='rtl'] *)) {
		border-image-outset: 0 0 0 100vmax;
	}
	.hero__lead:where(.hero--panel-field *, .hero--panel-inverse *) {
		color: inherit;
	}
	@media (min-width: 1024px) {
		.hero__copy:where(.hero--frame-full.hero--layout-default:not(.hero--bare, .hero--no-lead, .hero--panel-plain) *) {
			margin-block-start: var(--hero-rise);
		}
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.hero:where([hidden]),
	.hero__intro:where([hidden]),
	.hero__copy:where([hidden]),
	.hero__actions:where([hidden]) {
		display: none;
	}
</style>
