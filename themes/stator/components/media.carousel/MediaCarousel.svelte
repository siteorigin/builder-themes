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
							<figure class="carousel__figure">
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
		display: grid;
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
		grid-template-rows: auto 1fr;
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--carousel-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--carousel-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.carousel--tone-inverse) .carousel__figure {
		box-shadow: none;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		background-color: var(--so-color-surface-alt);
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
	/*
	 * The strip: slides one to a row, each the width of its share of the list, with the next one peeking in at the
	 * edge on a phone so it reads as something to scroll. The controls under it are the runtime's.
	 */
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--so-space-md);
		margin: 0;
		padding-block: 0 var(--so-space-md);
		list-style: none;
		scrollbar-width: thin;
	}
	.carousel__slide {
		flex: 0 0 85%;
		min-width: 0;
	}
	:where(.carousel__inner) :global(.carousel__card) {
		display: block;
		height: 100%;
	}
	/* The strip clips at its edges, so a slide carries a hairline and no shadow. */
	.carousel__figure {
		height: 100%;
		box-shadow: none;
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
		:where(.carousel__slide:has(a.carousel__card:hover)) .carousel__figure {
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
		:where(.carousel--layout-two-columns) .carousel__slide {
			flex-basis: calc((100% - var(--so-space-md)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			flex-basis: 100%;
		}
	}
</style>
