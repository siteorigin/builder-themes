<script>
	/**
	 * Carousel, a strip of mounted prints: an introduction, then slides side by side, each a picture
	 * on a paper mat with its caption beneath, the next one peeking in at the edge so the strip reads as scrollable.
	 * Nothing moves by itself: the runtime Carousel draws the sideways list, its visible Previous and Next buttons (also
	 * on the keyboard) and the count of the slides showing; the list is named by the heading. Each slide's width, and
	 * so how many show at once, is set here by the layout option.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = 'A week in the kitchen',
		heading = 'What came out of the oven',
		headingLevel = 'h2',
		lead = 'Early loaves, a tray of buns and a place to sit by the window.',
		slides = [],
		pictureShape = 'landscape',
		showNext = true,
		captionCards = true,
		so_editing,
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
	const uid = $props.id();
	const shown = $derived((slides ?? []).filter((item) => has(item.image) || ((captionCards || so_editing) && has(item.caption))));
	/** A link needs a name. A caption without a picture is a printed card and never opens the viewer. */
	function action(item) {
		if (!has(item.caption) && (item.image?.decorative || !has(item.image?.alt))) return 'none';
		if (item.action === 'image') return has(item.image) ? 'image' : 'none';
		return item.action !== 'none' && has(item.link) ? 'link' : 'none';
	}
</script>

