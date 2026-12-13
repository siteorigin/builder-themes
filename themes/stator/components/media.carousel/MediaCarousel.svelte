<script>
	/**
	 * Carousel: an eyebrow, a heading and supporting copy, then a strip of slides, each a picture in an interface frame
	 * with an optional caption and link. Three, two or one slides at a time on a wide screen; the next one peeks in on a
	 * phone.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is the theme's to set: until it does, a slide is as wide as its picture.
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
		pictureShape = 'landscape',
		pictureFit = 'cover',
		showCaptions = true,
		numberCaptions = false,
		so_editing = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const count = $derived(so_editing ? slides.length : slides.filter((item) => has(item.image)).length);
	const labeled = (item) => (showCaptions && has(item.caption)) ||
		(!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));
</script>

{#if count || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`,
		`carousel--shape-${pictureShape}`, pictureFit === 'contain' && 'carousel--fit',
		showCaptions && numberCaptions && 'carousel--numbered',
		count === 1 && 'carousel--single', count === 2 && 'carousel--pair', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['carousel__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['carousel__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if so_editing || has(item.image)}
						<li class="carousel__slide">
							<SoLink link={so_editing || labeled(item) ? item.link : undefined} card="div" class={['carousel__card', so_o?.slide, so_oi?.[item.id]?.slide]}>
								<figure class={['carousel__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<div class="carousel__picture">
										<SoImage image={item.image} sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
									</div>
									{#if showCaptions && has(item.caption)}
										<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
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
	:where(.carousel--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.carousel {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.carousel__inner {
		--slide-height: 36;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.carousel__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.carousel__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		color: var(--so-color-accent);
	}
	.carousel__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.carousel__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.carousel) {
		--carousel-muted: var(--so-color-muted);
		--carousel-rule: color-mix(in srgb, currentColor 14%, transparent);
		--carousel-surface: var(--so-color-surface);
	}
	:where(.carousel--tone-inverse) {
		--carousel-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/* Each picture sits in an interface frame: a hairline, the large radius, a white surface and a mono caption bar. */
	.carousel__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		height: 100%;
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--carousel-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--carousel-surface);
		color: var(--so-color-text);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.carousel__picture {
		overflow: clip;
		background-color: var(--so-color-surface-alt);
	}
	:where(.carousel--shape-wide) { --slide-ratio: 16 / 9; }
	:where(.carousel--shape-square) { --slide-ratio: 1; }
	:where(.carousel--shape-screen) { --slide-ratio: 9 / 16; }
	:where(.carousel__figure) :global(.carousel__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: var(--slide-ratio, 3 / 2);
		max-height: calc(var(--slide-height) * 1rem);
		object-fit: cover;
		object-position: top left;
	}
	:where(.carousel--fit .carousel__figure, .carousel--shape-screen .carousel__figure) :global(.carousel__image) {
		object-fit: contain;
		object-position: center;
	}
	:where(.carousel--shape-screen .carousel__figure) :global(.carousel__image) {
		max-width: 21rem;
		margin-inline: auto;
	}
	.carousel__caption {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid var(--carousel-rule);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.carousel__caption:where(.carousel--numbered *)::before {
		content: counter(slide, decimal-leading-zero) / '';
		margin-inline-end: var(--so-space-sm);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	/*
	 * The strip: slides one to a row, each the width of its share of the list, with the next one peeking in at the
	 * edge on a phone so it reads as something to scroll. The controls under it are the runtime's.
	 */
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--so-space-md);
		counter-reset: slide;
		margin: 0;
		padding-block: 0 var(--so-space-md);
		list-style: none;
		scrollbar-width: thin;
	}
	.carousel__slide {
		flex: 0 0 85%;
		counter-increment: slide;
		min-width: 0;
	}
	:where(.carousel__inner) :global(.carousel__card) {
		display: block;
		height: 100%;
	}
	/* On a light picture and a dark section alike, the second stroke keeps the
	   keyboard outline distinct from the screenshot underneath it. */
	:where(.carousel__inner) :global(.carousel__card:where(a:focus-visible)) {
		position: relative;
		outline: 2px solid var(--so-color-focus);
		outline-offset: -4px;
		border-radius: var(--so-radius-lg);
	}
	:where(.carousel__inner) :global(.carousel__card:where(a:focus-visible))::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 2px var(--so-color-surface);
		pointer-events: none;
	}
	:where(.carousel__inner) :global(.so-carousel__controls) {
		gap: var(--so-space-xs);
	}
	:where(.carousel__inner) :global(.so-carousel__status) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--carousel-muted);
	}
	@media (hover: hover) {
		:where(.carousel__slide:has(:global(a.carousel__card:hover))) .carousel__figure {
			border-color: var(--so-color-brand);
		}
	}
	@media (min-width: 640px) {
		.carousel__slide {
			flex-basis: calc((100% - var(--so-space-md)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			flex-basis: 100%;
		}
	}
	@media (min-width: 1024px) {
		.carousel__slide {
			flex-basis: calc((100% - 2 * var(--so-space-md)) / 3);
		}
		:where(.carousel--layout-two-columns, .carousel--pair) .carousel__slide {
			flex-basis: calc((100% - var(--so-space-md)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			flex-basis: 100%;
		}
	}
	:where(.carousel--single) .carousel__slide { flex-basis: 100%; }
	@media print, screen and (scripting: none) {
		.carousel__slide { flex-basis: 100%; }
	}
</style>
