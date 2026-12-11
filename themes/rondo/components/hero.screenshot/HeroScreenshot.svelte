<script>
	/**
	 * Work-first hero: a display heading across the page, its copy and buttons stepped beside it (eight and four of
	 * twelve columns by default, or the split the owner drags), over ONE wide picture of a selected project set on a
	 * solid colour field, the picture running off the field's end and foot like a print slid into a board. The window
	 * frame adds a hairline bar with the project's title in the marker face; the plain frame leaves it out. A mono
	 * caption strip under a heavy rule closes the picture. The stacked layout runs the copy under the heading instead.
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
		class: className = ''
	} = $props();

	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasCopy = $derived(has(lead) || hasActions);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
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
			</div>
		{/if}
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
	</div>
</section>

<style>
	.hero {
		padding-block: clamp(4.5rem, 3rem + 5vw, 8rem);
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

	/* The Introduction part: the title over the copy on a phone, side by side from desktop up (a grid gutter apart,
	   so its row gap is the one to change); as wide as its place until a maximum width narrows it. Its split is how
	   many of twelve columns the title takes beside the copy from desktop up: the owner drags it between the two. */
	.hero__intro {
		--hero-split: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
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

	/* The marker: a square in the brand colour (lime on a dark band) and a mono label. */
	.hero__eyebrow {
		display: inline-flex;
		align-items: center;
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
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	.hero__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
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
	}

	/* The Frame part: the solid field, in the brand colour (lime on a dark band). It pads only its start and top edges,
	   so the picture runs off its end and foot. Its text is the field's own ink, whatever the section's tone. */
	.hero__frame {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		padding-block-start: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		border-radius: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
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
		white-space: nowrap;
		text-overflow: ellipsis;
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

	/* The caption strip: mono, under a heavy rule, the project's note. */
	.hero__caption {
		flex: none;
		max-width: 48em;
		padding-block-start: var(--so-space-sm);
		border-block-start: 2px solid currentColor;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* From tablet up the introduction and the picture sit on the site's grid, each across all of it and on a row of
	   its own until desktop, so a span chosen for either lands on the same columns as the sections around it and they
	   still stack. The stacked layout steps its copy in to the far seven columns. */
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
		.hero__frame {
			padding-block-start: var(--so-space-lg);
			padding-inline-start: var(--so-space-lg);
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 9;
		}
		:where(.hero--layout-centered) .hero__intro {
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-centered) .hero__title {
			grid-column: 1 / -1;
		}
		:where(.hero--layout-centered) .hero__copy {
			grid-column: 6 / -1;
		}
	}

	/* From desktop the introduction lays out on the site's columns too: the title's share of twelve scaled to the
	   site's column count and rounded, never all of it, and the copy across the rest (eight and four by default), both
	   resting on the same line. With only one of them, or in the stacked layout, it takes the whole width (the copy
	   stepped in). */
	@media (min-width: 1024px) {
		.hero__inner {
			row-gap: var(--so-space-3xl);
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
		.hero__title:where(:only-child),
		.hero__copy:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero--layout-centered) .hero__copy {
			grid-column: 7 / -1;
		}
		.hero__title:where(:only-child) {
			grid-column: 1 / calc(var(--hero-columns) - 1);
		}
	}
</style>
