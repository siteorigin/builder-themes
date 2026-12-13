<script>
	/**
	 * The row never advances by itself. The runtime manages keyboard navigation, announces the visible
	 * pictures and wraps them into rows without scripting. Keep every slide in Edit, even an empty one.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		framing = 'auto',
		showCaptions = true,
		so_eager = false,
		openImages = false,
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
	const uid = $props.id();
	const shown = $derived((Array.isArray(slides) ? slides : []).filter((item) => so_editing || has(item?.image)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A linked picture needs a name. Decorative pictures without captions are never empty links.
	const named = (item) => has(item.caption) || (!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));
</script>

{#if shown.length || (headingLevel === 'h1' && has(heading)) || so_editing}
<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', 'so-container', so_o?.container]} data-count={shown.length}>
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
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if shown.includes(item)}
						{@const mode = has(item.link) ? (named(item) ? 'link' : 'none') : openImages ? 'image' : 'none'}
						<li class="carousel__slide">
							<div class={['carousel__card', so_o?.slide, so_oi?.[item.id]?.slide]}>
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
									<figure class={['carousel__figure', so_o?.slideBody, so_oi?.[item.id]?.slideBody]}>
										<div class={['carousel__frame', so_o?.frame, so_oi?.[item.id]?.frame]} data-framing={framing}>
											<SoImage
												image={mode === 'image' ? thumbnail(item.image) : item.image}
												eager={so_eager && shown[0] === item}
												sizes="auto, 100vw"
												class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
											/>
											{#if mode === 'link'}<span class="carousel__badge" aria-hidden="true"><SoIcon name="arrow-up-right" /></span>{/if}
										</div>
										{#if has(item.caption)}
											<figcaption data-so-text={so_text?.('slides.caption', item.id)}
												class={['carousel__caption', !showCaptions && 'so-visually-hidden', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
										{/if}
									</figure>
								</SoAction>
							</div>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.carousel) {
		--sx-quiet: var(--so-color-muted);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text and panel ground follow it. */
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.carousel {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	:where(.carousel--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.carousel--tone-opening) .carousel__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		color: var(--so-color-accent);
	}
	.carousel__inner {
		--carousel-peek: 15;
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-xl);
		container-type: inline-size;
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.carousel__intro {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: var(--so-container-reading);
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.carousel__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The row: slides a gap apart, each stopping where it starts. A slide is a picture with its caption beneath. */
	:global(.carousel__track) {
		gap: var(--so-space-md);
		padding-block-end: var(--so-space-xs);
	}
	.carousel__slide {
		flex: none;
		width: calc(100% - clamp(0%, var(--carousel-peek) * 1%, 30%));
	}
	.carousel__card {
		min-width: 0;
	}
	.carousel__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		align-content: start;
	}
	/* The photograph can zoom inside the frame. The caption and the action mark stay still. */
	.carousel__frame {
		aspect-ratio: 4 / 3;
		width: 100%;
		border-radius: var(--so-radius-md);
		overflow: hidden;
		background: var(--sx-panel);
		position: relative;
	}
	.carousel__frame:where([data-framing='landscape']) {
		aspect-ratio: 3 / 2;
	}
	.carousel__frame:where([data-framing='portrait']) {
		aspect-ratio: 4 / 5;
	}
	.carousel__frame:where([data-framing='square']) {
		aspect-ratio: 1;
	}
	:where(.carousel__frame) :global(.carousel__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.carousel__frame[data-framing='whole']) :global(.carousel__image) {
		object-fit: contain;
	}
	.carousel__caption {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	.carousel__badge {
		display: grid;
		place-items: center;
		position: absolute;
		inset-block-start: var(--so-space-xs);
		inset-inline-end: var(--so-space-xs);
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--so-radius-pill);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.carousel__badge:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@media print {
		.carousel__badge {
			display: none;
		}
	}
	/* Use a broad frame for a single large photo. Keep portraits from filling a whole desktop. */
	:where(.carousel--layout-one-column, .carousel__inner[data-count='1']) .carousel__frame:where([data-framing='auto']) {
		aspect-ratio: 3 / 2;
	}
	:where(.carousel--layout-one-column) :global(.carousel__track),
	:where(.carousel__inner[data-count='1']) :global(.carousel__track) {
		width: 100%;
		max-width: var(--so-container-reading);
		align-self: center;
	}
	:where(.carousel--layout-one-column) .carousel__inner,
	.carousel__inner:where([data-count='1']) {
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
	}
	@container (min-width: 40rem) {
		:global(.carousel__track) {
			gap: var(--so-space-lg);
		}
		.carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
	}
	@container (min-width: 56rem) {
		:where(.carousel--layout-default .carousel__inner:not([data-count='2'])) .carousel__slide {
			width: calc((100% - 2 * var(--so-space-lg)) / 3);
		}
	}
	:where(.carousel--layout-one-column, .carousel__inner[data-count='1']) .carousel__slide {
		width: 100%;
	}
</style>
