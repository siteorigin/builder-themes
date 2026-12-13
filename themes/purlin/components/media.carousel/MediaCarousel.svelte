<script>
	/**
	 * A strip of job photographs and optional links. The list wraps on paper and without scripts.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is the theme's to set: until it does, a slide is as wide as its picture.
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
		variant_shape = 'landscape',
		showWhole = false,
		numbered = false,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Published, a slide with no picture is left out (a carousel of pictures has nothing to show for it); the editor keeps it to fill. */
	const shown = $derived(so_editing ? (slides ?? []) : (slides ?? []).filter((item) => has(item.image)));
</script>

{#if has(shown) || so_editing}
<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--shape-${variant_shape}`, showWhole && 'carousel--whole', so_o?.root, className]}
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
		{#if has(shown)}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const canLink = has(item.caption) || (!item.image?.decorative && has(item.image?.alt))}
						<li class="carousel__slide">
							<SoLink link={canLink || so_editing ? item.link : null} card="div" class={['carousel__card', so_o?.slide, so_oi?.[item.id]?.slide]}>
								<figure class={['carousel__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<div class="carousel__frame">
										<SoImage image={item.image} fallbackAlt={item.caption} sizes="auto, (min-width: 1024px) 50vw, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
									</div>
									{#if numbered || has(item.caption)}
										<figcaption class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
											{#if numbered}<span class="carousel__number" aria-hidden="true" data-number={String(shown.indexOf(item) + 1).padStart(2, '0')}></span>{/if}
											{#if has(item.caption)}<span data-so-text={so_text?.('slides.caption', item.id)}>{item.caption}</span>{/if}
										</figcaption>
									{/if}
								</figure>
							</SoLink>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's carousel: the gallery's 3:2 squared pictures in a row that scrolls and stops at each slide. No autoplay.
	 * Square Previous and Next buttons with the count of the slides showing; three, two or one slide at a time from desktop.
	 */
	:where(.carousel--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.carousel--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.carousel--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.carousel) {
		--carousel-rule: var(--so-color-border);
		--carousel-quiet: var(--so-color-muted);
		--carousel-field: var(--so-color-surface);
	}
	.carousel {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.carousel--tone-inverse) {
		--carousel-rule: color-mix(in srgb, currentColor 26%, transparent);
		--carousel-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--carousel-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.carousel__inner {
		--carousel-gap-scale: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.carousel__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.carousel__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.carousel__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.carousel__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.carousel__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.carousel__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--carousel-quiet); text-wrap: pretty; }

	/* A row that scrolls and stops at each slide: most of one on a phone, two on tablet, three (or two, or one) from
	   desktop. No autoplay: the visitor moves it, with its square buttons or the keyboard. */
	:where(.carousel__inner) :global(.carousel__track) { gap: calc(var(--so-space-sm) * var(--carousel-gap-scale) / 100); margin: 0; padding: 0; list-style: none; }
	.carousel__slide { width: 82%; }
	:where(.carousel__slide) :global(.carousel__card) { display: block; color: inherit; text-decoration: none; }
	.carousel__figure { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--so-space-xs); margin: 0; }
	.carousel__frame { min-width: 0; overflow: hidden; border-radius: var(--so-radius-sm); background: var(--carousel-field); }
	:where(.carousel--shape-square) { --picture-ratio: 1; }
	:where(.carousel--shape-portrait) { --picture-ratio: 4 / 5; }
	:where(.carousel--shape-wide) { --picture-ratio: 16 / 9; }
	:where(.carousel--whole) { --picture-fit: contain; }
	:where(.carousel__frame) :global(.carousel__image) { display: block; width: 100%; aspect-ratio: var(--picture-ratio, 3 / 2); object-fit: var(--picture-fit, cover); }
	.carousel__number::before { content: attr(data-number); }
	.carousel__number { flex: none; font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); font-variant-numeric: tabular-nums; }
	:where(.carousel__figure) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.carousel__caption { display: flex; align-items: baseline; gap: var(--so-space-xs); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--carousel-quiet); text-wrap: pretty; }
	/* The runtime's count and Previous and Next buttons, squared and edged like every control here. */
	:where(.carousel__inner) :global(.so-carousel__status) { font-size: var(--so-text-small-size); color: var(--carousel-quiet); }
	:where(.carousel__inner) :global(.so-carousel__step) {
		display: grid;
		place-items: center;
		padding: 0;
		width: 2.75rem;
		height: 2.75rem;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
	}
	@media (hover: hover) {
		:where(.carousel__inner) :global(.so-carousel__step:where(:not([aria-disabled='true']):hover)) { background: color-mix(in srgb, currentColor 10%, transparent); }
	}
	@container (min-width: 768px) { .carousel__slide { width: calc((100% - var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 2); } }
	@container (min-width: 1024px) {
		.carousel__slide { width: calc((100% - 2 * var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 3); }
		:where(.carousel--layout-two-columns) .carousel__slide { width: calc((100% - var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 2); }
	}
	@container (min-width: 768px) {
		.carousel__slide:where(:first-child:nth-last-child(2), :nth-child(2):last-child) { width: calc((100% - var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 2); }
		:where(.carousel--layout-one-column) .carousel__slide { width: 100%; }
	}
	.carousel__slide:where(:only-child) { width: min(100%, 52rem); }
	@media (hover: hover) {
		:where(:global(a.carousel__card:hover)) .carousel__caption { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	@media (forced-colors: active) { .carousel__eyebrow::before { background: Highlight; } }
</style>
