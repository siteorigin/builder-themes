<script>
	/**
	 * Gallery: pictures on mixed shapes (or each as shot, whole) in a repeating run of wide and tall, each second one stepped down the page, with a
	 * caption under each: an index, then the words as a sentence. A picture can open full size in the page's image
	 * viewer (one viewer for the whole gallery, stepping from picture to picture), follow a link, or do nothing. With the Settle in image entrance,
	 * each picture settles in the first time it scrolls into view, the ones that come into view together one after
	 * another (a printout, a page without scripts and a visitor who asks for reduced motion simply show it). A slot with no
	 * picture is left out everywhere but the editor's Edit view, and a gallery with no picture at all leaves the page, so
	 * a site made without pictures, or a film whose stills are not ready, publishes no empty frames.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Recent projects',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_shape = 'mixed',
		variant_layout = 'paired',
		numbered = true,
		stepped = true,
		columns = 'auto',
		pictureLabel = 'View project',
		so_eager = false,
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
	/** The pictures shown: every slot while the owner edits, so an empty one can be filled; only the filled ones otherwise. */
	const shown = $derived(so_editing === true ? images : images.filter((item) => has(item.image)));
	// Keep complete rows for four or eight prints. A long sheet can use an extra column to avoid
	// leaving a single picture in its last row. An explicit choice never reserves an empty column.
	const across = $derived.by(() => {
		const count = shown.length;
		if (columns !== 'auto') return Math.min(count, Number(columns));
		if (count <= 2 || count === 4) return 2;
		if (count >= 7 && (count % 4 === 0 || (count % 3 === 1 && count % 4 !== 1))) return 4;
		return 3;
	});
	/**
	 * What a picture that opens full size shows here: its smaller copies, so the full one loads only when opened. One
	 * whose largest copy is still too small for a phone's frame (a 1024px original's is 480px) shows itself instead.
	 */
	const preview = (image) => {
		const small = thumbnail(image);
		const widest = Math.max(0, ...String(small?.srcset ?? '').split(', ').map((copy) => parseInt(copy.split(' ')[1], 10) || 0));
		return widest >= 800 ? small : image;
	};
	const sizes = (item) => {
		const last = item === shown.at(-1);
		if (shown.length === 1 || (variant_layout === 'paired' && last && shown.length % 2 === 1)) {
			return '(min-width: 1280px) 1200px, 100vw';
		}
		if (variant_layout === 'sheet') {
			const width = across === 4 ? '25vw' : across === 3 ? '33vw' : '50vw';
			return `auto, (min-width: 1180px) ${width}, (min-width: 640px) 50vw, 100vw`;
		}
		if (variant_layout === 'notes') return '(min-width: 1280px) 900px, (min-width: 768px) 75vw, 100vw';
		return '(min-width: 1280px) 800px, (min-width: 1024px) 66vw, (min-width: 768px) 50vw, 100vw';
	};
</script>

