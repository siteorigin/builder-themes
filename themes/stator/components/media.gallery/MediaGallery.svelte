<script>
	/**
	 * Gallery: an eyebrow, a heading and supporting copy, then a grid of pictures, each in an interface frame with a mono
	 * caption bar when it has a caption. Its shape is landscape (each picture cropped to 3:2) or phone screens (each shown
	 * whole at a phone's proportions and a readable size, three to a row on a wide screen, on the page's start edge from
	 * tablet up and centred on a phone). A published gallery leaves out a picture that is not set; in the editor's Edit
	 * it stays, an empty frame to fill.
	 *
	 * Its arrangement is rows that wrap, one row that scrolls sideways, or a trail: every picture in view, each caption a
	 * numbered stop on one line, for pictures that follow one another. On a phone the trail is one row, travelled
	 * sideways along its line, so each screen stays large enough to read.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_shape = 'landscape',
		variant_arrangement = 'wall',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const settle = $derived(imageEntrance === 'settle');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const anyShown = $derived(!!so_editing || (images ?? []).some((item) => has(item.image)));
</script>

<!-- With no picture to show the section leaves the page, rather than stand as a heading over nothing; only a gallery
     whose heading is the page's title stays, as that title. -->
{#if (hasIntro && (so_editing || headingLevel === 'h1')) || (has(images) && anyShown)}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--shape-${variant_shape}`, `gallery--arrangement-${variant_arrangement}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images) && anyShown}
			<ul class={['gallery__grid', so_o?.grid, variant_arrangement === 'strip' && 'gallery__strip', variant_arrangement === 'strip' && so_o?.strip]} class:gallery__wall={variant_arrangement === 'wall'}>
				{#each images as item (item.id)}
					{#if so_editing || has(item.image)}
					<li class="gallery__item">
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
								<div class="gallery__picture">
									<SoImage
										image={item.action === 'image' ? thumbnail(item.image) : item.image}
										sizes="auto, 100vw"
										class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
										data-appear={settle ? 'settle' : undefined}
										data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
									/>
								</div>
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', item.action === 'image' && 'gallery__caption--action', so_o?.caption]}><span class="gallery__caption-text">{item.caption}</span></figcaption>{/if}
							</figure>
						</SoAction>
					</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.gallery__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.gallery__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.gallery__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.gallery) {
		--gallery-muted: var(--so-color-muted);
		--gallery-rule: color-mix(in srgb, currentColor 14%, transparent);
		--gallery-surface: var(--so-color-surface);
	}
	:where(.gallery--tone-inverse) {
		--gallery-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/* Each picture sits in an interface frame: a hairline, the large radius, a white surface and a mono caption bar. */
	.gallery__figure {
		display: grid;
		grid-template-rows: auto 1fr;
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--gallery-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--gallery-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.gallery--tone-inverse) .gallery__figure {
		box-shadow: none;
	}
	.gallery__picture { width: 100%; }
	:where(.gallery__figure) :global(.gallery__image) {
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		background-color: var(--so-color-surface-alt);
	}
	.gallery__caption {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid var(--gallery-rule);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	/* A picture that opens full size carries the zoom badge at the caption's end: the caption keeps clear of it. */
	.gallery__caption-text { display: block; }
	:where(.gallery__caption--action) .gallery__caption-text {
		padding-inline-end: 2.25rem;
	}
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gallery__item {
		min-width: 0;
	}
	:where(.gallery__item) :global(.so-action) {
		height: 100%;
	}
	.gallery__figure {
		height: 100%;
	}
	@media (hover: hover) {
		:where(.gallery__item:has(a.so-action:hover)) .gallery__figure {
			border-color: var(--so-color-brand);
		}
	}
	@media (min-width: 640px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.gallery__wall {
			gap: var(--so-grid-gutter);
		}
	}

	/* Phone screens: each shown whole at its own proportions (9:16 until it has them), never cropped to a landscape box, at a size whose
	   interface text reads (16rem at most): one to a row on a phone, two from tablet up, three on a wide screen; the
	   rows centre, so an odd count leaves no hole at the end.  */
	:where(.gallery--shape-screen .gallery__figure) :global(.gallery__image) {
		aspect-ratio: auto 9 / 16;
		object-position: top center;
	}
	/* A screen stands on a soft stage of its own, so a wall of them fills the row and each keeps its size. */
	:where(.gallery--shape-screen) .gallery__figure {
		padding-block-start: var(--so-space-xl);
		border-color: transparent;
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
		box-shadow: none;
	}
	:where(.gallery--shape-screen .gallery__figure) :global(.gallery__image) {
		width: min(16rem, calc(100% - 2 * var(--so-space-lg)));
		margin-inline: auto;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	.gallery__caption:where(.gallery--shape-screen *) {
		justify-self: stretch;
		border-block-start: 0;
		padding-block: var(--so-space-lg);
		color: var(--so-color-text);
	}
	.gallery__grid:where(.gallery--shape-screen *) {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: center;
	}
	.gallery__item:where(.gallery--shape-screen *) {
		flex: 1 1 100%;
	}
	@media (min-width: 640px) {
		/* Screens line up with the page's start edge, as the intro and any store buttons above them do. */
		.gallery__grid:where(.gallery--shape-screen *) {
			justify-content: start;
		}
		.gallery__item:where(.gallery--shape-screen *) {
			flex: 0 1 calc((100% - var(--so-space-lg)) / 2);
		}
	}
	@media (min-width: 1024px) {
		.gallery__wall:where(.gallery--shape-screen *) {
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-2xl);
		}
		.gallery__item:where(.gallery--shape-screen *) {
			flex-basis: calc((100% - 2 * var(--so-grid-gutter)) / 3);
		}
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.gallery--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 50% 70%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.gallery__eyebrow:where(.gallery--tone-stage *), .gallery__lead:where(.gallery--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.gallery__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.gallery__heading:where(h1):where(.gallery--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.gallery__figure:where(.gallery--tone-stage *) {
		box-shadow: none;
	}
	.gallery__figure:where(.gallery--tone-stage.gallery--shape-screen *) {
		padding-block-start: 0;
		background-color: transparent;
		color: inherit;
	}
	.gallery__caption:where(.gallery--tone-stage.gallery--shape-screen *) {
		color: inherit;
	}

	/* Strip: one row from the page's start edge out past its end, so the last picture in view is cut by the screen's
	   edge and says there is more; it scrolls sideways and stops on a picture. */
	.gallery:where(.gallery--arrangement-strip) {
		overflow: clip;
	}
	.gallery__strip {
		--gallery-bleed: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		justify-content: start;
		gap: var(--so-space-lg);
		margin-inline: calc(var(--gallery-bleed) * -1);
		padding-inline: var(--gallery-bleed);
		/* Room for a focus ring and the pictures' shadow inside the scrolling box. */
		padding-block: var(--so-space-xs) var(--so-space-md);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--gallery-bleed);
		scrollbar-width: thin;
		scrollbar-color: color-mix(in srgb, currentColor 45%, transparent) transparent;
	}
	.gallery__item:where(.gallery--arrangement-strip *) {
		flex: 0 0 min(78vw, 30rem);
		scroll-snap-align: start;
	}
	.gallery__item:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		flex-basis: clamp(13.5rem, 32vw, 21.5rem);
	}
	:where(.gallery--arrangement-strip.gallery--shape-screen .gallery__figure) :global(.gallery__image) {
		width: 100%;
	}
	.gallery__figure:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		padding-block-start: 0;
		background-color: transparent;
	}
	.gallery__caption:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		padding: var(--so-space-sm) var(--so-space-2xs) 0;
	}
	:where(.gallery--arrangement-strip.gallery--shape-screen .gallery__caption--action) .gallery__caption-text {
		padding-inline-end: 0;
	}

	/* Trail: every picture in view at once, each a numbered stop on one line that runs under the row, out past the
	   page's end and into the next. The last stop ends it. */
	.gallery:where(.gallery--arrangement-trail) {
		overflow: clip;
	}
	.gallery__grid:where(.gallery--arrangement-trail *) {
		counter-reset: stop;
		display: grid;
		align-items: stretch;
	}
	@media (max-width: 767.98px) {
		/* One row along the line, the next stop always showing at the screen's edge. */
		.gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: min(74vw, 20rem);
			justify-content: start;
			column-gap: var(--so-space-lg);
			max-width: none;
			margin-inline: calc(var(--so-container-gutter) * -1);
			padding-inline: var(--so-container-gutter);
			/* Room for a focus ring inside the scrolling box. */
			padding-block: var(--so-space-xs);
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--so-container-gutter);
			scrollbar-width: thin;
			scrollbar-color: color-mix(in srgb, currentColor 45%, transparent) transparent;
		}
		.gallery__item:where(.gallery--arrangement-trail *) {
			scroll-snap-align: start;
		}
	}
	.gallery__item:where(.gallery--arrangement-trail *) {
		counter-increment: stop;
	}
	.gallery__figure:where(.gallery--arrangement-trail *) {
		padding-block-start: 0;
		overflow: visible;
		border: 0;
		background: none;
		box-shadow: none;
		color: inherit;
	}
	:where(.gallery--arrangement-trail .gallery__figure) :global(.gallery__image) {
		width: 100%;
	}
	.gallery__caption:where(.gallery--arrangement-trail *) {
		--stop: 2.5rem;
		position: relative;
		padding: 0;
		border: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	/* The words keep the stop's room themselves, so no padding on the caption brings them under it. */
	.gallery__caption-text:where(.gallery--arrangement-trail *) {
		padding-block-start: calc(var(--stop) + var(--so-space-lg));
	}
	.gallery__caption:where(.gallery--arrangement-trail *)::before {
		content: counter(stop) / '';
		position: absolute;
		z-index: 1;
		inset-block-start: var(--so-space-md);
		inset-inline-start: 0;
		display: grid;
		place-items: center;
		width: var(--stop);
		height: var(--stop);
		border-radius: 50%;
		background-color: var(--so-color-accent);
		color: var(--so-color-inverse);
		font-size: var(--so-text-body-size);
		line-height: 1;
	}
	.gallery__caption:where(.gallery--arrangement-trail *)::after {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-md) + var(--stop) / 2 - 2px);
		inset-inline-start: 0;
		width: calc(100% + var(--so-space-lg));
		border-block-start: 4px solid var(--so-color-accent);
	}
	.gallery__caption:where(.gallery--arrangement-trail .gallery__item:last-child *)::after {
		content: none;
	}
	@media (min-width: 768px) {
		.gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-2xl);
		}
		/* A row's last stop sends the line out past the page. */
		.gallery__caption:where(.gallery--arrangement-trail .gallery__item:nth-child(4n):not(:last-child) *)::after {
			width: calc(100% + 50vw);
		}
	}
</style>
