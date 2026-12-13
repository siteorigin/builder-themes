<script>
	/**
	 * A wall of job photographs, with the option to lead with the most important one. Captions stay outside the crop.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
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
		variant_layout = 'default',
		variant_shape = 'landscape',
		showWhole = false,
		numbered = false,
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
	const settle = $derived(imageEntrance === 'settle');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A row whose picture is missing (a site made without sample pictures, or one not chosen yet) is left out, so a
	// caption such as "Before: …" never stands under an empty box. In the editor's Edit mode every row shows, its empty
	// picture as the placeholder to fill.
	// A picture whose description was left empty is described by its caption ("Before: …"), so a screen reader still
	// hears which state it shows.
	const shown = $derived(so_editing ? (images ?? []) : (images ?? []).filter((item) => has(item.image)));
</script>

<!-- With no picture to show, a published page leaves the section out rather than show a heading over nothing; the
     editor keeps it, so its heading and the pictures to fill stay in reach. -->
{#if has(shown) || so_editing}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--shape-${variant_shape}`, showWhole && 'gallery--whole', so_o?.root, className]}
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
		{#if has(shown)}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const photo = item.image && !has(item.image.alt) && has(item.caption) ? { ...item.image, alt: item.caption } : item.image}
						{@const labelled = has(item.caption) || (!photo?.decorative && has(photo?.alt))}
						<li class="gallery__item">
							<SoAction mode={item.action === 'link' && !labelled && !so_editing ? 'none' : item.action} link={item.link} image={photo} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class="gallery__frame">
										<SoImage
											image={item.action === 'image' ? thumbnail(photo) : photo}
											sizes="auto, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={settle ? 'settle' : undefined}
											data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if numbered || has(item.caption)}
										<figcaption class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
											{#if numbered}<span class="gallery__number" aria-hidden="true" data-number={String(shown.indexOf(item) + 1).padStart(2, '0')}></span>{/if}
											{#if has(item.caption)}<span data-so-text={so_text?.('images.caption', item.id)}>{item.caption}</span>{/if}
										</figcaption>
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
{/if}

<style>
	/*
	 * Purlin's gallery: a wall of real work. Pictures cropped to 3:2 and squared, tight 12 px gutters, two across on a phone and
	 * three from tablet, a small caption under a picture only when it has one. No cards, no overlays.
	 */
	:where(.gallery--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.gallery--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.gallery--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.gallery) {
		--gallery-rule: var(--so-color-border);
		--gallery-quiet: var(--so-color-muted);
		--gallery-field: var(--so-color-surface);
	}
	.gallery {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.gallery--tone-inverse) {
		--gallery-rule: color-mix(in srgb, currentColor 26%, transparent);
		--gallery-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--gallery-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.gallery__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.gallery__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.gallery__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.gallery__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.gallery__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.gallery__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--gallery-quiet); text-wrap: pretty; }

	/* Tight gutters and 3:2 crops: a wall of real work, two across on a phone, three from tablet. */
	.gallery__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-sm); margin: 0; padding: 0; list-style: none; }
	.gallery__item { min-width: 0; }
	:where(.gallery__item) > :global(a) { display: block; width: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; }
	.gallery__figure { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--so-space-xs); margin: 0; }
	.gallery__frame { min-width: 0; overflow: hidden; border-radius: var(--so-radius-sm); background: var(--gallery-field); }
	:where(.gallery--shape-square) { --picture-ratio: 1; }
	:where(.gallery--shape-portrait) { --picture-ratio: 4 / 5; }
	:where(.gallery--shape-wide) { --picture-ratio: 16 / 9; }
	:where(.gallery--whole) { --picture-fit: contain; }
	:where(.gallery__frame) :global(.gallery__image) { display: block; width: 100%; aspect-ratio: var(--picture-ratio, 3 / 2); object-fit: var(--picture-fit, cover); }
	.gallery__number::before { content: attr(data-number); }
	.gallery__number { flex: none; font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); font-variant-numeric: tabular-nums; }
	:where(.gallery__figure) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.gallery__caption { display: flex; align-items: baseline; gap: var(--so-space-xs); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--gallery-quiet); text-wrap: pretty; }
	/* A pair's captions say which picture is which, so they read as labels. */
	.gallery__caption:where(.gallery__item:first-child:nth-last-child(2) *, .gallery__item:nth-child(2):last-child *) { font-size: var(--so-text-body-size); font-weight: var(--so-text-h3-weight); color: inherit; }
	/* A pair (a before and an after) is two pictures to compare, not a wall: on a narrow phone each takes the width. */
	@container (max-width: 479.98px) {
		.gallery__grid:where(:has(> :last-child:nth-child(2))) { grid-template-columns: minmax(0, 1fr); gap: var(--so-space-md); }
	}
	/* With an odd number the first picture spans the narrow row. */
	@container (max-width: 767.98px) {
		.gallery__item:where(:first-child:nth-last-child(odd):not(:only-child)) { grid-column: 1 / -1; }
		:where(.gallery__item:first-child:nth-last-child(odd):not(:only-child)) :global(.gallery__image) { aspect-ratio: var(--picture-ratio, 2 / 1); }
	}
	@container (min-width: 768px) {
		.gallery__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		/* Two pictures (a before and an after) or four share the width in pairs rather than leaving a third column
		   empty. */
		.gallery__grid:where(:has(> :last-child:nth-child(2)), :has(> :last-child:nth-child(4))) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-md); }
	}
	/* A large first picture: two columns and two rows of the wall, the rest fitted round it. */
	@container (min-width: 768px) {
		:where(.gallery--layout-lead) .gallery__grid:where(:has(> :nth-child(3))) { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--so-space-sm); }
		:where(.gallery--layout-lead) .gallery__item:where(:first-child:not(:nth-last-child(-n + 2))) { grid-column: span 2; grid-row: span 2; }
	}
	@container (min-width: 768px) {
		/* Four: the first across the wall, three under it. Five: two by two and four beside. No picture is left alone. */
		:where(.gallery--layout-lead) .gallery__item:where(:first-child:nth-last-child(4)) { grid-column: 1 / -1; grid-row: auto; }
		:where(.gallery--layout-lead .gallery__item:first-child:nth-last-child(4)) :global(.gallery__image) { aspect-ratio: var(--picture-ratio, 2 / 1); }
		:where(.gallery--layout-lead) .gallery__grid:where(:has(> :nth-child(5):last-child)) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@container (max-width: 767.98px) {
		:where(.gallery--layout-lead) .gallery__item:where(:first-child, :last-child:nth-child(even)) { grid-column: 1 / -1; }
		:where(.gallery--layout-lead .gallery__item:last-child:nth-child(even)) :global(.gallery__image) { aspect-ratio: var(--picture-ratio, 2 / 1); }
	}
	/* When the first photo stands beside two rows, include their gap and caption heights. */
	@container (min-width: 768px) {
		:where(.gallery--layout-lead) .gallery__item:where(:first-child:nth-last-child(n+3):not(:nth-last-child(4))) { display: grid; }
		:where(.gallery--layout-lead .gallery__item:first-child:nth-last-child(n+3):not(:nth-last-child(4))) .gallery__figure { height: 100%; grid-template-rows: minmax(0, 1fr) auto; }
		:where(.gallery--layout-lead .gallery__item:first-child:nth-last-child(n+3):not(:nth-last-child(4))) :global(.gallery__image) { height: 100%; }
	}
	@container (min-width: 60rem) {
		:where(.gallery--layout-compact) .gallery__grid:where(:has(> :nth-child(4))) { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--so-space-xs); }
	}
	@media (hover: hover) {
		:where(.gallery__item :global(a:hover)) .gallery__caption { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	/* One picture takes the width rather than half of it, up to a size it can be looked at (52rem), from the start edge.
	   It follows the column rules above so it holds at every width. */
	.gallery__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 52rem); }
	@media (forced-colors: active) { .gallery__eyebrow::before { background: Highlight; } }
</style>
