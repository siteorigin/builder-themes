<script>
	/**
	 * Carousel, drawn as a numbered filmstrip: each slide is a picture of one shape (usually 3:2, or a 2:1 panorama
	 * when one shows at a time) over a hairline and a numbered caption, so the strip keeps its height as slides change.
	 * A slide with no picture keeps its place as quiet contour artwork. The intro sets its heading at the start
	 * and its supporting text at the end from desktop up.
	 *
	 * The site's runtime Carousel draws the list that scrolls sideways, its Previous and Next buttons, the count of the
	 * slides showing and the keyboard; the list is named by the heading. Each slide's width (and so how many show at
	 * once) is set here: most of one on phones with the next peeking in, two on tablets, and the layout's three, two
	 * or one from desktop.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		shape = 'auto',
		openPhotos = false,
		fitPictures = false,
		showNumbers = true,
		peek = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A slide with neither a picture nor a caption has nothing to show. */
	const shown = $derived((slides ?? []).filter((item) => has(item.image) || has(item.caption)));
	const layout = $derived(shown.length <= 1 || variant_layout === 'one-column' ? 'one-column'
		: shown.length === 2 ? 'two-columns' : variant_layout);
	const ratios = { wide: '2 / 1', landscape: '3 / 2', square: '1', portrait: '4 / 5' };

	function action(item) {
		const named = has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
		if (has(item.link)) return named ? 'link' : 'none';
		return openPhotos && has(item.image) ? 'image' : 'none';
	}
</script>

{#snippet contour()}
	<svg class="carousel__contour" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
		<g fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke">
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -18)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -36)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -54)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 18)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 36)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 54)" />
			<ellipse vector-effect="non-scaling-stroke" cx="215" cy="70" rx="22" ry="12" />
			<ellipse vector-effect="non-scaling-stroke" cx="215" cy="70" rx="44" ry="24" />
			<ellipse vector-effect="non-scaling-stroke" cx="215" cy="70" rx="66" ry="36" />
		</g>
	</svg>
{/snippet}

