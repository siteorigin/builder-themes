<script>
	/**
	 * Wide-picture hero, Mullion's way of opening a page on one panorama: a line of display type with a short statement
	 * and its actions standing on the same line, then a wide picture with its caption under it. Edge to edge, the picture
	 * runs to both sides of the window. No window, no frame, no shadow: the picture is the
	 * thing. The Titled frame adds the picture's title as a small line above it, the way a drawing carries its title; the stacked layout puts the statement under the heading instead of beside it.
	 * (The ids keep the contract the other themes share: "centered" is the stacked layout, "window" the titled frame.)
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Residential architecture',
		heading = 'A house for a corner plot, drawn to the last joint',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Plans, sections and a model, made with the family who will live in it.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = '',
		captionTitle = '',
		captionLink = null,
		caption = 'Corner House (concept). The south elevation, drawn at dusk.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'plain',
		variant_width = 'content',
		variant_fit = 'cover',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel));
	/** The owner may set the slot as tall as a square on a phone, and 2:1 from tablet up, whatever shape it starts as. */
	const sizes = $derived(`${cropped(image, 2, variant_width === 'full' ? '(min-width: 768px) 100vw' : '(min-width: 1320px) 1320px')}, ${cropped(image, 1, '100vw')}`);
	/** Published with no picture, the opening is its words alone: no empty frame, and no caption under nothing. */
	const hasFigure = $derived(has(image) || so_editing === true);