<section
	hidden={!shown.length && !so_editing && !(hasIntro && headingLevel === 'h1')}
	class={['carousel', `carousel--shape-${pictureShape}`, showNext && 'carousel--peek', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, so_o?.root, className]}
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
		{#if shown.length}
			<div class={['carousel__stage', so_o?.track]}>
				<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
					{#each slides ?? [] as item (item.id)}
						{#if shown.includes(item)}
							{@const mode = action(item)}
							<li class={['carousel__slide', mode !== 'none' && 'carousel__slide--active', mode === 'link' && 'carousel__slide--linked']}>
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'prints']}>
									<div class={['carousel__card', !has(item.image) && 'carousel__card--paper', so_o?.slide, so_oi?.[item.id]?.slide]}>
										<figure class={['carousel__figure', so_o?.slideFigure]}>
											{#if has(item.image)}
												<div class="carousel__crop">
													<SoImage image={mode === 'image' ? thumbnail(item.image) : item.image}
														sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
												</div>
											{/if}
											{#if has(item.caption)}
												<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
											{/if}
										</figure>
									</div>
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
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.carousel__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		inline-size: 100%;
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
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		color: var(--so-color-accent);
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
		margin: 0;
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
		--print-ratio: 3 / 2;
		min-inline-size: 0;
		container-type: inline-size;
	}
	:where(.carousel--shape-square) .carousel__stage {
		--print-ratio: 1;
	}
	:where(.carousel--shape-portrait) .carousel__stage {
		--print-ratio: 4 / 5;
	}
	:where(.carousel--shape-wide) .carousel__stage {
		--print-ratio: 16 / 9;
	}
	:where(.carousel__stage) :global(.carousel__track) {
		--visible: 1;
		--peek: 0px;
		gap: var(--carousel-gap);
		list-style: none;
		margin: 0;
		padding: 2px 0;
	}
	:where(.carousel--peek) :global(.carousel__track) {
		--peek: calc(var(--carousel-gap) + var(--so-space-mat, var(--so-space-xs)) + clamp(var(--so-space-sm), 4cqi, var(--so-space-xl)));
	}
	@container (min-width: 36rem) {
		:where(.carousel:not(.carousel--layout-one-column)) :global(.carousel__track) {
			--visible: 2;
		}
		:where(.carousel:not(.carousel--layout-one-column)) :global(.carousel__track:where(:has(> :nth-child(2):last-child))) {
			--peek: 0px;
		}
	}
	@container (min-width: 56rem) {
		:where(.carousel--layout-default) :global(.carousel__track) {
			--visible: 3;
		}
		:where(.carousel--layout-default) :global(.carousel__track:where(:has(> :nth-child(2):last-child))) {
			--visible: 2;
		}
		:where(.carousel--layout-default) :global(.carousel__track:where(:has(> :nth-child(3):last-child))) {
			--peek: 0px;
		}
	}
	/* Reserve a visible slice beyond the mat, even at the largest gap setting. */
	.carousel__slide {
		flex: 0 0 calc((100% - (var(--visible) - 1) * var(--carousel-gap) - var(--peek)) / var(--visible));
		display: grid;
		min-inline-size: 0;
	}
	/* Keep a single portrait short enough to see its caption. */
	:where(.carousel--layout-one-column.carousel--shape-portrait) .carousel__stage {
		inline-size: min(100%, 36rem);
	}
	:where(.carousel--layout-one-column.carousel--shape-square) .carousel__stage {
		inline-size: min(100%, 44rem);
	}
	/* A lone print has no rail to peek through, and no controls. */
	.carousel__slide:where(:only-child) {
		flex-basis: 100%;
		max-inline-size: 44rem;
	}
	:where(.carousel__slide) :global(.so-action) {
		display: grid;
		min-inline-size: 0;
	}
	/* The mat: a paper margin with a hairline edge, deeper beneath the picture, where the caption sits. */
	.carousel__card {
		min-inline-size: 0;
		display: grid;
		align-content: start;
		padding: var(--so-space-mat, var(--so-space-xs));
		/* The paper is drawn only where there is a mat: at 0 it has no width, and the caption stands on the ground. */
		background: linear-gradient(var(--mat-paper, var(--so-color-surface)) 0 0) 0 0 / calc(var(--so-space-mat, 1px) * 9999) 100% no-repeat;
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.carousel--tone-inverse) .carousel__card {
		--mat-paper: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.carousel__figure {
		display: grid;
		min-inline-size: 0;
		margin: 0;
		gap: var(--so-space-xs);
	}
	.carousel__crop {
		overflow: hidden;
		aspect-ratio: var(--print-ratio);
	}
	:where(.carousel__crop) :global(.carousel__image) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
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

	:where(.carousel__slide--linked) .carousel__caption {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
		text-underline-offset: 0.22em;
	}
	/* A missing print leaves its caption as a table card. The words can make the card taller. */
	.carousel__card--paper {
		align-content: center;
		background: var(--so-color-surface-alt);
		text-align: center;
	}
	:where(.carousel--tone-inverse) .carousel__card--paper {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	:where(.carousel__card--paper) .carousel__figure {
		padding: var(--so-space-lg);
		align-content: center;
		min-block-size: 9rem;
	}
	:where(.carousel__card--paper) .carousel__caption {
		font-size: var(--so-text-lead-size);
		color: inherit;
		text-wrap: balance;
	}
	:where(.carousel__card--paper) .carousel__caption::after {
		content: '';
		display: block;
		inline-size: 0.32em;
		block-size: 0.32em;
		margin: var(--so-space-sm) auto 0;
		rotate: 45deg;
		background-color: currentColor;
	}
	/* Previous and Next: modest rectangles like every Cruet button, never discs. */
	:where(.carousel__stage) :global(.so-carousel__step) {
		border-radius: var(--so-radius-button, var(--so-radius-sm));
	}
	@media (prefers-reduced-motion: no-preference) {
		.carousel__card {
			transition: border-color 160ms ease;
		}
	}
	@media (hover: hover) {
		:where(.carousel__slide--active:hover) .carousel__card {
			border-color: color-mix(in srgb, currentColor 55%, transparent);
		}
	}
	/* Prints and a script-free page show the whole set, without clipped edges. */
	@media print, (scripting: none) {
		:where(.carousel__stage) .carousel__slide {
			--peek: 0px;
			break-inside: avoid;
		}
	}
</style>
