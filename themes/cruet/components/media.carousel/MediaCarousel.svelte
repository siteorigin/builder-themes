<script>
	/**
	 * Carousel, a strip of mounted prints: an introduction, then slides side by side, each a 3:2 picture
	 * on a paper mat with its caption beneath, the next one peeking in at the edge so the strip reads as scrollable.
	 * Nothing moves by itself: the runtime Carousel draws the sideways list, its visible Previous and Next buttons (also
	 * on the keyboard) and the count of the slides showing; the list is named by the heading. Each slide's width, and
	 * so how many show at once, is set here by the layout option.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A week in the kitchen',
		heading = 'What came out of the oven',
		headingLevel = 'h2',
		lead = 'Slide along for the loaves, the room and the long table. Swipe, or use the arrows.',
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
			<div class={['carousel__stage', so_o?.track]}>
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
			</div>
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.carousel__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.carousel__heading {
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.carousel__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		text-wrap: balance;
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/*
	 * The strip. One slide at a time on a phone, a little narrower than the strip so the next print peeks in; the
	 * layout option sets how many show side by side from a tablet up (three, two or one).
	 */
	.carousel__stage {
		--carousel-gap-scale: 100;
		--carousel-gap: calc(var(--so-space-lg) * var(--carousel-gap-scale) / 100);
		--carousel-slide: 86%;
		min-inline-size: 0;
	}
	@media (min-width: 640px) {
		.carousel__stage {
			--carousel-slide: calc((100% - var(--carousel-gap)) / 2.25);
		}
	}
	@media (min-width: 960px) {
		:where(.carousel--layout-default) .carousel__stage {
			--carousel-slide: calc((100% - 2 * var(--carousel-gap)) / 3.2);
		}
	}
	@media (min-width: 640px) {
		:where(.carousel--layout-two-columns) .carousel__stage {
			--carousel-slide: calc((100% - var(--carousel-gap)) / 2.15);
		}
		:where(.carousel--layout-one-column) .carousel__stage {
			--carousel-slide: min(100%, 44rem);
		}
	}
	:where(.carousel__stage) :global(.carousel__track) {
		gap: var(--carousel-gap);
		padding-block: 2px;
		scrollbar-width: none;
	}
	.carousel__slide {
		flex: 0 0 var(--carousel-slide);
		display: grid;
		min-inline-size: 0;
	}
	/* The mat: a paper margin with a hairline edge, deeper beneath the picture, where the caption sits. */
	:where(.carousel__slide) :global(.carousel__card) {
		display: grid;
		align-content: start;
		padding: var(--so-space-mat, var(--so-space-xs));
		/* The paper is drawn only where there is a mat: at 0 it has no width, and the caption stands on the ground. */
		background: linear-gradient(var(--mat-paper, var(--so-color-surface)) 0 0) 0 0 / calc(var(--so-space-mat, 1px) * 9999) 100% no-repeat;
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.carousel--tone-inverse .carousel__slide) :global(.carousel__card) {
		--mat-paper: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.carousel__figure {
		display: grid;
		gap: var(--so-space-xs);
	}
	:where(.carousel__figure) :global(.carousel__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.carousel__figure) :global(.so-img--placeholder) {
		min-block-size: 0;
		aspect-ratio: 3 / 2;
		border-radius: 0;
	}
	.carousel__caption {
		color: var(--so-color-muted);
		/* A short note under a picture is the one place Cruet sets a line in italic, as a menu does for an origin. */
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-wrap: pretty;
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* Previous and Next: modest rectangles like every Cruet button, never discs. */
	:where(.carousel__stage) :global(.so-carousel__step) {
		border-radius: var(--so-radius-button, var(--so-radius-sm));
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.carousel__slide) :global(.carousel__card) {
			transition: border-color 160ms ease;
		}
	}
	@media (hover: hover) {
		:where(.carousel__slide) :global(.carousel__card:where(a:hover)) {
			border-color: color-mix(in srgb, currentColor 55%, transparent);
		}
	}
</style>