{#if has(shown) || so_editing === true}
<section
	class={[
		'gallery',
		'so-section',
		`gallery--tone-${variant_tone}`,
		`gallery--shape-${variant_shape}`,
		'gallery--' + variant_layout,
		variant_layout === 'paired' && stepped && 'gallery--stepped',
		!numbered && 'gallery--plain',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		{#if has(shown)}
			<ul role="list" class={['gallery__grid', so_o?.grid]} data-columns={variant_layout === 'sheet' ? across : undefined}>
				{#each images ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const linked = item.action === 'link' && has(item.link)}
						<li class="gallery__item">
							<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class="gallery__frame">
										<SoImage
											image={item.action === 'image' && shown.length !== 1 ? preview(item.image) : item.image}
											eager={so_eager && item === shown[0]}
											sizes={sizes(item)}
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
										{#if linked}
											<span class="gallery__link" aria-hidden="true"><SoIcon name="arrow-right" /></span>
											{#if !has(item.caption) && (item.image?.decorative || !has(item.image?.alt))}
												<span class="so-visually-hidden">{has(pictureLabel) ? pictureLabel : 'View project'} {shown.indexOf(item) + 1}</span>
											{/if}
										{/if}
									</div>
									{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.gallery {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.gallery:where(.gallery--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__inner {
		container: prints / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-3xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.gallery__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.gallery__eyebrow {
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
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.gallery__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: var(--so-color-on-inverse);
	}


	/* A masonry-like run of mixed shapes: pictures of different widths and ratios, a caption under each, every
	   second one stepped down. One column on phones (the even ones set in from the edge), two on tablets, and from
	   desktop the twelve columns of the site's grid in a repeating run of four: wide, tall, tall, wide. */
	.gallery__grid {
		--gallery-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		counter-reset: gallery;
	}
	.gallery__item {
		min-width: 0;
		counter-increment: gallery;
	}
	:where(.gallery--stepped) .gallery__item:where(:nth-child(even)) {
		padding-inline-start: var(--so-space-2xl);
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.gallery__frame {
		position: relative;
		overflow: clip;
		min-inline-size: 0;
	}
	:where(.gallery__frame) :global(.gallery__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.gallery--paired .gallery__item:nth-child(4n + 2), .gallery--paired .gallery__item:nth-child(4n + 3)) :global(.gallery__image) {
		aspect-ratio: 4 / 5;
	}
	@media (min-width: 1024px) {
		:where(.gallery--paired .gallery__item:last-child:nth-child(odd):not(:first-child)) :global(.gallery__image) {
			aspect-ratio: 2 / 1;
		}
	}
	/* As shot: every picture keeps its own shape, whole, for work whose framing is the point (a film's stills, a
	   poster); the run of wide and narrow columns and the stepped second picture still give it the gallery's rhythm. */
	:where(.gallery--shape-natural .gallery__figure) :global(.gallery__image) {
		aspect-ratio: auto;
		height: auto;
	}
	:where(.gallery--shape-square) :global(.gallery__image) {
		aspect-ratio: 1;
	}
	:where(.gallery--shape-wide) :global(.gallery__image) {
		aspect-ratio: 16 / 9;
	}
	/* Its place in the run as an index, then the caption as a sentence in the small text style, held to a readable
	   measure under a hairline that spans the picture. The numbers are the gallery's own and count whatever is added or
	   removed. */
	.gallery__caption {
		display: grid;
		grid-template-columns: max-content minmax(0, 34em);
		justify-content: start;
		align-items: baseline;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
		overflow-wrap: anywhere;
		color: var(--so-color-muted);
	}
	.gallery__caption::before {
		content: counter(gallery, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: inherit;
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		:where(.gallery--paired) .gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.gallery--stepped) .gallery__item:where(:nth-child(even)) {
			padding-inline-start: 0;
			margin-block-start: var(--so-space-3xl);
		}
	}
	@media (min-width: 1024px) {
		:where(.gallery--paired) .gallery__grid {
			--gallery-columns: max(2, var(--so-grid-columns));
			--gallery-wide: clamp(1, round(var(--gallery-columns) * var(--gallery-split) / 12, 1), var(--gallery-columns) - 1);
			--gallery-narrow: calc(var(--gallery-columns) - var(--gallery-wide));
			grid-template-columns: repeat(var(--gallery-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--gallery-columns));
		}
		:where(.gallery--paired) .gallery__item:where(:nth-child(4n + 1)) {
			grid-column: 1 / span var(--gallery-wide);
		}
		:where(.gallery--paired) .gallery__item:where(:nth-child(4n + 2)) {
			grid-column: calc(var(--gallery-wide) + 1) / -1;
		}
		:where(.gallery--paired) .gallery__item:where(:nth-child(4n + 3)) {
			grid-column: 1 / span var(--gallery-narrow);
		}
		:where(.gallery--paired) .gallery__item:where(:nth-child(4n + 4)) {
			grid-column: calc(var(--gallery-narrow) + 1) / -1;
		}
		/* An odd last picture has no partner, so it closes the run as a wide one; so does a picture on its own. */
		:where(.gallery--paired) .gallery__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	.gallery__item:where(:only-child) {
		grid-column: 1 / -1;
	}
	:where(.gallery--plain) .gallery__caption {
		grid-template-columns: minmax(0, 34em);
	}
	:where(.gallery--plain) .gallery__caption::before {
		content: none;
	}
	.gallery__link {
		position: absolute;
		inset-inline-end: var(--so-space-xs);
		inset-block-start: var(--so-space-xs);
		display: grid;
		place-items: center;
		inline-size: 2em;
		block-size: 2em;
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		pointer-events: none;
	}
	.gallery__link:where(:global([dir='rtl'] *)) {
		transform: scaleX(-1);
	}
	:where(.gallery__item:focus-within) .gallery__link {
		color: var(--so-color-inverse);
		background: var(--so-color-accent);
	}
	@media (hover: hover) {
		:where(.gallery__item:hover) .gallery__link {
			color: var(--so-color-inverse);
			background: var(--so-color-accent);
		}
	}
	/* Sheet keeps every picture on one trim. A run of notes puts each one beside its caption. */
	@container prints (min-width: 33rem) {
		:where(.gallery--sheet) .gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		/* The viewer's badge belongs on the photograph, never on the note beside it. */
		:where(.gallery--notes) .gallery__item:where(:nth-child(odd)) :global(:where(.so-action--image))::after {
			inset-inline-start: var(--so-space-xs);
			inset-inline-end: auto;
		}
		:where(.gallery--notes) .gallery__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.gallery--notes) .gallery__figure:where(:has(.gallery__caption)) {
			display: grid;
			grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
			align-items: start;
			gap: var(--so-grid-gutter);
		}
		:where(.gallery--notes .gallery__item:nth-child(even)) .gallery__figure:where(:has(.gallery__caption)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		}
		:where(.gallery--notes .gallery__item:nth-child(even)) .gallery__caption {
			grid-area: 1 / 1;
		}
		:where(.gallery--notes .gallery__item:nth-child(even)) .gallery__frame:where(:has(+ .gallery__caption)) {
			grid-area: 1 / 2;
		}
	}
	@container prints (min-width: 51rem) {
		.gallery__grid:where([data-columns='3'], [data-columns='4']:has(> :nth-child(5))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container prints (min-width: 64rem) {
		.gallery__grid:where([data-columns='4']) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media print {
		.gallery__item {
			break-inside: avoid;
		}
		.gallery__link {
			display: none;
		}
	}

	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. */
	@media (min-width: 768px) {
		.gallery__intro {
			--gallery-tracks: max(2, var(--so-grid-columns));
			--gallery-step: calc(round(down, var(--gallery-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--gallery-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--gallery-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.gallery__eyebrow:where(.gallery__intro > *),
		.gallery__heading:where(.gallery__intro > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.gallery__lead:where(.gallery__intro > *) {
			grid-column: var(--gallery-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
	}
	@media (min-width: 1024px) {
		.gallery__intro {
			--gallery-step: calc(round(down, var(--gallery-tracks) / 2, 1) + 1);
		}
		.gallery__heading:where(.gallery__intro > *) {
			grid-column: 1 / min(calc(var(--gallery-step) + 2), calc(var(--gallery-tracks) + 1));
		}
	}
</style>
