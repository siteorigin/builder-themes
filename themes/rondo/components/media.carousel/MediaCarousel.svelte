<script>
	/**
	 * Carousel: a row of pictures that scrolls sideways, three, two or one at a time. Each slide is opened by a heavy
	 * rule with a numbered caption under its picture, and every second slide steps down. The site's carousel
	 * runtime does the scrolling, the Previous and Next buttons and the keyboard.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = 'Featured projects',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_shape = 'classic',
		numbered = true,
		stepped = true,
		showActions = true,
		slideLabel = 'Slide',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const uid = $props.id();
	const present = (item) => so_editing === true || has(item.image) || has(item.caption);
	const shown = $derived(slides.filter(present));
	const sizes = $derived(variant_layout === 'one-column' || shown.length === 1
		? '(min-width: 1280px) 1200px, 100vw'
		: variant_layout === 'two-columns' || shown.length === 2
			? '(min-width: 1280px) 588px, (min-width: 768px) 45vw, 77vw'
			: '(min-width: 1280px) 384px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 77vw');
	const preview = (image) => {
		const small = thumbnail(image);
		const widest = Math.max(0, ...String(small?.srcset ?? '').split(', ').map((copy) => parseInt(copy.split(' ')[1], 10) || 0));
		return widest >= 800 ? small : image;
	};
</script>

<section
	hidden={!hasIntro && !shown.length && so_editing !== true}
	class={[
		'carousel',
		'so-section',
		`carousel--tone-${variant_tone}`,
		`carousel--layout-${variant_layout}`,
		'carousel--' + variant_shape,
		stepped && 'carousel--stepped',
		!showActions && 'carousel--plain',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
			<div hidden={!shown.length} class="carousel__body">
				<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
					{#each slides as item (item.id)}
						{#if present(item)}
							{@const pictured = has(item.image) || so_editing === true}
							{@const mode = item.action ?? 'link'}
							{@const opens = mode === 'image' && has(item.image)}
							{@const linked = mode === 'link' && has(item.link)}
							<li class="carousel__slide">
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'slides']}>
									<div class={['carousel__card', so_o?.slide, so_oi?.[item.id]?.slide]}>
										<figure class={['carousel__figure', !pictured && 'carousel__figure--type', so_o?.figure, so_oi?.[item.id]?.figure]}>
											{#if pictured}
												<div class="carousel__frame">
													<SoImage
														image={opens && variant_layout !== 'one-column' && shown.length > 1 ? preview(item.image) : item.image}
														{sizes}
														eager={so_eager && shown[0] === item}
														class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
													/>
												</div>
											{/if}
											{#if has(item.caption)}
												<figcaption data-so-text={so_text?.('slides.caption', item.id)}
													class={['carousel__caption', numbered && 'carousel__caption--numbered', so_o?.caption, so_oi?.[item.id]?.caption]}>
													{item.caption}
												</figcaption>
											{/if}
										</figure>
										{#if showActions && linked}
											<span aria-hidden="true" class="carousel__action"><SoIcon name="arrow-right" /></span>
										{/if}
										{#if linked && !has(item.caption) && (!has(item.image?.alt) || item.image?.decorative)}
											<span class="so-visually-hidden">{has(slideLabel) ? slideLabel : 'Slide'} {shown.indexOf(item) + 1}</span>
										{/if}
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
	/* The eyebrow: a short line in the display face over the heading. */
	.carousel__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.carousel__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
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
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in beneath it, to the far side. */
	@media (min-width: 1024px) {
		.carousel__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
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

	/* Each slide is opened by a heavy rule and numbered in the label face, the second slide stepped down from the
	   first. The numbers are the carousel's own and count whatever is added or removed. */
	.carousel__body {
		--carousel-shape: 4 / 3;
		min-width: 0;
	}
	:where(.carousel--square) .carousel__body {
		--carousel-shape: 1;
	}
	:where(.carousel--portrait) .carousel__body {
		--carousel-shape: 4 / 5;
	}
	:where(.carousel--wide) .carousel__body {
		--carousel-shape: 16 / 9;
	}
	:where(.carousel__inner) :global(.carousel__track) {
		display: flex;
		gap: var(--so-grid-gutter);
		counter-reset: carousel;
	}
	.carousel__slide {
		width: 85%;
		counter-increment: carousel;
	}
	.carousel__card {
		position: relative;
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
	.carousel__frame {
		overflow: clip;
	}
	:where(.carousel__frame) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: var(--carousel-shape);
		object-fit: cover;
		border-radius: 0;
	}
	.carousel__caption {
		overflow-wrap: anywhere;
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
	.carousel__caption:where(.carousel__caption--numbered)::before {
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
		:where(.carousel--stepped) .carousel__slide:where(:nth-child(even)) {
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
	/* Short sets fill the available run. Do not reserve a third place for a missing slide. */
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) .carousel__slide:where(:first-child:nth-last-child(2), :nth-child(2):last-child) {
			width: calc((100% - var(--so-grid-gutter)) / 2);
		}
	}
	.carousel__slide:where(:only-child) {
		width: 100%;
	}
	:where(.carousel--portrait) .carousel__slide:where(:only-child) {
		max-inline-size: 40rem;
	}
	.carousel__figure:where(.carousel__figure--type) {
		justify-content: end;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		padding: var(--so-space-xl) var(--so-space-sm) var(--so-space-sm);
		aspect-ratio: var(--carousel-shape);
	}
	:where(.carousel__figure--type) .carousel__caption {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		text-transform: none;
		color: inherit;
	}
	:where(.carousel--plain) :global(.so-action--image)::after {
		content: none;
	}
	.carousel__action {
		position: absolute;
		inset-inline-end: 0;
		inset-block-start: var(--so-space-xs);
		display: grid;
		place-items: center;
		inline-size: 2em;
		block-size: 2em;
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		pointer-events: none;
	}
	.carousel__action:where(:global([dir='rtl'] *)) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		:where(.carousel__slide:hover) .carousel__action {
			background: var(--so-color-accent);
			color: var(--so-color-inverse);
		}
	}
	:where(.carousel__slide:focus-within) .carousel__action {
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.carousel:where([hidden]),
	.carousel__body:where([hidden]) {
		display: none;
	}
	@media print {
		.carousel__action {
			display: none;
		}
		.carousel__slide {
			break-inside: avoid;
		}
	}
</style>