{#if has(shown) || so_editing || (has(heading) && headingLevel === 'h1')}
	<section
		class={['carousel', 'so-section', `carousel--tone-${variant_tone}`,
			`carousel--layout-${layout}`, peek && shown.length > 1 && 'carousel--peek',
			showNumbers && 'carousel--numbered', fitPictures && 'carousel--fit', so_o?.root, className]}
		style:--carousel-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['carousel__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['carousel__intro', has(heading) && has(lead) && 'carousel__intro--split', so_o?.intro]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['carousel__heading-column', has(heading) && has(lead) && so_o?.titleColumn]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['carousel__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<div class="carousel__heading-cell">
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['carousel__heading', so_o?.heading]}>{heading}</svelte:element>
								</div>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['carousel__lead-column', has(heading) && so_o?.leadColumn]}>
							<p data-so-text={so_text?.('lead')} class={['carousel__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			{/if}
			{#if has(shown)}
				<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
					{#each slides ?? [] as item (item.id)}
						{#if shown.includes(item)}
							{@const mode = action(item)}
							<li class={['carousel__slide', mode === 'link' && 'carousel__slide--linked', so_o?.slide, so_oi?.[item.id]?.slide]}>
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'slides']}>
									<figure class={['carousel__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
										{#if has(item.image)}
											<div class="carousel__frame">
												<SoImage
													image={mode === 'image' ? thumbnail(item.image) : item.image}
													sizes="auto, 100vw"
													class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
												/>
											</div>
										{:else}
											<div class="carousel__plate">{@render contour()}</div>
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
			{:else if so_editing}
				<p class="carousel__empty">Add a picture or a caption to start the strip.</p>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.carousel {
		--carousel-muted: var(--so-color-muted);
		--carousel-gap: var(--so-space-md);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.carousel:where(.carousel--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.carousel:where(.carousel--tone-inverse) {
		--carousel-muted: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.carousel__empty {
		padding: var(--so-space-md);
		border: 1px dashed currentColor;
		color: var(--carousel-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	.carousel__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.carousel__intro {
		--carousel-heading-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44rem;
	}

	.carousel__heading-column {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-inline-size: 0;
	}
	.carousel__heading-cell,
	.carousel__lead-column {
		min-inline-size: 0;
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
		text-wrap: balance;
	}
	.carousel__lead {
		max-width: 36rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--carousel-muted);
	}

	/* The strip: most of a slide on phones with the next peeking in, two on tablets, three from desktop. */
	:where(.carousel__inner) :global(.carousel__track) {
		display: flex;
		gap: var(--carousel-gap);
		list-style: none;
		margin: 0;
		padding: 0;
		counter-reset: slide;
	}
	/* The controls sit under the strip, ruled off from it, with the count at the start and the steps at the end. */
	:where(.carousel__inner) :global(.so-carousel__controls) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.carousel__slide {
		width: 100%;
		counter-increment: slide;
	}
	@media screen and (scripting: enabled) {
		@container (width < 42rem) {
			:where(.carousel--peek) .carousel__slide {
				width: 82%;
			}
		}
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
		margin: 0;
	}
	.carousel__frame {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.carousel__figure) :global(.carousel__image),
	.carousel__plate {
		display: block;
		width: 100%;
		aspect-ratio: var(--carousel-shape, 3 / 2);
		object-fit: cover;
	}
	:where(.carousel--fit) :global(.carousel__image) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	/* A slide with no picture: the plate keeps the shape, with faint contour lines in the text's own ink. */
	.carousel__plate {
		position: relative;
		overflow: clip;
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.carousel__plate) :global(.carousel__contour) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.carousel__caption {
		display: flex;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--carousel-muted);
	}
	/* The slide's number, in tabular figures; it is a mark for the eye, so it is read as nothing. */
	:where(.carousel--numbered) .carousel__caption::before {
		content: counter(slide, decimal-leading-zero) / '';
		flex: none;
		font-variant-numeric: tabular-nums;
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-text);
	}
	:where(.carousel--tone-inverse) .carousel__caption::before {
		color: var(--so-color-on-inverse);
	}

	@container (min-width: 42rem) {
		.carousel__slide {
			width: calc((100% - var(--carousel-gap)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
		:where(.carousel--layout-one-column) :global(.carousel__image),
		:where(.carousel--layout-one-column) .carousel__plate {
			aspect-ratio: var(--carousel-shape, 2 / 1);
		}
	}
	@container (min-width: 58rem) {
		:where(.carousel__inner) :global(.carousel__track) {
			--carousel-gap: var(--so-grid-gutter);
		}
		.carousel__slide {
			width: calc((100% - 2 * var(--carousel-gap)) / 3);
		}
		:where(.carousel--layout-two-columns) .carousel__slide {
			width: calc((100% - var(--carousel-gap)) / 2);
		}
		:where(.carousel--layout-one-column) .carousel__slide {
			width: 100%;
		}
		/* Heading at the start, supporting text at the end, level with the heading's last line. */
		.carousel__intro:where(.carousel__intro--split) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--carousel-heading-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			max-width: none;
		}
		.carousel__heading-column:where(.carousel__intro:where(.carousel__intro--split) > *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-column: 1;
			grid-template-rows: auto auto;
		}
		.carousel__lead-column:where(.carousel__intro:where(.carousel__intro--split) > *) {
			grid-column: 2;
			grid-row: 1;
			align-self: end;
		}
		:where(.carousel__intro--split) .carousel__eyebrow {
			margin-block-end: var(--so-space-sm);
		}
	}
	:where(.carousel__slide--linked) .carousel__caption {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}
	@media (hover: hover) {
		:where(.carousel__slide--linked:hover) .carousel__caption {
			text-decoration-color: currentColor;
		}
	}
</style>
