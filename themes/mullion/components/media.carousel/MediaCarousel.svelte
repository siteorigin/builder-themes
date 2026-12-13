<script>
	/**
	 * Carousel: a strip of pictures of one ratio that scrolls sideways and stops at each one, every picture followed
	 * by its caption. The site's runtime Carousel draws the scrolling list, the count of the pictures showing (said
	 * in the language of the page) and the Previous and Next buttons, and handles touch, the arrow keys, Home and End.
	 * How many pictures show at once (three, two or one) is the layout; the next one always peeks in at the edge so
	 * the strip reads as a strip. A picture with a link follows it; without scripts the strip wraps into rows.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		variant_tone = 'default',
		variant_layout = 'two-columns',
		variant_fit = 'cover',
		so_editing,
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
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

	// Keep the owner's links intact without pictures. A strip with no files reads as an index of captions.
	const pictures = $derived(Array.isArray(slides) && slides.some((item) => has(item?.image)));
	const show = (item) => so_editing === true || has(item?.image) || (has(item?.caption) && (!pictures || has(item.link)));
	const shown = $derived((Array.isArray(slides) ? slides : []).filter(show));
	const opening = $derived(so_eager && shown.find((item) => has(item.image)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
	const sizes = $derived(
		variant_layout === 'one-column' || shown.length === 1
			? '(min-width: 1024px) 1100px, 90vw'
			: variant_layout === 'two-columns'
				? '(min-width: 1024px) 620px, (min-width: 768px) 46vw, 84vw'
				: '(min-width: 1024px) 420px, (min-width: 768px) 46vw, 84vw'
	);
</script>

{#if has(shown) || so_editing === true}
<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--fit-${variant_fit}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['carousel__intro', split && 'carousel__intro--split', has(eyebrow) && 'carousel__intro--eyebrow', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['carousel__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(shown)}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides ?? [] as item (item.id)}
					{#if show(item)}
						<li class="carousel__slide">
							<SoLink link={item.link} card="div" class={['carousel__card', so_o?.slide]}>
								<figure class={['carousel__figure', so_o?.slideFigure, so_oi?.[item.id]?.slideFigure]}>
									{#if has(item.image) || so_editing === true}
										<div class={['carousel__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
											<SoImage image={item.image} eager={item === opening} sizes={variant_fit === 'contain' ? sizes : cropped(item.image, 3 / 2, sizes)} class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
										</div>
									{/if}
									{#if has(item.caption)}
										<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
									{:else if has(item.link) && (item.image?.decorative || !has(item.image?.alt))}
										<figcaption class="so-visually-hidden">{item.link.href}</figcaption>
									{/if}
								</figure>
							</SoLink>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.carousel--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-inverse) {
		--carousel-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.carousel {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.carousel__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.carousel--tone-inverse) .carousel__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.carousel__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--carousel-quiet, var(--so-color-muted));
	}
	.carousel__heading {
		text-wrap: balance;
		max-width: 22ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.carousel__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--carousel-quiet, var(--so-color-muted));
	}

	/* The strip: one picture and the edge of the next on a phone, then the layout's number across. The runtime lays
	   the list out and snaps it; here are only the gaps and the width of a slide. */
	:where(.carousel__inner) :global(.carousel__track) {
		column-gap: var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
		scrollbar-width: thin;
	}
	.carousel__slide {
		--carousel-ratio: 3 / 2;
		flex: none;
		width: 84%;
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: block;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.carousel__frame {
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.carousel--fit-contain) .carousel__frame {
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* One ratio for the whole strip, whatever the picture, so nothing shifts as files load. */
	:where(.carousel__figure) :global(.carousel__image) {
		aspect-ratio: var(--carousel-ratio);
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: inherit;
	}
	:where(.carousel--fit-contain .carousel__figure) :global(.carousel__image) {
		object-fit: contain;
		object-position: center;
	}
	.carousel__caption {
		max-width: 60ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--carousel-quiet, var(--so-color-muted));
	}

	.carousel__caption:where(:only-child) {
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it
	   keeps to the last word's line, and draws in the room the caption keeps at its end. */
	:where(:global(a.carousel__card)) .carousel__caption:where(:not(.so-visually-hidden)) {
		padding-inline-end: 1.25em;
	}
	:where(:global(a.carousel__card)) .carousel__caption:where(:not(.so-visually-hidden))::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
	}
	:where(:global(a.carousel__card)) .carousel__caption:where(:not(.so-visually-hidden):dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.carousel__slide) :global(a.carousel__card) {
		min-height: 44px;
	}
	@media (hover: hover) {
		:where(:global(a.carousel__card:hover)) .carousel__caption {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The count and the two buttons sit under the strip, count at the start, in the strip's own text colour. */
	:where(.carousel__inner) :global(.so-carousel__controls) {
		margin-block-start: var(--so-space-xs);
	}

	/* A slide that links lowers the picture's tone under a pointer; nothing moves. */
	@media (hover: hover) {
		:where(.carousel__slide :global(a):hover) :global(.carousel__image) {
			filter: brightness(0.92);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.carousel__figure) :global(.carousel__image) {
			transition: filter 200ms ease;
		}
	}

	@media (min-width: 768px) {
		.carousel__slide {
			width: calc((100% - var(--so-grid-gutter)) / 2 - var(--so-space-lg));
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			--carousel-ratio: 2 / 1;
			width: 100%;
		}
	}
	@media (min-width: 1024px) {
		.carousel__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.carousel__eyebrow,
		.carousel__heading {
			grid-column: 1 / span 5;
		}
		.carousel__lead {
			grid-column: 1 / span 6;
		}
		:where(.carousel__intro--split) .carousel__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.carousel__intro--eyebrow) .carousel__lead {
			grid-row: 1 / span 2;
		}
		/* The default layout: three across, the fourth peeking in. */
		.carousel__slide {
			width: calc((100% - 2 * var(--so-grid-gutter)) / 3 - var(--so-space-lg));
		}
		:where(.carousel--layout-two-columns) .carousel__slide {
			width: calc((100% - var(--so-grid-gutter)) / 2 - var(--so-space-lg));
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
	}
	/* The last picture left in a strip needs neither a peek at the next nor an empty column. */
	.carousel__slide:where(:only-child:has(.carousel__frame)) {
		width: min(100%, 108svh);
		margin-inline: auto;
	}
</style>
