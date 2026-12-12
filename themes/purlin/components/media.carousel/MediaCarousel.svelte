<script>
	/**
	 * Carousel, plain: an eyebrow, a heading and supporting copy, then a row of slides, each a picture with an optional
	 * caption and link. Its options (tone, and three, two or one slides at a time) are modifier classes for the theme to
	 * design. It keeps the contract and carries no design: redesign it in the theme's own language.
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
	const shown = $derived(so_text ? slides : (slides ?? []).filter((item) => item.image?.src));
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
		{#if has(shown)}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<li class="carousel__slide">
							<SoLink link={item.link} card="div" class={['carousel__card', so_o?.slide]}>
								<figure class={['carousel__figure', so_o?.figure]}>
									<SoImage image={item.image} fallbackAlt="Slide" sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
									{#if has(item.caption)}<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
								</figure>
							</SoLink>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>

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
	.carousel__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--carousel-quiet); text-wrap: pretty; }

	/* A row that scrolls and stops at each slide: most of one on a phone, two on tablet, three (or two, or one) from
	   desktop. No autoplay: the visitor moves it, with its square buttons or the keyboard. */
	:where(.carousel__inner) :global(.carousel__track) { gap: calc(var(--so-space-sm) * var(--carousel-gap-scale) / 100); margin: 0; padding: 0; list-style: none; }
	.carousel__slide { width: 82%; }
	:where(.carousel__slide) :global(.carousel__card) { display: block; color: inherit; text-decoration: none; }
	.carousel__figure { display: grid; gap: var(--so-space-xs); margin: 0; }
	:where(.carousel__figure) :global(.carousel__image) { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: var(--so-radius-sm); }
	:where(.carousel__figure) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.carousel__caption { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--carousel-quiet); text-wrap: pretty; }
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
	@media (min-width: 768px) { .carousel__slide { width: calc((100% - var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 2); } }
	@media (min-width: 1024px) {
		.carousel__slide { width: calc((100% - 2 * var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 3); }
		:where(.carousel--layout-two-columns) .carousel__slide { width: calc((100% - var(--so-space-sm) * var(--carousel-gap-scale) / 100) / 2); }
	}
	@media (min-width: 768px) { :where(.carousel--layout-one-column) .carousel__slide { width: 100%; } }
	@media (forced-colors: active) { .carousel__eyebrow::before { background: Highlight; } }
</style>
