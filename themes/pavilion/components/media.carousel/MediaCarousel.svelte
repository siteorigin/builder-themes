<script>
	/**
	 * A carousel for pictures: an intro, then a row of slides that scrolls sideways and stops at each slide, each a 3:2
	 * picture on 10px corners with an optional caption and link. Nothing moves by itself: the visitor scrolls, or uses
	 * the runtime's Previous and Next buttons, drawn here as 44px squares beside the count of what is showing. A phone
	 * shows one slide with the next one peeking in; the options show three, two or one slide at a time from desktop.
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
</script>

<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['carousel__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="carousel__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(slides)}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					<li class="carousel__slide">
						<SoLink link={item.link} card="div" class={['carousel__card', so_o?.slide]}>
							<figure class={['carousel__figure', so_o?.slideFigure]}>
								<SoImage image={item.image} fallbackAlt="Slide" sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
							</figure>
						</SoLink>
					</li>
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.carousel {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.carousel:where(.carousel--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.carousel:where(.carousel--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.carousel__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.carousel__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.carousel__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* The row: the runtime makes it a scrolling flex box; the slide widths and the space between are set here. */
	.carousel__inner {
		--carousel-gap-scale: 100;
		--carousel-gap: calc(var(--so-space-md) * var(--carousel-gap-scale) / 100);
		--carousel-slide: 82%;
	}
	:where(.carousel--layout-one-column) .carousel__inner {
		--carousel-slide: 100%;
	}
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--carousel-gap);
		padding-block-end: var(--so-space-2xs);
	}
	.carousel__slide {
		flex: 0 0 var(--carousel-slide);
		min-width: 0;
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: block;
		height: 100%;
		color: inherit;
		text-decoration: none;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.carousel__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	/*
	 * The runtime's buttons and count: 44px squares edged in the text's own colour, so they read on any tone; strong
	 * enough to be a control's edge (3:1 on the light and soft grounds in every variation), full strength under the pointer.
	 */
	:where(.carousel__inner) :global(.so-carousel__step) {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
		background: transparent;
		color: inherit;
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.carousel__inner) :global(.so-carousel__step):where(:not([aria-disabled='true']):hover) {
			border-color: currentColor;
		}
	}
	:where(.carousel__inner) :global(.so-carousel__status) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) :global(.so-carousel__status) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	@media (min-width: 768px) {
		.carousel__inner {
			--carousel-slide: calc((100% - var(--carousel-gap)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__inner {
			--carousel-slide: min(100%, 48rem);
		}
	}
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) .carousel__inner {
			--carousel-slide: calc((100% - 2 * var(--carousel-gap)) / 3);
		}
		.carousel__inner {
			--carousel-gap: calc(var(--so-space-lg) * var(--carousel-gap-scale) / 100);
		}
	}
</style>
