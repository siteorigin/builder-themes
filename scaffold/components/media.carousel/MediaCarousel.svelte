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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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
</style>
