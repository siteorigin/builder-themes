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
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = 'Photo essay',
		heading = 'Mill Road, one winter',
		headingLevel = 'h2',
		lead = 'Six photographs from the stop, taken on Friday mornings between December and February.',
		slides,
		imageShape = 'landscape',
		showWholeImage = false,
		showNumbers = false,
		so_eager = false,
		peek = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const uid = $props.id();
	const visible = (item) => has(item.image) || has(item.caption) || so_editing;
	const photos = $derived(Array.isArray(slides) ? slides.filter(visible) : []);
	const firstPicture = $derived(photos.find((item) => has(item.image)));
	// An image-only link needs a name. Never publish an empty anchor.
	const action = (item) => item.action === 'link' &&
		(!has(item.link) || (!has(item.caption) && (item.image?.decorative || (!has(item.image?.alt) && !has(item.image?.fallbackAlt)))))
		? 'none' : item.action;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || photos.length || so_editing}
	<section
		class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--shape-${imageShape}`, showWholeImage && 'carousel--whole', showNumbers && 'carousel--numbered', !peek && 'carousel--flush', so_o?.root, className]}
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
			{#if photos.length}
				<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
					{#each slides as item (item.id)}
						{#if visible(item)}
							{@const mode = action(item)}
							<li class={['carousel__slide', so_o?.slide, so_oi?.[item.id]?.slide]}>
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
									<figure class={['carousel__figure', !has(item.image) && !so_editing && 'carousel__figure--text', so_o?.slideContent, so_oi?.[item.id]?.slideContent]}>
										{#if has(item.image) || so_editing}
											<div class="carousel__frame">
												<SoImage
													image={mode === 'image' ? thumbnail(item.image) : item.image}
													eager={so_eager && item === firstPicture}
													sizes={photos.length === 1 || variant_layout === 'one-column' ? '100vw' : '(min-width: 64rem) 50vw, 100vw'}
													class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
												/>
											</div>
										{/if}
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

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
		container-type: inline-size;
		overflow-wrap: anywhere;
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
		counter-reset: plate;
		min-block-size: 2.75rem;
		gap: calc(var(--so-space-lg) * var(--carousel-gap));
	}
	:where(.carousel--layout-one-column) :global(.carousel__track) {
		--carousel-visible: 1.08;
	}
	@container (min-width: 40rem) {
		:where(.carousel--layout-default, .carousel--layout-two-columns) :global(.carousel__track) {
			--carousel-visible: 2;
		}
	}
	@container (min-width: 64rem) {
		:where(.carousel--layout-default) :global(.carousel__track) {
			--carousel-visible: 3;
		}
	}
	.carousel__slide {
		counter-increment: plate;
		flex: 0 0 calc((100% - (var(--carousel-visible) - 1) * var(--so-space-lg) * var(--carousel-gap)) / var(--carousel-visible));
		min-inline-size: 0;
	}
	@container (min-width: 40rem) {
		:where(.carousel--layout-one-column) .carousel__slide {
			flex-basis: min(100%, 46rem);
		}
	}
	:where(.carousel__slide) :global(.so-action) {
		display: block;
		block-size: 100%;
	}
	.carousel__figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.carousel__figure) :global(.carousel__image) {
		display: block;
		block-size: auto;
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

	@container (width < 40rem) {
		:where(.carousel--flush) :global(.carousel__track) {
			--carousel-visible: 1;
		}
	}
	@container (min-width: 40rem) {
		:where(.carousel--layout-one-column) .carousel__inner {
			max-inline-size: calc(46rem + 2 * var(--so-container-gutter));
		}
	}
	@container (min-width: 64rem) {
		:where(.carousel--layout-default) :global(.carousel__track:where(:has(> :nth-child(2):last-child))) {
			--carousel-visible: 2;
		}
	}
	.carousel__slide:where(:only-child) {
		flex-basis: min(100%, 46rem);
	}
	:where(.carousel__slide) :global(.so-action--image)::after {
		inset-block-start: var(--so-space-xs);
		inset-inline-end: var(--so-space-xs);
		inline-size: 1.75rem;
		block-size: 1.75rem;
		border-radius: var(--so-radius-sm);
		background-size: 0.9rem;
	}

	.carousel__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.carousel--shape-portrait) :global(.carousel__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.carousel--shape-book) :global(.carousel__image) {
		aspect-ratio: 2 / 3;
	}
	:where(.carousel--shape-square) :global(.carousel__image) {
		aspect-ratio: 1;
	}
	:where(.carousel--shape-wide) :global(.carousel__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.carousel--shape-original) :global(.carousel__image) {
		aspect-ratio: auto;
	}
	:where(.carousel--whole) :global(.carousel__image) {
		object-fit: contain;
	}
	:where(.carousel__figure--text) .carousel__caption {
		min-block-size: 2.75rem;
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-sm);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		color: inherit;
	}
	:where(.carousel--numbered, .carousel__figure--text) .carousel__caption::before {
		content: counter(plate, decimal-leading-zero) '  /  ';
		content: counter(plate, decimal-leading-zero) '  /  ' / '';
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		white-space: pre-wrap;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(:global(.so-action:not(.so-action--image))) .carousel__caption {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.18em;
	}
</style>
