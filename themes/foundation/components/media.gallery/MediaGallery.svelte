<script>
	/**
	 * Gallery: pictures in a grid, each with an optional caption. Two, three or four pictures hang as a composed wall, the
	 * first (and the last of four) in the theme's wide coloured surround; more than that are an even grid. A picture can open full size in the page's image
	 * viewer (one viewer for the whole gallery, stepping from picture to picture), follow a link, or do nothing.
	 * With the Settle in image entrance, each picture settles in the first time it scrolls into view, the ones that
	 * come into view together one after another (the site's entrances: one still on screen as the page opens, a
	 * printout, a page without scripts and a visitor who asks for reduced motion simply show it).
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Recent projects',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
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
	// On the site, a picture not chosen yet is left out; the editor keeps its empty frame to fill.
	const shown = $derived((images ?? []).filter((item) => item.image?.src || so_text));
	const notes = $derived(shown.length ? [] : (images ?? []).filter((item) => has(item.caption)));
	/** Two or four pictures, which three columns would leave a row short of; they sit two to a row, one wide and one narrow. */
	const paired = $derived(shown.length === 2 || shown.length === 4);
	/** Three pictures, which two columns would leave a row short of: one large beside the other two, one over the other. */
	const trio = $derived(shown.length === 3);
	const sizes = $derived(
		paired || trio ? '(min-width: 1024px) 700px, (min-width: 768px) 60vw, 100vw' : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'
	);
	/** The large picture of three stands taller than it is wide, so a wide photo in it is cropped from a wider copy. */
	const leadSizes = '(min-width: 1024px) 1200px, 110vw';
	/** Where a picture's link goes, when it has one to go to. */
	const hrefOf = (item) => (item.action === 'link' ? item.link?.href : '');
	// Chromium names a link by nothing inside a figure, so a figure that a link wraps is presentational.
	const wrapped = (item) => !!hrefOf(item) || (item.action === 'image' && !!item.image?.src);
	const words = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
	/** What a chosen picture says of itself. */
	const altOf = (item) => (item.image?.src && !item.image.decorative ? words(item.image.alt) : '');
	/** A caption that only repeats the picture's words is left out of the link's name, so it is said once (the editor, which types into it, keeps it). */
	const repeats = (item) => wrapped(item) && !!altOf(item) && altOf(item) === words(item.caption);
	/** With neither words for the picture nor a caption, a page link is named by where it goes. */
	const unnamed = (item) => !!hrefOf(item) && !altOf(item) && !words(item.caption);
</script>

