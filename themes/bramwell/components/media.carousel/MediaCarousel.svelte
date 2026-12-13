<script>
	/**
	 * The strong move: a row of plates under one strong rule. Each slide is a hairline-framed plate, the picture at 3:2
	 * by default, with a ruled caption strip and an arrow for a link. A slide without a destination can open the
	 * full image in the shared viewer. The next slide peeks in on a phone.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is the theme's to set: until it does, a slide is as wide as its picture.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Projects in pictures',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		openImages = false,
		previewNext = true,
		so_editing = false,
		credit = '',
		creditLink = null,
		fit = 'cover',
		variant_shape = 'standard',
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
	// Empty frames are useful in the editor. On the site the visible slides
	// alone make up the track and its count.
	const shown = (item) => so_editing || has(item.image);
	const count = $derived(slides.filter(shown).length);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if count || hasIntro}
<section
	class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, `carousel--shape-${variant_shape}`, fit === 'contain' && 'carousel--contain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['carousel__inner', count === 1 && 'carousel__inner--single', so_o?.container]}>
		{#if hasIntro}
			<div class={['carousel__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['carousel__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<SoCarousel class={['carousel__track', count === 2 && 'carousel__track--pair', count > 1 && previewNext && 'carousel__track--peek', so_o?.track]} aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if shown(item)}
						{@const linked = has(item.link)}
						{@const viewer = openImages && !linked}
						<li class="carousel__slide">
							<SoAction mode={linked ? 'link' : viewer ? 'image' : 'none'} link={item.link} image={item.image} group={[uid, 'slides']}>
								<figure class={['carousel__card', has(item.caption) && 'carousel__card--captioned', so_o?.slide, so_oi?.[item.id]?.slide]}>
									<div class="carousel__frame">
										<SoImage image={viewer ? thumbnail(item.image) : item.image} sizes="auto, 100vw" class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
									</div>
									{#if has(item.caption)}
										<figcaption class={['carousel__strip', so_o?.captionBand]}>
											<span data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</span>
											{#if linked}<span class="carousel__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>{/if}
										</figcaption>
									{:else if linked && (!has(item.image?.alt) || item.image?.decorative)}
										<span class="so-visually-hidden">{item.link.href}</span>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{/if}
		{#if has(credit) && count}
			<p class={['carousel__credit', so_o?.credit]}>
				<SoLink data-so-text={so_text?.('credit')} link={creditLink} appearance="link">{credit}</SoLink>
			</p>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.carousel__inner {
		--plate-spacing: 1;
		--plate-gap: calc(var(--so-space-lg) * var(--plate-spacing));
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.carousel__credit {
		margin: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__credit {
		color: inherit;
	}
	:where(.carousel__credit) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		margin-block: min(0px, calc((1lh - 44px) / 2));
	}
	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.carousel__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.carousel--tone-inverse) .carousel__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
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
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__lead {
		color: inherit;
	}

	/* The track hangs from one strong rule; most of a slide shows on phones with the next peeking in, two on
	   tablets, and the layout's three, two or one from desktop. */
	:where(.carousel__inner) :global(.carousel__track) {
		gap: var(--plate-gap);
		margin: 0;
		padding: var(--so-space-lg) 0 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.carousel__slide {
		width: 100%;
	}
	/* Without scripts the runtime wraps the slides into rows. Leave no
	   preview gap at the end of those rows. */
	@media screen and (scripting: enabled) {
		:global(:where(.carousel__track--peek)) .carousel__slide {
			width: calc(92% - var(--plate-gap));
		}
	}
	:where(.carousel__slide:has(.carousel__card--captioned)) :global(.so-action),
	.carousel__card:where(.carousel__card--captioned) {
		height: 100%;
	}
	.carousel__card {
		display: flex;
		flex-direction: column;
		margin: 0;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
	}

	/* The crop belongs to the picture. The frame holds it even when an editor
	   adds a hover scale, leaving the caption and focus outline clear. */
	.carousel__frame {
		overflow: clip;
		border-radius: var(--so-radius-md);
	}
	.carousel--shape-square {
		--plate-shape: 1;
	}
	.carousel--shape-wide {
		--plate-shape: 16 / 9;
	}
	.carousel--shape-portrait {
		--plate-shape: 4 / 5;
	}
	:where(.carousel__frame) :global(img.carousel__image) {
		display: block;
	}
	:where(.carousel__frame) :global(.carousel__image) {
		width: 100%;
		aspect-ratio: var(--plate-shape, 3 / 2);
		object-fit: cover;
		border-radius: inherit;
	}
	:where(.carousel--contain) :global(.carousel__image) {
		object-fit: contain;
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	:where(.carousel__card--captioned) .carousel__frame {
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}
	/* The caption strip: a hairline above, the caption at the start, a small arrow at the end when the slide links. */
	.carousel__strip {
		display: flex;
		flex: 1;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.carousel__caption {
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.carousel--tone-inverse) .carousel__caption {
		color: inherit;
	}
	.carousel__arrow {
		display: inline-flex;
		flex: none;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(:where(html[dir="rtl"])) .carousel__arrow {
		scale: -1 1;
	}
	@media (hover: hover) {
		:global(:where(a.so-action:hover)) .carousel__caption {
			color: inherit;
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.carousel__arrow {
			transition: transform 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		:global(:where(a.so-action:hover)) .carousel__arrow {
			transform: translateX(3px);
		}
	}

	/* Fewer slides than columns fill their row. A single picture sits
	   beside its introduction, as in the gallery, with no controls. */
	.carousel__inner:where(.carousel__inner--single:not(:has(.carousel__intro))) {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 896px) {
		.carousel__inner:where(.carousel__inner--single:has(.carousel__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: start;
		}
		:where(.carousel__inner--single) .carousel__credit {
			grid-column: -2 / -1;
		}
	}
	@media (min-width: 768px) {
		.carousel__slide {
			width: calc((100% - var(--plate-gap)) / 2);
		}
		:where(.carousel--layout-one-column, .carousel__inner--single) .carousel__slide {
			width: 100%;
		}
	}
	@media (min-width: 1024px) {
		:where(.carousel--layout-default) .carousel__slide:where(:not(:only-child)) {
			width: calc((100% - 2 * var(--plate-gap)) / 3);
		}
		:global(:where(.carousel--layout-default .carousel__track--pair)) .carousel__slide {
			width: calc((100% - var(--plate-gap)) / 2);
		}
	}
</style>
