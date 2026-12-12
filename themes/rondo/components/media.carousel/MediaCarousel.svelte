<script>
	/**
	 * Carousel: a row of pictures that scrolls sideways, three, two or one at a time. Each slide is opened by a heavy
	 * rule with a numbered mono caption under its picture, and every second slide steps down. The site's carousel
	 * runtime does the scrolling, the Previous and Next buttons and the keyboard.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Featured projects',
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

<section class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['carousel__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['carousel__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="carousel__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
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
								<SoImage image={item.image} fallbackAlt="Slide" sizes={variant_layout === 'one-column' ? '(min-width: 1280px) 1200px, (min-width: 768px) 93vw, 77vw' : variant_layout === 'two-columns' ? '(min-width: 1280px) 588px, (min-width: 768px) 45vw, 77vw' : '(min-width: 1280px) 384px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 77vw'} class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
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
	.carousel {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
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
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.carousel__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The marker: a square and a mono label. */
	.carousel__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.carousel__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow::before {
		background: var(--so-color-accent);
	}
	.carousel__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.carousel__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in beneath it, to the far side. */
	@media (min-width: 1024px) {
		.carousel__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
		}
		.carousel__eyebrow,
		.carousel__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.carousel__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 6 / 12, 1) + 1) / -1;
		}
	}

	/* Each slide is opened by a heavy rule and numbered in the marker face, the second slide stepped down from the
	   first. The numbers are the carousel's own and count whatever is added or removed. */
	:where(.carousel__inner) :global(.carousel__track) {
		display: flex;
		gap: var(--so-grid-gutter);
		counter-reset: carousel;
	}
	.carousel__slide {
		width: 85%;
		counter-increment: carousel;
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-xs);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin: 0;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	.carousel__caption {
		display: flex;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.carousel__caption::before {
		content: counter(carousel, decimal-leading-zero);
		flex: none;
		font-variant-numeric: tabular-nums;
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		.carousel__slide {
			width: calc((100% - var(--so-grid-gutter)) / 2);
		}
		.carousel__slide:where(:nth-child(even)) {
			margin-block-start: var(--so-space-xl);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
		:where(.carousel--layout-one-column) .carousel__slide:where(:nth-child(even)) {
			margin-block-start: 0;
		}
	}
	@media (min-width: 1024px) {
		.carousel__slide {
			width: calc((100% - 2 * var(--so-grid-gutter)) / 3);
		}
		:where(.carousel--layout-two-columns) .carousel__slide {
			width: calc((100% - var(--so-grid-gutter)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
	}
</style>
