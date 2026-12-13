<script>
	/**
	 * Carousel, Octavo: a strip of one-ratio pictures with their captions beneath.
	 * The one strong move: the strip is a row of editorial figures, each a 3:2 picture over a small sans caption, with
	 * the next one always showing its edge so the strip reads as scrollable, and a quiet count and buttons beneath.
	 * Its options (tone, and three, two or one slides at a time) are modifier classes.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is set here from the layout.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Photo essay',
		heading = 'Mill Road, one winter',
		headingLevel = 'h2',
		lead = 'Six photographs from the stop, taken on Friday mornings between December and February.',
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
							<figure class={['carousel__figure', so_o?.slideContent]}>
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
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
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
		--carousel-gap: 1;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: a kicker, a plain sans heading and a serif deck, from the start edge. */
	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-inline-size: 40em;
	}
	.carousel__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.carousel__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.carousel__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}

	/*
	 * The slides: a phone shows one with the next one's edge, a tablet two, a desktop three, in the default layout.
	 * "Two at a time" starts at the tablet, and "One at a time" is a wide slide whose neighbour still shows its edge.
	 */
	:where(.carousel__inner) :global(.carousel__track) {
		--carousel-visible: 1.15;
		gap: calc(var(--so-space-lg) * var(--carousel-gap));
	}
	:where(.carousel--layout-one-column) :global(.carousel__track) {
		--carousel-visible: 1.08;
	}
	@media (min-width: 640px) {
		:where(.carousel--layout-default, .carousel--layout-two-columns) :global(.carousel__track) {
			--carousel-visible: 2;
		}
	}
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) :global(.carousel__track) {
			--carousel-visible: 3;
		}
	}
	.carousel__slide {
		flex: 0 0 calc((100% - (var(--carousel-visible) - 1) * var(--so-space-lg) * var(--carousel-gap)) / var(--carousel-visible));
		min-inline-size: 0;
	}
	@media (min-width: 640px) {
		:where(.carousel--layout-one-column) .carousel__slide {
			flex-basis: min(100%, 46rem);
		}
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: block;
		block-size: 100%;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.carousel__figure) :global(.carousel__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.carousel__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: inherit;
	}
	/* The count of the slides showing, in the metadata style. */
	:where(.carousel__inner) :global(.so-carousel__status) {
		font-family: var(--so-text-small-family);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) :global(.so-carousel__status) {
		color: inherit;
	}
</style>
