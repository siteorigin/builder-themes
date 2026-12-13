<script>
	/** The site runtime manages scrolling, focus, keyboard movement and the position announcement. */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		carouselLabel = '',
		variant_layout = 'default',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		variant_shape = 'auto',
		variant_width = 'inset',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_eager = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const photos = $derived(Array.isArray(slides) ? slides.filter((item) => has(item?.image)) : []);
	const whole = $derived(wholePicture && variant_shape !== 'original');
	// A link needs a name. A caption can name it even if the picture itself is decorative.
	const action = (item) => {
		if (item.action === 'image') return 'image';
		const named = has(item.linkLabel) || has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
		return item.action === 'link' && has(item.link) && named ? 'link' : 'none';
	};
	const across = $derived(Math.min(photos.length, variant_layout === 'one-column' ? 1 : variant_layout === 'two-columns' ? 2 : 3));
	const sizes = $derived(across === 1 ? '100vw' : across === 2 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw');
</script>

<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--shape-${variant_shape}`, `carousel--width-${variant_width}`, whole && 'carousel--whole', !photos.length && 'carousel--empty', so_o?.root, className]}
	style:--photo-mat={whole ? mat : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['carousel__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['carousel__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['carousel__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['carousel__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if photos.length}
			<div class={['carousel__strip', so_o?.track]}>
				<SoCarousel class={['carousel__track', `carousel__track--${across}`]} aria-label={has(carouselLabel) ? carouselLabel : has(heading) ? heading : undefined}>
					{#each slides as item (item.id)}
						{#if has(item.image)}
							{@const mode = action(item)}
							<li class="carousel__slide">
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
									<figure class={['carousel__figure', so_o?.slide, so_oi?.[item.id]?.slide]}>
										<div class="carousel__frame">
											<SoImage
												image={mode === 'image' ? thumbnail(item.image) : item.image}
												{sizes}
												eager={so_eager && item.id === photos[0]?.id}
												frame={so_px?.image}
												class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
											/>
										</div>
										{#if has(item.caption) || (mode === 'link' && has(item.linkLabel))}
											<figcaption class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
												{#if has(item.caption)}<span data-so-text={so_text?.('slides.caption', item.id)}>{item.caption}</span>{/if}
												{#if mode === 'link' && has(item.linkLabel)}
													<span class={['carousel__link', so_o?.linkLabel, so_oi?.[item.id]?.linkLabel]}>{item.linkLabel}</span>
												{/if}
											</figcaption>
										{/if}
									</figure>
								</SoAction>
							</li>
						{/if}
					{/each}
				</SoCarousel>
			</div>
		{/if}
	</div>
</section>

<style>
	.carousel {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.carousel:where(.carousel--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.carousel:where(.carousel--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .carousel:where(:not(:has(.carousel__inner > *))) {
		display: none;
	}
	.carousel__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: pictures / inline-size;
	}
	.carousel__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		opacity: 0.84;
	}

	.carousel:where(.carousel--width-edge) {
		padding-inline: 0;
	}
	:where(.carousel--width-edge) .carousel__inner {
		max-width: none;
	}
	:where(.carousel--width-edge) .carousel__intro,
	:where(.carousel--width-edge) .carousel__caption {
		padding-inline: var(--so-container-gutter);
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	.carousel__frame {
		position: relative;
		min-width: 0;
		overflow: clip;
		background: var(--photo-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.carousel__frame) :global(.carousel__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	:where(.carousel--layout-shelf.carousel--shape-auto .carousel__frame) :global(.carousel__image),
	:where(.carousel--shape-portrait .carousel__frame) :global(.carousel__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.carousel--shape-square .carousel__frame) :global(.carousel__image) {
		aspect-ratio: 1;
	}
	:where(.carousel--shape-wide .carousel__frame) :global(.carousel__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.carousel--shape-original .carousel__frame) :global(.carousel__image) {
		aspect-ratio: auto;
	}
	:where(.carousel--whole .carousel__frame) :global(.carousel__image) {
		object-fit: contain;
	}
	.carousel__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.carousel__link {
		color: var(--so-color-brand);
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: var(--so-color-on-inverse);
	}
	:where(.carousel--tone-inverse) .carousel__link {
		color: var(--so-color-accent);
	}
	:global(:where(html:not([data-so-editing]))) .carousel:where(.carousel--empty) {
		display: none;
	}
	@media print {
		.carousel__figure {
			break-inside: avoid;
		}
	}

	/* Use the same gap to size the slides and space them, including after a change in the editor. */
	.carousel__strip {
		--slide-spacing: 100;
		--slide-peek: 16;
		min-width: 0;
	}
	:where(.carousel__inner) :global(.carousel__track) {
		--rail-gap: calc(var(--so-space-lg) * var(--slide-spacing) / 100);
		gap: var(--rail-gap);
	}
	:where(.carousel--layout-shelf .carousel__inner) :global(.carousel__track) {
		--rail-gap: calc(var(--so-space-shelf-gap, var(--so-space-xs)) * var(--slide-spacing) / 100);
	}
	.carousel__slide {
		width: calc(100% - var(--slide-peek) * 1%);
	}
	@container pictures (min-width: 38rem) {
		.carousel__slide {
			width: calc((100% - var(--rail-gap)) / 2);
		}
	}
	@container pictures (min-width: 58rem) {
		:global(:where(.carousel__track--3)) .carousel__slide {
			width: calc((100% - 2 * var(--rail-gap)) / 3);
		}
		:global(:where(.carousel--layout-shelf .carousel__track--3:has(> :nth-child(4)))) .carousel__slide {
			width: calc((100% - 3 * var(--rail-gap)) / 3.35);
		}
	}
	:global(:where(.carousel__track--1)) .carousel__slide {
		width: 100%;
	}
	:where(.carousel--layout-one-column.carousel--shape-auto .carousel__frame) :global(.carousel__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.carousel--width-edge .carousel__inner) :global(.so-carousel__controls) {
		padding-inline: var(--so-container-gutter);
	}
	@media screen and (scripting: none) {
		.carousel__slide {
			width: 100%;
		}
	}

	/* Keep the ring over the picture even at a page or scroll edge. */
	:where(.carousel__slide) :global(.so-card-link:where(:focus-visible)) {
		outline: none;
	}
	:global(:where(.so-card-link:focus-visible)) .carousel__frame::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		border: 2px solid var(--so-color-inverse);
		outline: 2px solid var(--so-color-on-inverse);
		outline-offset: -4px;
	}
	@media (forced-colors: active) {
		:global(:where(.so-card-link:focus-visible)) .carousel__frame::after {
			border-color: Highlight;
			outline-color: Canvas;
		}
	}
</style>
