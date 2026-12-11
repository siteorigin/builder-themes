<script>
	/**
	 * Gallery: the pictures of one body of work, each followed by its caption (never shown on hover alone).
	 *
	 * Layout is the way they are hung: a plain grid, a sequence (the first picture on a row of its own at its own
	 * proportions, the rest in pairs, each caption directly under its picture) or staggered (large and small pictures placed asymmetrically on twelve columns). Fit is how a
	 * picture sits in its slot: cropped to a fixed ratio, or contained so artwork and plans show whole on a quiet
	 * ground (in a sequence, at their own proportions). Every picture keeps its ratio, so nothing moves as files load.
	 *
	 * What a click does is the runtime Action's: open the picture in the page's image viewer (a native dialog with a
	 * labelled Close button, arrow keys through the gallery, focus back on the picture that opened it), follow the
	 * picture's link, or nothing. With the Settle in entrance each picture comes in the first time it scrolls into
	 * view, the ones that arrive together one after another.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_layout = 'staggered',
		variant_fit = 'crop',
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
	// Whether a picture is upright, from the dimensions the runtime gives it; unknown counts as not.
	const tall = (image) => Number(image?.height) > Number(image?.width) && Number(image?.width) > 0;
	// Its width over its height, so a picture held to the screen's height is sized from the full file, not from the
	// smaller copy a lightbox picture shows in the page.
	const ratio = (image) => (Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : undefined);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With a title and a lead, the lead takes the second half of the row; alone it starts the row.
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
	// What the picture needs to know about the width it is drawn at, by layout.
	const sizes = $derived(
		variant_layout === 'sequence'
			? '100vw'
			: variant_layout === 'grid'
				? '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
				: '(min-width: 1024px) 58vw, (min-width: 768px) 60vw, 100vw'
	);
</script>

<section
	class={[
		'gallery',
		'so-section',
		`gallery--tone-${variant_tone}`,
		`gallery--layout-${variant_layout}`,
		`gallery--fit-${variant_fit}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', split && 'gallery__intro--split', has(eyebrow) && 'gallery__intro--eyebrow', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images as item (item.id)}
					<!-- A picture taller than it is wide is marked, so a sequence can pair it rather than give it a row alone. -->
					<li class={['gallery__item', tall(item.image) && 'gallery__item--tall']} style:--gallery-own={ratio(item.image)}>
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
								<!-- A picture that opens full size shows a smaller copy here, so the full one loads only when opened. -->
								<SoImage
									image={item.action === 'image' ? thumbnail(item.image) : item.image}
									{sizes}
									class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
									data-appear={settle ? 'settle' : undefined}
									data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
								/>
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) {
		/* The quiet ink on the dark ground: mixed from the inverse ink, so captions and labels keep their contrast. */
		--gallery-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* In a column of Mullion's split the split owns the band, and sets --nested-band to 0 so this section adds none. */
	.gallery {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.gallery--tone-inverse) .gallery__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--gallery-quiet, var(--so-color-muted));
	}
	.gallery__heading {
		max-width: 22ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.gallery__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--gallery-quiet, var(--so-color-muted));
	}

	/* The pictures: a list, one column on a phone. */
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gallery__item {
		min-width: 0;
	}
	/* The link an action draws wraps the figure; the figure keeps the caption inside it. */
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}

	/* The slot: a fixed ratio, so nothing shifts as files load. Crop fills it; contain shows the work whole. */
	:where(.gallery__figure) :global(.gallery__image) {
		aspect-ratio: var(--gallery-ratio, 3 / 2);
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: var(--so-radius-sm);
	}
	:where(.gallery--fit-contain .gallery__figure) :global(.gallery__image) {
		object-fit: contain;
		background: var(--so-color-surface-alt);
	}
	/* In a sequence a picture on a row of its own (the opening one, or a last one left without a partner), and every
	   whole work, shows at its own proportions with no painted slot around it. A landscape fills its row edge to edge,
	   on the grid; an upright picture or a whole work is held to the screen's height and as wide as that makes it, so
	   a tall print is not pillarboxed into a landscape frame. Only pictures in pairs after a cropped opening share
	   one ratio. */
	:where(.gallery--layout-sequence .gallery__item:first-child, .gallery--layout-sequence:not(:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item:nth-child(even):last-child, .gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child)) .gallery__item:nth-child(odd):last-child:not(:first-child), .gallery--layout-sequence.gallery--fit-contain .gallery__item) :global(.gallery__image) {
		aspect-ratio: auto;
		width: 100%;
		height: auto;
		background: none;
	}
	:where(.gallery--layout-sequence .gallery__item--tall:first-child, .gallery--layout-sequence:not(:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item--tall:nth-child(even):last-child, .gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child)) .gallery__item--tall:nth-child(odd):last-child:not(:first-child), .gallery--layout-sequence.gallery--fit-contain .gallery__item--tall) :global(.gallery__image) {
		aspect-ratio: var(--gallery-own, auto);
		width: min(100%, calc(min(80vh, 52rem) * var(--gallery-own, 1)));
		max-height: min(80vh, 52rem);
	}
	:where(.gallery--layout-sequence .gallery__item--tall:first-child, .gallery--layout-sequence:not(:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item--tall:nth-child(even):last-child, .gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child)) .gallery__item--tall:nth-child(odd):last-child:not(:first-child), .gallery--layout-sequence.gallery--fit-contain .gallery__item--tall) .gallery__figure {
		align-items: start;
	}
	/* The link or button around such a picture is as wide as the picture, so its badge sits on the picture's corner. */
	:where(.gallery--layout-sequence .gallery__item--tall:first-child, .gallery--layout-sequence:not(:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item--tall:nth-child(even):last-child, .gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child)) .gallery__item--tall:nth-child(odd):last-child:not(:first-child), .gallery--layout-sequence.gallery--fit-contain .gallery__item--tall) > :global(.so-action--image) {
		display: block;
		width: fit-content;
		max-width: 100%;
	}
	:where(.gallery--fit-contain.gallery--tone-muted .gallery__figure) :global(.gallery__image) {
		background: var(--so-color-background);
	}
	:where(.gallery--fit-contain.gallery--tone-inverse .gallery__figure) :global(.gallery__image) {
		background: color-mix(in srgb, currentColor 8%, transparent);
	}

	.gallery__caption {
		max-width: 60ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--gallery-quiet, var(--so-color-muted));
	}

	/* Staggered on a phone: the pictures alternate in width, every other one set in from the start. */
	:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(even)) {
		--gallery-ratio: 4 / 5;
		width: 72%;
		justify-self: end;
	}

	/* A picture that opens or links lowers its tone under a pointer; nothing moves. */
	@media (hover: hover) {
		:where(.gallery__item > :global(a):hover) :global(.gallery__image) {
			filter: brightness(0.92);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.gallery__figure) :global(.gallery__image) {
			transition: filter 200ms ease;
		}
	}

	@media (min-width: 768px) {
		.gallery__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		/* Grid: two across on a tablet. */
		:where(.gallery--layout-grid) .gallery__item {
			grid-column: span 6;
		}
		/* Staggered on a tablet: large and small pictures alternate, the small ones pushed to the far side. */
		:where(.gallery--layout-staggered) .gallery__item {
			grid-column: 1 / span 7;
			align-self: end;
		}
		:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(even)) {
			--gallery-ratio: 4 / 5;
			width: auto;
			grid-column: 8 / -1;
			justify-self: stretch;
		}
		/* Sequence on a tablet: the picture, then its caption beneath. */
		:where(.gallery--layout-sequence) .gallery__item {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 1024px) {
		.gallery__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.gallery__eyebrow,
		.gallery__heading {
			grid-column: 1 / span 5;
		}
		.gallery__lead {
			grid-column: 1 / span 6;
		}
		:where(.gallery__intro--split) .gallery__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.gallery__intro--eyebrow) .gallery__lead {
			grid-row: 1 / span 2;
		}

		/* Grid: three across. */
		:where(.gallery--layout-grid) .gallery__item {
			grid-column: span 4;
		}

		/* Staggered: a four-picture rhythm of large and small, set on twelve columns. */
		:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(4n + 1)) {
			--gallery-ratio: 3 / 2;
			grid-column: 1 / span 7;
		}
		:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(4n + 2)) {
			grid-column: 9 / span 4;
		}
		:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(4n + 3)) {
			--gallery-ratio: 4 / 5;
			grid-column: 2 / span 4;
		}
		:where(.gallery--layout-staggered) .gallery__item:where(:nth-child(4n + 4)) {
			--gallery-ratio: 3 / 2;
			grid-column: 7 / span 6;
		}

		/* Sequence: the first picture on a row of its own, then the rest in pairs, each caption directly under its
		   picture. A last picture left without a partner takes the whole row too, so no row ends half empty. */
		:where(.gallery--layout-sequence) .gallery__grid {
			align-items: start;
		}
		:where(.gallery--layout-sequence) .gallery__item {
			grid-column: span 6;
		}
		:where(.gallery--layout-sequence) .gallery__item:where(:first-child, :nth-child(even):last-child) {
			grid-column: 1 / -1;
		}
		/* An upright opening picture takes five columns and the next picture the other seven, at the top, so a
		   portrait never leaves half a row empty beside it; the pairs after it shift by one. */
		:where(.gallery--layout-sequence) .gallery__item:where(.gallery__item--tall:first-child:not(:last-child)) {
			grid-column: span 5;
		}
		/* Paired, the upright opener fills its five columns: the pair reads as one spread, a gutter apart. */
		:where(.gallery--layout-sequence .gallery__item--tall:first-child:not(:last-child)) :global(.gallery__image) {
			width: 100%;
			max-height: none;
		}
		:where(.gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item:where(:nth-child(even):last-child) {
			grid-column: span 6;
		}
		:where(.gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item:where(:nth-child(2)) {
			grid-column: span 7;
		}
		:where(.gallery--layout-sequence:has(.gallery__item--tall:first-child:not(:last-child))) .gallery__item:where(:nth-child(odd):last-child:not(:first-child)) {
			grid-column: 1 / -1;
		}
	}
</style>
