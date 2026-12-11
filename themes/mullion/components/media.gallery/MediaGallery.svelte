<script>
	/**
	 * Gallery: the pictures of one body of work, each followed by its caption (never shown on hover alone).
	 *
	 * Layout is the way they are hung: a plain grid, a sequence (one large picture a row, its caption in the margin
	 * beside it) or staggered (large and small pictures placed asymmetrically on twelve columns). Fit is how a
	 * picture sits in its slot: cropped to a fixed ratio, or contained so artwork and plans show whole on a quiet
	 * ground. Every picture has a fixed slot, so nothing moves as the files load.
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With a title and a lead, the lead takes the second half of the row; alone it starts the row.
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
	// What the picture needs to know about the width it is drawn at, by layout.
	const sizes = $derived(
		variant_layout === 'sequence'
			? '(min-width: 1024px) 66vw, 100vw'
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
					<li class="gallery__item">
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
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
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
		color: var(--so-color-muted);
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
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow,
	:where(.gallery--tone-inverse) .gallery__lead,
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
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
		color: var(--so-color-muted);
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

		/* Sequence: one large picture a row with its caption in the margin beside it, alternating sides. */
		:where(.gallery--layout-sequence) .gallery__figure {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			align-items: end;
		}
		:where(.gallery--layout-sequence .gallery__figure) :global(.gallery__image) {
			grid-column: 1 / span 8;
			grid-row: 1;
		}
		:where(.gallery--layout-sequence) .gallery__caption {
			grid-column: 10 / -1;
			grid-row: 1;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.gallery--layout-sequence.gallery--tone-inverse) .gallery__caption {
			border-color: color-mix(in srgb, currentColor 24%, transparent);
		}
		:where(.gallery--layout-sequence .gallery__item:nth-child(even) .gallery__figure) :global(.gallery__image) {
			grid-column: 5 / -1;
		}
		:where(.gallery--layout-sequence .gallery__item:nth-child(even)) .gallery__caption {
			grid-column: 1 / span 3;
		}
	}
</style>
