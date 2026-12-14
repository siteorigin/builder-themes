<script>
	/** A sequence of prints, with its count, keys and buttons supplied by the site.
	 * An empty mount stays editable on the canvas. Only pictures count towards the published set.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoCarousel from '../runtime/Carousel.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		slides = [],
		imageEntrance = 'none',
		numbered = false,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_crop = 'landscape',
		variant_mount = 'plain',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const shown = (item) => has(item.image?.src) || so_editing;
	const count = $derived((slides ?? []).filter(shown).length);
	const empty = $derived(!hasIntro && !count && !so_editing);

	// A page link needs words of its own. The image viewer supplies a localised
	// name for opening the full image and takes the caption from the figure.
	const named = (item) => has(item.caption) || (!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));
	const action = (item) => {
		if (!has(item.image?.src)) return 'none';
		if (item.action === 'image') return 'image';
		return item.action !== 'none' && has(item.link) && named(item) ? 'link' : 'none';
	};
</script>

<section
	class={[
		'carousel', !empty && 'so-section', `carousel--tone-${variant_tone}`, `carousel--layout-${variant_layout}`,
		`carousel--crop-${variant_crop}`, `carousel--mount-${variant_mount}`, numbered && 'carousel--numbered',
		so_o?.root, className
	]}
	hidden={empty}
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
		{#if count}
			<SoCarousel class="carousel__track" aria-label={has(heading) ? heading : undefined}>
				{#each slides as item (item.id)}
					{#if shown(item)}
						{@const mode = action(item)}
						<li class={['carousel__slide', so_o?.slide, so_oi?.[item.id]?.slide]}>
							<SoAction {mode} link={item.link} image={item.image} group={[uid, 'prints']}>
								<figure class={['carousel__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<div class="carousel__frame">
										<SoImage
											image={mode === 'image' ? thumbnail(item.image) : item.image}
											fallbackAlt={item.image?.fallbackAlt}
											sizes="auto, 100vw"
											class={['carousel__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if numbered || has(item.caption) || has(item.credit)}
										<figcaption class="carousel__legend">
											{#if has(item.caption)}
												<span data-so-text={so_text?.('slides.caption', item.id)} class={['carousel__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</span>
											{/if}
											{#if has(item.credit)}
												{#if has(item.caption)}<span class="so-visually-hidden"> · </span>{/if}
												<span data-so-text={so_text?.('slides.credit', item.id)} class={['carousel__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</span>
											{/if}
										</figcaption>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</SoCarousel>
		{:else if so_editing}
			<p class="carousel__empty">Choose pictures from Assets to fill this carousel.</p>
		{/if}
	</div>
</section>

<style>
	:where(.carousel) {
		--carousel-mark: var(--so-color-brand);
		--carousel-quiet: var(--so-color-muted);
		--carousel-rule: var(--so-color-border);
	}
	:where(.carousel--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.carousel--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--carousel-mark: var(--so-color-accent);
		--carousel-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--carousel-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.carousel) {
		--carousel-mat: var(--so-color-surface-alt);
	}
	:where(.carousel--tone-muted) {
		--carousel-mat: var(--so-color-background);
	}
	:where(.carousel--tone-inverse) {
		--carousel-mat: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.carousel {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
	}
	.carousel__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: prints / inline-size;
		counter-reset: plate;
		--carousel-mount: 100;
		--carousel-gap-scale: 100;
	}
	.carousel__empty {
		padding: var(--so-space-xl);
		border: 1px dashed var(--carousel-rule);
		color: var(--carousel-quiet);
		text-align: center;
	}
	.carousel__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.carousel__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--carousel-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.carousel__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.carousel__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.carousel__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	.carousel__slide {
		counter-increment: plate;
		min-width: 0;
		break-inside: avoid;
	}
	:where(.carousel__slide) :global(.so-action) {
		height: 100%;
	}
	.carousel__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		height: 100%;
		margin: 0;
	}
	:where(.carousel--mount-mat) .carousel__figure {
		padding: calc(var(--so-space-sm) * var(--carousel-mount) / 100);
		border-radius: var(--so-radius-sm);
		background-color: var(--carousel-mat);
	}
	.carousel__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
		background-color: var(--carousel-mat);
	}
	:where(.carousel__frame) :global(.carousel__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.carousel--crop-portrait) :global(.carousel__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.carousel--crop-square) :global(.carousel__image) {
		aspect-ratio: 1;
	}
	:where(.carousel--crop-whole) :global(.carousel__image) {
		object-fit: contain;
	}
	.carousel__legend {
		position: relative;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-sm);
		color: var(--carousel-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.carousel--numbered) .carousel__legend {
		position: relative;
		grid-template-columns: max-content minmax(0, 1fr);
	}
	:where(.carousel--numbered) .carousel__legend::before {
		content: counter(plate, decimal-leading-zero);
		content: counter(plate, decimal-leading-zero) / '';
		color: var(--carousel-mark);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	.carousel__caption,
	.carousel__credit {
		grid-column: -2 / -1;
		max-width: 38em;
		white-space: pre-line;
	}
	.carousel__credit {
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.carousel__slide) :global(.so-action--image)::after {
		inset-block-start: var(--so-space-md);
		inset-inline-end: var(--so-space-md);
		border-radius: var(--so-radius-sm);
	}
	:where(.carousel__slide) :where(:global(a.so-action:not(.so-action--image))) .carousel__caption {
		color: var(--carousel-mark);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-skip-ink: auto;
	}
	/* The arrow is a box of its own, so the caption's underline stays on the words. It counts no width, so it keeps
	   to the last word's line, and draws in the room the caption keeps at its end. */
	:where(.carousel__slide) :where(:global(a.so-action:not(.so-action--image))) .carousel__caption {
		padding-inline-end: 1.25em;
	}
	:where(.carousel__slide) :where(:global(a.so-action:not(.so-action--image))) .carousel__caption::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
	}
	:where(.carousel__slide:dir(rtl)) :where(:global(a.so-action:not(.so-action--image))) .carousel__caption::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		.carousel__figure:where(:global(.so-action:hover) > *) {
			outline: 1px solid var(--carousel-mark);
			outline-offset: -1px;
		}
	}

	/* Show the start of the next print within reach of a thumb. A lone slide
	   keeps the full measure, and a pair never leaves a third slot empty. */
	:where(.carousel__inner) :global(.so-carousel) {
		gap: var(--so-space-md);
	}
	:where(.carousel__inner) :global(.carousel__track) {
		--carousel-count: 1.22;
		--carousel-gutter: min(8%, calc(var(--so-grid-gutter) * var(--carousel-gap-scale) / 100));
		gap: var(--carousel-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.carousel__slide {
		flex: 0 0 calc((100% - (var(--carousel-count) - 1) * var(--carousel-gutter)) / var(--carousel-count));
	}
	.carousel__slide:where(:only-child),
	:where(.carousel--layout-one-column) .carousel__slide {
		--carousel-count: 1;
	}
	:where(.carousel--layout-one-column.carousel--crop-landscape) :global(.carousel__image),
	:where(.carousel--crop-landscape .carousel__slide:only-child) :global(.carousel__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.carousel--crop-portrait .carousel__slide:only-child) .carousel__figure,
	:where(.carousel--layout-one-column.carousel--crop-portrait) .carousel__figure {
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.carousel__inner) :global(.so-carousel__controls) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--carousel-rule);
	}
	:where(.carousel__inner) :global(.so-carousel__status) {
		color: var(--carousel-quiet);
	}
	:where(.carousel__inner) :global(.so-carousel__step) {
		min-width: 44px;
		min-height: 44px;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 58%, transparent);
	}
	@container prints (min-width: 37rem) {
		:where(.carousel__inner) :global(.carousel__track) {
			--carousel-count: 2;
		}
	}
	@container prints (min-width: 57rem) {
		:where(.carousel--layout-default) :global(.carousel__track:where(:has(> :nth-child(3)))) {
			--carousel-count: 3;
		}
	}
	@media print {
		.carousel__slide {
			flex-basis: 100%;
		}
	}

</style>
