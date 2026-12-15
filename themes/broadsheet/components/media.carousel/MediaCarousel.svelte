<script>
	/**
	 * Broadsheet's carousel. One at a time (the default, and any carousel of one slide), every picture is whole, never
	 * cropped: the pictures share one height and each takes its own width, at most 85 parts of the row's hundred, so the
	 * next picture itself shows at the end of the row and says there is more (REVIEW.md D52). Two or three at a time, each
	 * slide has a shared shape and can crop to its focal point or fit the whole picture. Every caption stands under its picture in the label face, and
	 * under the row is a caption row of its own: the count of the slides showing ("Slide 1 of 6") in small caps at the
	 * start and Previous and Next at the end. The kicker, headline and italic standfirst stand over the row on its start
	 * edge.
	 *
	 * Nothing moves until the reader asks: the site's runtime Carousel draws the list that scrolls sideways, its Previous
	 * and Next buttons, the count and the keyboard (the arrow keys, Home and End on the list), and steps at once for a
	 * visitor who asks for reduced motion; the list is named by the heading. Without scripts the slides wrap into rows,
	 * and printed they stack. A slide with no picture keeps its frame: the picture is the slide, not an extra.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = '',
		heading = 'Six rooms behind the winter issue',
		headingLevel = 'h2',
		lead = 'We asked each writer for a picture of the place where their essay was finished. Most of them were not desks.',
		slides = [
			{ id: 'slide-1', image: { assetId: null, alt: '' }, caption: 'The boatyard office at Hale’s Wharf, where Ruth Ainsley finished “What the river keeps”.', link: { type: 'none', target: '' } },
			{ id: 'slide-2', image: { assetId: null, alt: '' }, caption: 'The night bus depot canteen on Orchard Street, Daniel Reyes’s table by the urn.', link: { type: 'none', target: '' } },
			{ id: 'slide-3', image: { assetId: null, alt: '' }, caption: 'The reading room at Eastgate Library, open until ten on Thursdays.', link: { type: 'none', target: '' } },
			{ id: 'slide-4', image: { assetId: null, alt: '' }, caption: 'A kitchen table in Brockweir, with the river through the window.', link: { type: 'none', target: '' } },
			{ id: 'slide-5', image: { assetId: null, alt: '' }, caption: 'The ferry waiting room at Eastside pier, the week before it closed.', link: { type: 'none', target: '' } },
			{ id: 'slide-6', image: { assetId: null, alt: '' }, caption: 'Our own back room on Mercer Street, the night the issue went to press.', link: { type: 'none', target: '' } }
		],
		openImages = true,
		fit = 'crop',
		imageShape = 'landscape',
		variant_tone = 'default',
		variant_layout = 'one-column',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
	// A slide whose link resolves carries a mark by its caption, or in its place: across for a page of this site, up and
	// out for an address elsewhere.
	function linkMark(item) {
		if (!has(item.link)) return '';
		return /^(?:#|\/(?!\/))/.test(String(item.link.href).trim()) ? 'carousel__figure--link' : 'carousel__figure--outbound';
	}
	/**
	 * Where a slide that links goes, in words, shown where the caption would be on a slide that has none, so the link
	 * says where it leads: the address without its scheme, or the page's path on this site.
	 */
	function destination(item) {
		if (has(item.caption)) return '';
		const href = typeof item.link?.href === 'string' ? item.link.href.trim() : '';
		if (!/^(https?:|mailto:|tel:|#|\/)/i.test(href)) return '';
		return href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/i, '').replace(/\/$/, '') || href;
	}
	// One at a time, or a single slide, each picture keeps its own shape at one height; otherwise the slides share the
	// row's columns and their pictures are cropped to one shape.
	const own = $derived(variant_layout === 'one-column' || slides?.length === 1);
	const pair = $derived(!own && (slides?.length === 2 || variant_layout === 'two-columns'));
	// A picture's shape, width over height, from its file; 3:2 for a slide still waiting for its picture.
	function ratio(image) {
		const w = Number(image?.width);
		const h = Number(image?.height);
		return w > 0 && h > 0 ? Math.max(0.0001, +(w / h).toFixed(4)) : 1.5;
	}
	// What each picture is drawn at: the slide's width in the layout, within the content's width.
	const sizes = $derived(
		own
			? '(min-width: 1280px) 1000px, 85vw'
			: pair
				? '(min-width: 1280px) 600px, (min-width: 768px) 46vw, 100vw'
				: '(min-width: 1280px) 390px, (min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw'
	);
</script>

<section
	hidden={!hasHead && !has(slides)}
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, own && 'carousel--own', pair && 'carousel--pair', `carousel--frame-${imageShape}`, fit === 'whole' && 'carousel--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', so_o?.container]}>
		{#if hasHead}
			<div class="carousel__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['carousel__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(slides)}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{@const mode = has(item.link) ? 'link' : openImages ? 'image' : 'none'}
					{@const where = destination(item)}
					<li class="carousel__slide" style={own ? `--carousel-ratio: ${ratio(item.image)}` : undefined}>
						<SoAction {mode} link={item.link} image={item.image} group={[uid, 'slides']}>
							<figure class={['carousel__figure', linkMark(item), so_o?.slide, so_oi?.[item.id]?.slide]}>
								<div class="carousel__frame">
									<SoImage image={mode === 'image' ? thumbnail(item.image) : item.image} {sizes} class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
								</div>
								{#if has(item.caption) || where || has(item.credit)}
									<figcaption class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
										{#if has(item.caption)}
											<span data-so-text={so_text?.('slides.caption', item.id)}>{item.caption}</span>
										{:else if where}
											<bdi>{where}</bdi>
										{/if}
										{#if has(item.credit)}
											{#if has(item.caption) || where}{'\u2002'}{/if}<span data-so-text={so_text?.('slides.credit', item.id)} class={['carousel__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</span>
										{/if}
									</figcaption>
								{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>

<style>
	.carousel {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.carousel:where(.carousel--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.carousel:where(.carousel--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.carousel__inner {
		--carousel-scale: 100;
		container: carousel / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The heading group, on the start edge, the row `space.xl` below, under the item tier (`space.2xl`), so the heading
	   reads as the row's own (REVIEW.md D1). */
	.carousel__head {
		margin-block-end: var(--so-space-xl);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.carousel__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		color: var(--so-color-accent);
	}
	.carousel__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.carousel__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The row: one slide at a time on a phone, whatever the layout, so no sliver of the next one's caption shows; two
	   on a tablet, the layout's three, two or one from desktop. */
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--so-space-lg);
	}
	.carousel__slide {
		width: 100%;
	}
	/* The card is the box its focus ring is drawn in, as tall as what it shows, so the ring follows the picture and its
	   words. */
	:where(.carousel__slide) :global(.so-action) {
		position: relative;
		display: block;
		color: inherit;
	}
	/*
	 * A slide that links draws its focus ring inside its own edge, where the scrolling row shows all of it, in the focus
	 * colour (the section's paper colour on the dark ground), the moment it takes focus: Broadsheet has no motion. The
	 * runtime brings a slide that takes focus fully into view.
	 */
	:where(.carousel__slide) :global(.so-action) {
		transition-property: none;
	}
	/* The ring is two strokes side by side, the focus colour outside and the band's paper inside, drawn over the picture
	   so one of them always stands clear of what is under it. */
	:where(.carousel__slide) :global(.so-action:where(:focus-visible)) {
		outline: none;
	}
	:where(.carousel__slide) :global(.so-action:where(:focus-visible)::before) {
		content: '';
		position: absolute;
		inset: 3px;
		z-index: 1;
		border: 2px solid var(--so-color-background);
		outline: 2px solid var(--so-color-focus);
		pointer-events: none;
	}
	:where(.carousel--tone-muted .carousel__slide) :global(.so-action:where(:focus-visible)::before) {
		border-color: var(--so-color-surface-alt);
	}
	:where(.carousel--tone-inverse .carousel__slide) :global(.so-action:where(:focus-visible)::before) {
		border-color: var(--so-color-inverse);
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		:where(.carousel__slide) :global(.so-action:where(:focus-visible)::before) {
			border-color: Canvas;
			outline-color: Highlight;
		}
	}
	.carousel__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	.carousel__frame {
		min-width: 0;
		overflow: clip;
	}
	:where(.carousel--frame-wide:not(.carousel--own)) .carousel__frame {
		--carousel-ratio: 16 / 9;
	}
	:where(.carousel--frame-square:not(.carousel--own)) .carousel__frame {
		--carousel-ratio: 1;
	}
	:where(.carousel--frame-portrait:not(.carousel--own)) .carousel__frame {
		--carousel-ratio: 4 / 5;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: var(--carousel-ratio, 3 / 2);
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.carousel__figure) :global(.carousel__image:where(:not(.so-img--placeholder))) {
		display: block;
	}
	/*
	 * One at a time: one height for every picture, a share of the row's width (57 parts of a hundred on a phone, 56 on a
	 * tablet, 47 from desktop: 560 px at 1280), each picture as wide as its shape makes it at that height, but no wider
	 * than 85 parts of the row, so the next one always shows at the end (REVIEW.md D52). A wider picture is drawn
	 * smaller, whole.
	 */
	:where(.carousel--whole .carousel__frame) :global(.carousel__image),
	:where(.carousel--own .carousel__frame) :global(.carousel__image) {
		object-fit: contain;
	}
	/* Leave a legible measure under very tall pictures, and a touch target on panoramic ones.
	   Fit the file in that space without changing its proportions. */
	:where(.carousel--own .carousel__frame) :global(.carousel__image) {
		height: min(var(--carousel-height), calc(85cqi / var(--carousel-ratio, 1.5)));
		min-height: min(6rem, 30cqi);
	}
	.carousel__slide:where(.carousel--own *) {
		width: auto;
	}
	.carousel__figure:where(.carousel--own *) {
		--carousel-height: calc(57cqi * var(--carousel-scale) / 100);
		min-width: min(70cqi, 9rem);
		width: min(85cqi, calc(var(--carousel-height) * var(--carousel-ratio, 1.5)));
	}
	/* A caption takes its picture's width, at the small size (REVIEW.md D4). */
	.carousel__credit {
		font-style: italic;
	}
	.carousel__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* A slide that links says so: a mark after its caption (or after where it leads, on a slide with no caption), at the
	   size of the small caps and out of the link's name; with neither, the mark stands alone in the caption's place. */
	.carousel__caption:where(.carousel__figure--link *)::after {
		content: '\00a0\2192' / '';
		font-size: var(--so-text-eyebrow-size);
	}
	.carousel__caption:where(.carousel__figure--outbound *)::after {
		content: '\00a0\2197' / '';
		font-size: var(--so-text-eyebrow-size);
	}
	.carousel__caption:where(.carousel__figure--link:dir(rtl) *)::after {
		content: '\00a0\2190' / '';
	}
	.carousel__caption:where(.carousel__figure--outbound:dir(rtl) *)::after {
		content: '\00a0\2196' / '';
	}
	/* A slide that links: its caption turns to the red while the pointer is on it. */
	@media (hover: hover) {
		.carousel__caption:where(:global(a:hover) *) {
			color: var(--so-color-brand);
		}
		.carousel__caption:where(:global(.carousel--tone-inverse a:hover) *) {
			color: var(--so-color-accent);
		}
	}

	/* The caption row under the slides: the count in small caps at the start, Previous and Next at the end, set off
	   from the row by space. */
	:where(.carousel__inner) :global(.so-carousel__controls) {
		flex-wrap: wrap;
		margin-block-start: var(--so-space-sm);
	}
	:where(.carousel__inner) :global(.so-carousel__status) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse .carousel__inner) :global(.so-carousel__status) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	@container carousel (min-width: 41rem) {
		.carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
		.carousel__slide:where(.carousel--own *) {
			width: auto;
		}
		.carousel__figure:where(.carousel--own *) {
			--carousel-height: calc(56cqi * var(--carousel-scale) / 100);
		}
	}
	@container carousel (min-width: 58rem) {
		:where(.carousel__inner) :global(.carousel__track) {
			gap: var(--so-space-xl);
		}
		.carousel__slide {
			width: calc((100% - 2 * var(--so-space-xl)) / 3);
		}
		.carousel__slide:where(.carousel--pair *) {
			width: calc((100% - var(--so-space-xl)) / 2);
		}
		.carousel__slide:where(.carousel--own *) {
			width: auto;
		}
		.carousel__figure:where(.carousel--own *) {
			--carousel-height: calc(47cqi * var(--carousel-scale) / 100);
		}
	}
	@container carousel (width < 16rem) {
		:where(.carousel__inner) :global(.so-carousel__status) {
			flex-basis: 100%;
		}
	}
	@media print {
		.carousel__slide {
			break-inside: avoid;
		}
	}
</style>
