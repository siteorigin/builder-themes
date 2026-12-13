<script>
	/**
	 * Carousel: a row of photographs that scrolls sideways, three, two or one at a time on a desktop, the next one
	 * showing at the edge on phones so the row reads as more. Each picture has 2px corners and its caption in small
	 * Inter under it; a slide with a link turns its caption the brand colour under the pointer. The Previous and Next buttons
	 * are quiet 2px squares at the end of a hairline, with the count of the slides showing at its start.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading.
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
							<figure class={['carousel__figure', so_o?.figure]}>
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
	/* The ground's colours and the slides showing, weightless, so each option below overrides them. */
	:where(.carousel) {
		--carousel-rule: var(--so-color-border);
		--carousel-mark: var(--so-color-brand);
		--carousel-soft: var(--so-color-muted);
		--carousel-hover: var(--so-color-brand);
		--carousel-show: 1.15;
	}
	.carousel {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.carousel--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-inverse) {
		--carousel-rule: color-mix(in srgb, currentColor 20%, transparent);
		--carousel-mark: var(--so-color-accent);
		--carousel-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--carousel-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.carousel__inner {
		--carousel-gap-scale: 100;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.carousel__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.carousel__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--carousel-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.carousel__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.carousel__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The row: slides a gutter apart, as many showing as the option asks (and a sliver of the next on phones). */
	:where(.carousel__inner) :global(.so-carousel) {
		gap: var(--so-space-lg);
	}
	:where(.carousel__inner) :global(.carousel__track) {
		gap: calc(var(--so-grid-gutter) * var(--carousel-gap-scale) / 100);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.carousel__slide {
		flex: 0 0 calc((100% - (var(--carousel-show) - 1) * var(--so-grid-gutter) * var(--carousel-gap-scale) / 100) / var(--carousel-show));
		min-width: 0;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin: 0;
	}
	:where(.carousel__figure) :global(.carousel__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.carousel--layout-one-column .carousel__figure) :global(.carousel__image) {
		aspect-ratio: 16 / 9;
	}
	.carousel__caption {
		max-width: 34em;
		color: var(--carousel-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media (prefers-reduced-motion: no-preference) {
		.carousel__caption {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		.carousel__caption:where(:global(a:hover) *) {
			color: var(--carousel-hover);
			text-decoration: underline;
		}
	}

	/* The controls: a hairline above, the count at its start, Previous and Next as quiet squares at its end. */
	:where(.carousel__inner) :global(.so-carousel__controls) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--carousel-rule);
	}
	:where(.carousel__inner) :global(.so-carousel__status) {
		color: var(--carousel-soft);
	}
	:where(.carousel__inner) :global(.so-carousel__step) {
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 58%, transparent);
	}

	@media (min-width: 768px) {
		:where(.carousel) {
			--carousel-show: 2;
		}
		:where(.carousel--layout-one-column) {
			--carousel-show: 1;
		}
	}
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) {
			--carousel-show: 3;
		}
	}
</style>
