<script>
	/**
	 * A strip of pictures at the visitor's own pace. The runtime handles swiping, keys, focus and the
	 * Previous and Next controls. A slide can have a destination. The rest can open in the picture
	 * viewer, where the arrow keys move between them and Escape returns to this strip.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_crop = 'landscape',
		expand = false,
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const visible = (item) => so_editing || has(item.image);
	const pictures = $derived(slides.filter(visible));
	const first = $derived(pictures[0]?.id);
	const named = (item) => has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
	const action = (item) => has(item.link) ? (named(item) ? 'link' : 'none') : expand ? 'image' : 'none';
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if pictures.length || so_editing}
<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--crop-${variant_crop}`, so_o?.root, className]}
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
		{#if pictures.length}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if visible(item)}
						<li class={['carousel__slide', so_o?.slide, so_oi?.[item.id]?.slide]}>
							<SoAction mode={action(item)} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['carousel__figure', so_o?.slideFigure, so_oi?.[item.id]?.slideFigure]}>
									<div class={['carousel__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
										<SoImage
											image={action(item) === 'image' ? thumbnail(item.image) : item.image}
											eager={so_eager && item.id === first}
											sizes="auto, 100vw"
											class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
										/>
									</div>
									{#if has(item.caption)}
										<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.carousel {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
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
		color: var(--so-color-on-inverse);
		opacity: 0.82;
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
		width: var(--carousel-slide);
		flex: none;
		min-width: 0;
	}
	/* Never imply that a lone slide scrolls. A pair shares the whole track at full size. */
	.carousel__slide:where(:only-child) {
		width: min(100%, var(--so-container-reading));
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.carousel__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	:where(.carousel--crop-square) .carousel__frame {
		aspect-ratio: 1;
	}
	:where(.carousel--crop-portrait) .carousel__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.carousel--crop-wide) .carousel__frame {
		aspect-ratio: 16 / 9;
	}
	:where(.carousel__frame) :global(.carousel__image) {
		width: 100%;
		height: 100%;
		min-height: 0;
		contain: size;
		object-fit: cover;
	}
	:where(.carousel__figure) :global(.so-img--placeholder) {
		border-radius: 0;
	}
	/* A destination is a text link as well as a picture. The viewer has the site's own zoom mark. */
	:where(.carousel__slide) :global(:where(.so-card-link:not(.so-action--image)) .carousel__caption) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.carousel__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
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
	:where(.carousel__inner) :global(.so-carousel__status) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) :global(.so-carousel__status) {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}
	@media (min-width: 768px) {
		.carousel__inner {
			--carousel-slide: calc((100% - var(--carousel-gap)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__inner {
			--carousel-slide: 100%;
		}
	}
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) .carousel__inner {
			--carousel-slide: calc((100% - 2 * var(--carousel-gap)) / 3);
		}
		.carousel__inner {
			--carousel-gap: calc(var(--so-space-lg) * var(--carousel-gap-scale) / 100);
		}
		:where(.carousel--layout-default) .carousel__slide:where(:first-child:nth-last-child(2), :nth-child(2):last-child) {
			width: calc((100% - var(--carousel-gap)) / 2);
		}
	}
	/* A double line remains visible over the picture, including at a clipped outer edge. */
	:where(.carousel__slide) :global(.so-card-link) {
		position: relative;
	}
	:where(.carousel__slide) :global(.so-card-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.carousel__slide) :global(.so-card-link:where(:focus-visible))::before {
		content: '';
	}
	:where(.carousel__slide) :global(.so-card-link)::before {
		position: absolute;
		inset: 3px;
		z-index: 1;
		border: 2px solid var(--so-color-surface);
		outline: 2px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
</style>