{#if hasIntro || shown.length || notes.length}
	<section class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['gallery__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['gallery__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if shown.length}
				<ul class={['gallery__grid', paired && 'gallery__grid--paired', trio && 'gallery__grid--trio', so_o?.grid]}>
					{#each images as item (item.id)}
						{#if item.image?.src || so_text}
							<li class="gallery__item">
								<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
									<figure role={wrapped(item) ? 'presentation' : undefined} class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
										<!-- A picture that opens full size shows a smaller copy here, so the full one loads only when opened. -->
										<div class={['gallery__frame', so_o?.frame]}>
											<SoImage
												image={item.action === 'image' ? thumbnail(item.image) : item.image}
												sizes={trio && item === shown[0] ? leadSizes : sizes}
												class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
												data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
												data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
											/>
										</div>
										{#if has(item.caption)}<figcaption aria-hidden={!so_text && repeats(item) ? 'true' : undefined} data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
										{#if unnamed(item)}<span class="so-visually-hidden">{hrefOf(item)}</span>{/if}
									</figure>
								</SoAction>
							</li>
						{/if}
					{/each}
				</ul>
			{:else if notes.length}
				<ul class="gallery__notes">
					{#each notes as item (item.id)}<li class="gallery__note">{item.caption}</li>{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.gallery {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.gallery:where(.gallery--tone-muted) {
		--gallery-mat: var(--so-color-mat-soft, var(--so-color-mat, var(--so-color-surface-alt)));
		background: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.gallery__lead {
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

	/* One column on phones, two on tablets, three from desktop; three pictures are a row of three from tablets, and two or four stay in two columns. */
	/* Its split is how many of twelve columns the large picture takes beside the smaller ones, in a set of two to four. */
	.gallery__grid {
		--gallery-split: 7;
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-lg);
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	/* The box around each picture: one made taller than its picture's shape is filled by it. */
	.gallery__frame {
		display: grid;
	}
	:where(.gallery__figure) :global(.gallery__image) {
		min-height: 100%;
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* The wall's framed pictures: the first of a few, and the last of four. */
	:where(.gallery__grid--trio .gallery__item:first-child, .gallery__grid--paired .gallery__item:is(:first-child, :nth-child(4))) .gallery__frame {
		padding: var(--so-space-mat, var(--so-space-lg));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--gallery-mat, var(--so-color-mat, var(--so-color-surface-alt)));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
	}
	/* The full-size badge keeps to the picture's corner, not the surround's. */
	:where(.gallery__grid--trio .gallery__item:first-child, .gallery__grid--paired .gallery__item:is(:first-child, :nth-child(4))) :global(.so-action--image)::after {
		inset-block-start: calc(var(--so-space-mat, var(--so-space-lg)) + 0.875rem);
		inset-inline-end: calc(var(--so-space-mat, var(--so-space-lg)) + 0.875rem);
	}
	.gallery__caption {
		font-family: var(--so-text-small-family);
		font-size: calc((var(--so-text-small-size) + var(--so-text-body-size)) / 2);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		max-width: 34em;
		color: color-mix(in srgb, var(--so-color-text) 86%, transparent);
	}

	:where(.gallery--tone-inverse) .gallery__lead,
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* From tablets three pictures hang as one large and two small: the large one the height of the other two together. */
	@media (min-width: 768px) {
		.gallery__grid:where(.gallery__grid--trio) {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--gallery-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto auto;
		}
		:where(.gallery__grid--trio) .gallery__item:where(:first-child) {
			grid-row: 1 / span 2;
			display: grid;
		}
		:where(.gallery__grid--trio .gallery__item:first-child) > :global(.so-action) {
			display: grid;
		}
		:where(.gallery__grid--trio .gallery__item:first-child) .gallery__frame {
			flex: 1 1 auto;
			display: grid;
			min-height: 0;
		}
		/* The large picture fills the height the small ones set, and sets none itself. */
		:where(.gallery__grid--trio .gallery__item:first-child .gallery__frame) :global(.gallery__image) {
			min-height: 100%;
			aspect-ratio: auto;
			contain: size;
		}
	}
	@media (min-width: 1024px) {
		.gallery__lead {
			margin-block-start: var(--so-space-md);
		}
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.gallery__grid:where(.gallery__grid--trio, .gallery__grid--paired) {
			gap: var(--so-space-xl);
		}
		.gallery__grid:where(.gallery__grid--trio) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--gallery-split) / 12) minmax(0, 1fr);
		}
		/* Two or four pictures: a wide and a narrow to a row, the rows turned about, every picture in a row one height. */
		.gallery__grid:where(.gallery__grid--paired) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.gallery__grid--paired) .gallery__item {
			grid-column: span calc(12 - var(--gallery-split));
		}
		:where(.gallery__grid--paired) .gallery__item:where(:first-child, :nth-child(4)) {
			grid-column: span var(--gallery-split);
		}
		:where(.gallery__grid--paired) .gallery__frame {
			display: grid;
			min-height: clamp(22rem, 37vw, 30rem);
		}
		:where(.gallery__grid--paired .gallery__frame) :global(.gallery__image) {
			min-height: 100%;
			aspect-ratio: auto;
			contain: size;
		}
	}

	/* With no pictures, what their captions say stands as a ruled list. */
	.gallery__notes {
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
	}
	.gallery__note {
		max-width: 44rem;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	@media (min-width: 768px) {
		.gallery__notes {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
		}
	}
</style>
