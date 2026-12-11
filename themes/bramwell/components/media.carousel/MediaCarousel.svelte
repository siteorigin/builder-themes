<script>
	/**
	 * The strong move: a row of plates under one strong rule. Each slide is a hairline-framed plate, the picture at 3:2
	 * with its caption in a ruled strip beneath it (and a small arrow when the slide links), so the row reads as a set
	 * of exhibits rather than a strip of photographs. The next slide peeks in on a phone.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is the theme's to set: until it does, a slide is as wide as its picture.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Projects in pictures',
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
						<SoLink link={item.link} card="div" class={['carousel__card', has(item.caption) && 'carousel__card--captioned', so_o?.slide]}>
							<figure class="carousel__figure">
								<SoImage image={item.image} fallbackAlt="Slide" sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
								{#if has(item.caption)}
									<figcaption class="carousel__strip">
										<span data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption]}>{item.caption}</span>
										{#if has(item.link)}<span class="carousel__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>{/if}
									</figcaption>
								{/if}
							</figure>
						</SoLink>
					</li>
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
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
		max-width: 40rem;
	}
	.carousel__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.carousel__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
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
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: inherit;
	}

	/* The track hangs from one strong rule; most of a slide shows on phones with the next peeking in, two on
	   tablets, and the layout's three, two or one from desktop. */
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-lg) 0 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.carousel__slide {
		width: 85%;
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: flex;
		flex-direction: column;
		height: 100%;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
		color: inherit;
		text-decoration: none;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		flex: 1;
		margin: 0;
	}
	:where(.carousel__figure) :global(img.carousel__image) {
		display: block;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: calc(var(--so-radius-md) - 1px);
	}
	:where(.carousel__card--captioned) :global(.carousel__image) {
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}
	/* The caption strip: a hairline above, the caption at the start, a small arrow at the end when the slide links. */
	.carousel__strip {
		display: flex;
		flex: 1;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.carousel__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: inherit;
	}
	.carousel__arrow {
		display: inline-flex;
		flex: none;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	@media (hover: hover) {
		:where(a.carousel__card:hover) .carousel__caption {
			color: var(--so-color-text);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.carousel--tone-inverse a.carousel__card:hover) .carousel__caption {
			color: inherit;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.carousel__arrow {
			transition: transform 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(a.carousel__card:hover) .carousel__arrow {
			transform: translateX(3px);
		}
	}

	@media (min-width: 768px) {
		.carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
	}
	@media (min-width: 1024px) {
		.carousel__slide {
			width: calc((100% - 2 * var(--so-space-lg)) / 3);
		}
		:where(.carousel--layout-two-columns) .carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
	}
</style>