</script>
{#if hasIntro || hasFigure}
<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--width-${variant_width}`,
		`hero--fit-${variant_fit}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if hasIntro}
			<div class={['hero__intro', so_o?.content]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								this={headingLevel}
								data-so-text={so_text?.('heading')}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
								class={['hero__heading', so_o?.heading]}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead) || has(primaryLabel) || has(secondaryLabel)}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if has(primaryLabel) || has(secondaryLabel)}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if hasFigure}
			<figure class={['hero__figure', so_o?.figure]}>
				{#if variant_frame === 'window' && has(image) && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
				{/if}
				<div class={['hero__frame', so_o?.frame]}>
					<SoImage {image} eager={so_eager} sizes={sizes} class={['hero__media', so_o?.media]} />
				</div>
				{#if has(image) && (has(captionTitle) || has(caption))}
					<figcaption class={['hero__caption', so_o?.label]}>
						{#if has(captionTitle)}<SoLink data-so-text={so_text?.('captionTitle')} link={captionLink} appearance="plain" class={['hero__work', so_o?.captionTitle]}>{captionTitle}</SoLink>{/if}
						{#if has(caption)}<span data-so-text={so_text?.('caption')} class={['hero__note', so_o?.caption]}>{caption}</span>{/if}
					</figcaption>
				{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.hero {
		--hero-rule: color-mix(in srgb, currentColor 20%, transparent);
		--hero-muted: var(--so-color-muted);
		padding-block: var(--so-space-2xl) var(--so-space-section);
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
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction, then the picture, with the room a gallery leaves between a label and a work. */
	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part. Stacked, the heading group and the copy are one
	   column; from tablet up, the heading takes its share of twelve columns and the copy the rest, its last line level
	   with the heading's. The heading's share is its split. */
	.hero__intro {
		--hero-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.hero__title {
		display: flex;
		flex-direction: column;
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
	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-muted);
	}
	.hero__heading {
		text-wrap: balance;
		max-width: 20em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.hero__lead {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--hero-muted);
	}
	.hero__actions {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
	}
	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}

	/* The Screenshot part: the picture and what is written about it. */
	.hero__figure {
		min-width: 0;
	}
	.hero__frame-title {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
		margin-block-end: var(--so-space-xs);
	}
	/* The label: the work's name in the page's ink, a link when it leads somewhere, then what it is in the quiet one. */
	.hero__caption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}
	:where(.hero__caption) :global(.hero__work) {
		font-size: 1.0714em;
		font-weight: var(--so-text-button-weight);
		color: var(--so-surface-ink, var(--so-color-text));
	}
	:where(.hero--tone-inverse .hero__caption) :global(.hero__work) {
		color: var(--so-color-on-inverse);
	}
	/* The arrow stays with the work's name even if the name wraps: a box of its own after the last word,
	   so the hover underline stays on the words. It counts no width, and draws in the room the link keeps
	   at its end. */
	:where(.hero__caption) :global(.hero__work:where(a)) {
		display: inline-block;
		align-content: center;
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
		padding-inline-end: calc(var(--so-space-xs) + 1em);
	}
	:where(.hero__caption) :global(.hero__work:where(a))::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	:where(.hero__caption) :global(.hero__work:where(a:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__caption) :global(.hero__work:where(a:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
	}
	.hero__caption:where(:has(:global(a.hero__work))) {
		margin-block-start: 0;
	}
	.hero__note {
		max-width: 40em;
	}
	/* The Frame part is the slot the picture fills: 3:2 on a phone, 2:1 from tablet up, so nothing shifts as it loads. */
	.hero__frame {
		overflow: clip;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		background: var(--so-color-surface-alt);
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.hero__frame:where(.hero--fit-contain *) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: inherit;
	}
	/* Where the owner has not chosen a picture, the slot stays a quiet hairline field of the same shape. */
	:where(.hero__frame) :global(.so-img--placeholder) {
		border-color: var(--hero-rule);
		color: var(--hero-muted);
	}

	/* Edge to edge: the picture leaves the container for both sides of the window (the page's own width, so a scroll bar
	   never pushes it sideways); its caption keeps the container's start edge. */
	:where(.hero--width-full) .hero__frame {
		margin-inline: calc((100% - 100cqi) / 2 - var(--so-container-gutter));
		border-radius: 0;
	}
	/* Centred, so a narrower figure narrows its caption and the picture still reaches both sides of the window. */
	:where(.hero--width-full) .hero__figure {
		align-self: center;
		width: 100%;
	}
	.hero:where(.hero--width-full) {
		container-type: inline-size;
	}

	/* Edge to edge on a phone, the picture opens the page and the words follow it. */
	@media (max-width: 767.98px) {
		.hero:where(.hero--width-full:has(.hero__figure)) {
			padding-block-start: 0;
		}
		:where(.hero--width-full) .hero__figure {
			order: -1;
		}
		.hero__intro:where(.hero--width-full *) {
			gap: var(--so-space-lg);
		}
		:where(.hero--width-full) .hero__frame {
			aspect-ratio: 12 / 5;
		}
		/* A line of type alone stays over the picture here too, large, and its action follows under the caption. */
		.hero__intro:where(.hero--width-full:not(.hero--layout-centered):has(.hero__figure) *):where(:not(:has(.hero__lead, .hero__eyebrow))) {
			display: contents;
		}
		:where(.hero--width-full:not(.hero--layout-centered):has(.hero__figure) .hero__intro:not(:has(.hero__lead, .hero__eyebrow))) .hero__title {
			order: -2;
			padding-block-start: var(--so-space-lg);
		}
		:where(.hero--width-full:not(.hero--layout-centered):has(.hero__figure) .hero__intro:not(:has(.hero__lead, .hero__eyebrow))) .hero__heading {
			font-size: calc(var(--so-text-display-size) * 1.3);
			line-height: 1;
		}
		/* The action belongs to the picture: close under its caption. */
		:where(.hero--width-full:not(.hero--layout-centered):has(.hero__figure) .hero__intro:not(:has(.hero__lead, .hero__eyebrow))) .hero__copy {
			margin-block-start: calc(var(--so-space-md) - var(--so-space-xl));
		}
	}
	@media (min-width: 768px) {
		.hero__frame {
			aspect-ratio: 2 / 1;
		}
		:where(.hero--width-full) .hero__frame {
			aspect-ratio: 13 / 5;
		}
		.hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title {
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__copy {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero__intro:not(:has(.hero__title))) .hero__copy {
			grid-column: 1 / -1;
		}
		:where(.hero__intro:not(:has(.hero__lead, :global(.hero__action)))) .hero__title {
			grid-column: 1 / -1;
		}
		/* Beside the heading, the statement and its actions share the line the heading ends on. */
		@media (min-width: 1024px) {
			:where(.hero:not(.hero--layout-centered)) .hero__copy {
				flex-direction: row;
				flex-wrap: wrap;
				align-items: end;
				justify-content: space-between;
				gap: var(--so-space-md) var(--so-space-xl);
			}
			/* Keep a readable measure. Actions that need more space follow on their own line. */
			:where(.hero:not(.hero--layout-centered)) .hero__lead {
				flex: 1 1 14em;
				min-width: 0;
				text-box: trim-end cap alphabetic;
			}
			:where(.hero:not(.hero--layout-centered)) .hero__actions {
				flex: 0 1 auto;
				row-gap: var(--so-space-xs);
			}
		}
		/* A line of type alone over a picture from edge to edge: larger, its action at the far end of the same line. */
		:where(.hero--width-full:not(.hero--layout-centered) .hero__intro:not(:has(.hero__lead, .hero__eyebrow))) .hero__heading {
			font-size: calc(var(--so-text-display-size) * 1.3);
			line-height: 1;
		}
		:where(.hero--width-full:not(.hero--layout-centered) .hero__intro:not(:has(.hero__lead))) .hero__copy {
			justify-content: end;
			align-items: end;
		}
		/* The stacked layout keeps everything in one column, the statement under the heading. */
		:where(.hero--layout-centered) .hero__copy {
			max-width: var(--so-container-reading);
		}
	}
	/* SoLink omits an action without a destination. Leave no gap for its empty group. */
	.hero__actions:where(:not(:has(:global(.hero__action)))) {
		display: none;
	}
	.hero__copy:where(:not(:has(.hero__lead, :global(.hero__action)))),
	.hero__intro:where(:not(:has(.hero__title, .hero__lead, :global(.hero__action)))),
	.hero:where(:not(:has(.hero__title, .hero__lead, .hero__figure, :global(.hero__action)))) {
		display: none;
	}
	@media print {
		/* The introduction can be last on paper. Keep it with its picture
		   without pulling the following section onto the sheet. */
		.hero__container {
			break-inside: avoid;
		}
		.hero__intro {
			break-after: auto;
		}
	}
</style>
