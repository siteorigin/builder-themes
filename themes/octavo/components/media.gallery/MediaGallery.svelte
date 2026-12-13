<script>
	/**
	 * A contact sheet, large words or a sequence of numbered plates.
	 * The one strong move: every picture is cut to the same 3:2 and hangs from a small sans caption, in a grid that
	 * fills as many columns as the width allows, with square corners and nothing laid over the picture. What a click
	 * does is the runtime Action's: open it full size in the page's image viewer (one viewer for the whole gallery,
	 * stepping from picture to picture, which loads the full-size file only then, so the list shows a smaller copy),
	 * follow its link, or nothing. As Words the caption is the point and the picture says what it means: two or
	 * three to a row on every screen, the words large under each. With the Settle in entrance each picture is marked for the site's entrances.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Photo essay',
		heading = 'Mill Road, one winter',
		headingLevel = 'h2',
		lead = 'Six photographs from the stop, taken on Friday mornings between December and February.',
		images,
		imageShape = 'landscape',
		showWholeImage = false,
		showNumbers = false,
		so_eager = false,
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_layout = 'grid',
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
	const settle = $derived(imageEntrance === 'settle');
	const visible = (item) => has(item.image) || has(item.caption) || so_editing;
	const photos = $derived(Array.isArray(images) ? images.filter(visible) : []);
	const firstPicture = $derived(photos.find((item) => has(item.image)));
	// An image-only link needs a name. Never publish an empty anchor.
	const action = (item) => item.action === 'link' &&
		(!has(item.link) || (!has(item.caption) && (item.image?.decorative || (!has(item.image?.alt) && !has(item.image?.fallbackAlt)))))
		? 'none' : item.action;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || photos.length || so_editing}
	<section
		class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--shape-${imageShape}`, showWholeImage && 'gallery--whole', showNumbers && 'gallery--numbered', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['gallery__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['gallery__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if photos.length}
				<ul role="list" class={['gallery__grid', so_o?.grid]}>
					{#each images as item (item.id)}
						{#if visible(item)}
							{@const mode = action(item)}
							<li class="gallery__item">
								<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
									<figure class={['gallery__figure', !has(item.image) && !so_editing && 'gallery__figure--text', so_o?.item, so_oi?.[item.id]?.item]}>
										{#if has(item.image) || so_editing}
											<div class="gallery__frame">
												<SoImage
													image={mode === 'image' ? thumbnail(item.image) : item.image}
													eager={so_eager && item === firstPicture}
													sizes={photos.length === 1 || variant_layout === 'plates' ? '100vw' : '(min-width: 64rem) 42vw, 100vw'}
													class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
													data-appear={settle ? 'settle' : undefined}
													data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
												/>
											</div>
										{/if}
										{#if has(item.caption)}
											<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
										{/if}
									</figure>
								</SoAction>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery {
		container-type: inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: a kicker, a plain sans heading and a serif deck, from the start edge. */
	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-inline-size: 40em;
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.gallery__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}

	/* As many columns as fit at a comfortable width: one on a phone, two on a tablet, three or four on a desktop. */
	.gallery__grid {
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: plate;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.gallery__item {
		counter-increment: plate;
		min-inline-size: 0;
	}
	.gallery__figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.gallery__figure) :global(.gallery__image) {
		display: block;
		block-size: auto;
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.gallery__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: inherit;
	}

	/* Words: two to a row on a phone and three on a desktop, each caption as large as its column lets it be. */
	.gallery__grid:where(.gallery--layout-words .gallery__grid) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-md);
	}
	.gallery__caption:where(.gallery--layout-words .gallery__caption) {
		font-family: var(--so-text-h2-family);
		font-size: clamp(var(--so-text-small-size), 6.2cqi, var(--so-text-h2-size));
		font-weight: var(--so-text-h2-weight);
		line-height: 1.05;
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
		text-wrap: balance;
	}
	.gallery__caption:where(.gallery--layout-words .gallery__item:focus-within .gallery__caption) {
		text-decoration: underline;
		text-decoration-thickness: 0.08em;
		text-underline-offset: 0.14em;
	}
	@media (hover: hover) {
		.gallery__caption:where(.gallery--layout-words .gallery__item:has(:global(a:hover)) .gallery__caption) {
			text-decoration: underline;
			text-decoration-thickness: 0.08em;
			text-underline-offset: 0.14em;
		}
	}
	@container (min-width: 48rem) {
		.gallery__grid:where(.gallery--layout-words .gallery__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-xl) var(--so-space-lg);
		}
		.gallery__caption:where(.gallery--layout-words .gallery__caption) {
			font-size: min(calc(var(--so-text-h2-size) * 1.15), 3.4cqi);
		}
	}

	/* The cue that a picture opens full size: smaller and square here, in the corner, never over what the picture shows. */
	:where(.gallery__item) :global(.so-action--image)::after {
		inset-block-start: var(--so-space-xs);
		inset-inline-end: var(--so-space-xs);
		inline-size: 1.75rem;
		block-size: 1.75rem;
		border-radius: var(--so-radius-sm);
		background-size: 0.9rem;
	}

	.gallery__grid:where(.gallery--layout-plates *),
	.gallery__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container (min-width: 48rem) {
		:where(.gallery--layout-plates) .gallery__figure:where(:has(.gallery__frame + .gallery__caption)) {
			display: grid;
			grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		/* Keep the cue over the image, clear of the note in the second column. */
		:where(.gallery--layout-plates .gallery__item) :global(.so-action--image)::after {
			inset-inline-start: var(--so-space-xs);
			inset-inline-end: auto;
		}
		:where(.gallery--layout-plates) .gallery__caption {
			border-block-start: 1px solid currentColor;
			padding-block-start: var(--so-space-sm);
			font-size: var(--so-text-body-size);
		}
		:where(.gallery--layout-grid) .gallery__grid:where(:has(> :only-child)) {
			max-inline-size: 46rem;
		}
	}

	.gallery__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.gallery--shape-portrait) :global(.gallery__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.gallery--shape-book) :global(.gallery__image) {
		aspect-ratio: 2 / 3;
	}
	:where(.gallery--shape-square) :global(.gallery__image) {
		aspect-ratio: 1;
	}
	:where(.gallery--shape-wide) :global(.gallery__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.gallery--shape-original) :global(.gallery__image) {
		aspect-ratio: auto;
	}
	:where(.gallery--whole) :global(.gallery__image) {
		object-fit: contain;
	}
	:where(.gallery__figure--text) .gallery__caption {
		min-block-size: 2.75rem;
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-sm);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		color: inherit;
	}
	:where(.gallery--numbered, .gallery__figure--text) .gallery__caption::before {
		content: counter(plate, decimal-leading-zero) '  /  ';
		content: counter(plate, decimal-leading-zero) '  /  ' / '';
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		white-space: pre-wrap;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(:global(.so-action:not(.so-action--image))) .gallery__caption {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.18em;
	}
</style>
