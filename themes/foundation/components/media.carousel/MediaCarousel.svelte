<script>
	/**
	 * Carousel: a row of pictures that scrolls sideways, three, two or one at a time, each with an optional caption and
	 * link. The site's carousel runtime does the scrolling, the Previous and Next buttons and the keyboard.
	 */
	import { has } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Featured projects',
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
	// On the site, a picture not chosen yet is left out; the editor keeps its empty frame to fill.
	const shown = $derived((slides ?? []).filter((item) => item.image?.src || so_text));
	const notes = $derived(shown.length ? [] : (slides ?? []).filter((item) => has(item.caption)));
</script>

<section class={['carousel', 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if shown.length}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if item.image?.src || so_text}
						<li class="carousel__slide">
							<SoLink link={item.link} card="div" class={['carousel__card', so_o?.slide]}>
								<figure class={['carousel__figure', so_o?.figure]}>
									<SoImage image={item.image} fallbackAlt="Slide" sizes={variant_layout === 'one-column' ? '(min-width: 1280px) 1200px, (min-width: 768px) 93vw, 90vw' : variant_layout === 'two-columns' ? '(min-width: 1280px) 588px, (min-width: 768px) 45vw, 77vw' : '(min-width: 1280px) 384px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 77vw'} class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]} />
									{#if has(item.caption)}<figcaption data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
								</figure>
							</SoLink>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{:else if notes.length}
			<ul class="carousel__notes">
				{#each notes as item (item.id)}<li class="carousel__note">{item.caption}</li>{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.carousel {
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
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.carousel__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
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
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* Most of a slide on phones, with the next one peeking in; two on tablets; the layout's three, two or one from
	   desktop. */
	/* The track clips what rises above or drops below it, so it keeps a little room there for a slide lifted on hover
	   and its shadow, taken back by its margin so the section's spacing stays the same. */
	:where(.carousel__inner) :global(.carousel__track) {
		display: flex;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
	}
	/* Words kept for screen readers stay inside their slide, so the ones out of sight never widen the page. */
	.carousel__slide {
		position: relative;
		width: 85%;
	}
	:where(.carousel__slide) :global(.carousel__card) {
		display: flex;
		flex-direction: column;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	:where(.carousel__figure) :global(.carousel__image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.carousel__caption {
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}

	:where(.carousel--tone-inverse) .carousel__lead,
	:where(.carousel--tone-inverse) .carousel__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
	}
	@media (min-width: 1024px) {
		.carousel__lead {
			margin-block-start: var(--so-space-md);
		}
		.carousel__slide {
			width: calc((100% - 2 * var(--so-space-lg)) / 3);
		}
		:where(.carousel--layout-two-columns) .carousel__slide {
			width: calc((100% - var(--so-space-lg)) / 2);
		}
	}
	/* One at a time, a picture has the page's whole width at every size, and its caption is read with it. */
	:where(.carousel--layout-one-column) .carousel__slide {
		width: 100%;
	}
	:where(.carousel--layout-one-column) .carousel__caption {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* With no pictures, what their captions say stands as a ruled list. */
	.carousel__notes {
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
	}
	.carousel__note {
		max-width: 44rem;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	@media (min-width: 768px) {
		.carousel__notes {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
		}
	}
</style>
