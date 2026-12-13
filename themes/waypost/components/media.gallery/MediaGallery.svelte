<script>
	/**
	 * Gallery, drawn as a detail sequence: the first picture is the large one (3:2) and the rest follow as a ruled
	 * mosaic of 4:3 pictures, each under a hairline with its caption beneath. The mosaic adapts to how many pictures
	 * there are: one is a panorama, two sit side by side as an even pair at one 3:2 shape (stacked on a phone), and from
	 * three the rest share rows of two, three or four. From desktop, with three or more pictures, the intro takes the
	 * rail beside the large one. Pictures without an image are left out, and no empty frame is ever drawn: with none,
	 * only a page title or a place to add pictures in Edit remains. The even grid lets visitors narrow a larger set
	 * down by category. Only visible photographs take part in the viewer.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 */
	import { onMount } from 'svelte';
	import { filterCategories, filterKey, has, thumbnail } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		images = [],
		columns = 'three',
		filterByCategory = true,
		showCaptions = true,
		fitPictures = false,
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_layout = 'rail',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	/** Only pictures that have an image: an empty frame is never drawn. */
	const photos = $derived((images ?? []).filter((item) => has(item.image)));

	// With no picture to show, a heading over nothing is left out too, unless it is the page's own title.
	const standing = $derived(has(photos) || so_editing || (has(heading) && headingLevel === 'h1'));

	/**
	 * The mosaic's shape from the picture count: `solo` (one panorama), `pair` (two at one shape, side by side) or
	 * `many` (the large picture, then the others in rows of two to four, shared out as evenly as they go).
	 */
	const shape = $derived(variant_layout === 'grid' ? 'grid' : photos.length <= 1 ? 'solo' : photos.length === 2 ? 'pair' : 'many');

	/** The twelfths each picture after the first spans on desktop: rows of four at most, the rows as even as they can be. */
	const spans = $derived.by(() => {
		if (shape !== 'many') return [];
		const rest = photos.length - 1;
		if (rest < 2) return [];
		const rows = Math.ceil(rest / 4);
		const small = Math.floor(rest / rows);
		const extra = rest % rows;
		return Array.from({ length: rows }, (_, i) => small + (i < extra ? 1 : 0)).flatMap((count) => Array(count).fill(12 / count));
	});
	/** The list's rows on desktop: the large picture's, then the rows of the rest (the intro shares the first). */
	const listRows = $derived(1 + Math.ceil((photos.length - 1) / 4));
	const oddEnd = $derived((photos.length - 1) % 2 === 1);

	const itemClass = (i) => shape === 'grid' ? [] : [
		i === 0 ? 'gallery__item--lead' : shape === 'pair' ? 'gallery__item--side' : `gallery__item--span-${spans[i - 1]}`,
		shape === 'many' && i === photos.length - 1 && oddEnd && 'gallery__item--odd-end'
	];

	function action(item) {
		const named = has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
		return item.action === 'link' && !(named && has(item.link)) ? 'none' : item.action;
	}

	// Keep the whole list in the document for print and restore a visitor's choice on Back.
	const text = visitorText();
	let ready = $state(false);
	let chosen = $state(null);
	onMount(() => { ready = true; });
	const categories = $derived(variant_layout === 'grid' && filterByCategory ? filterCategories(photos, 'category') : []);
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((entry) => entry.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? photos.length : photos.filter((item) => filterKey(item.category) === active).length);
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => { chosen = typeof saved.category === 'string' ? saved.category : null; }
		});
	}
</script>

{#if standing}
	<section
		class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--shape-${shape}`,
			shape === 'grid' && `gallery--columns-${columns}`, fitPictures && 'gallery--fit', !has(photos) && 'gallery--bare', hasIntro && 'gallery--intro', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['gallery__wrap', so_o?.wrap]}>
			<div class={['gallery__inner', so_o?.container]}>
				{#if hasIntro}
					<div class="gallery__intro-cell">
						<div class={['gallery__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					</div>
				{/if}
				{#if has(photos)}
					{#if filtering}
						<div class="gallery__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
							<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
							{#each categories as category (category.key)}
								<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
							{/each}
							<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
						</div>
					{/if}
					<ul class={['gallery__grid', shape === 'grid' && shown === 1 && 'gallery__grid--single', so_o?.grid]} style:--gallery-rows={shape === 'many' ? listRows : undefined}>
						{#each images ?? [] as item (item.id)}
							{#if photos.includes(item)}
								{@const i = photos.indexOf(item)}
								{@const mode = action(item)}
								<li class={['gallery__item', ...itemClass(i), mode === 'link' && 'gallery__item--linked',
									active !== null && filterKey(item.category) !== active && 'so-state-off', so_o?.tile, so_oi?.[item.id]?.tile]}>
									<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
										<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
											<div class="gallery__frame">
												<SoImage
													image={mode === 'image' ? thumbnail(item.image) : item.image}
													sizes="auto, 100vw"
													class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
													data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
													data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
												/>
											</div>
											{#if has(item.caption)}
												<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', !showCaptions && 'so-visually-hidden', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
											{/if}
										</figure>
									</SoAction>
								</li>
							{/if}
						{/each}
					</ul>
				{:else if so_editing}
					<!-- In Edit only: a gallery with no pictures yet keeps a place to click, so pictures can be added. -->
					<p class="gallery__empty">Add pictures to show the gallery.</p>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.gallery__empty {
		margin: 0;
		padding: var(--so-space-xl);
		border: 1px dashed var(--so-color-border);
		color: var(--gallery-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	/* Each tone paints its ground from the core tokens, and the muted words of the section follow it. */
	.gallery {
		--gallery-muted: var(--so-color-muted);
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.gallery:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		--gallery-muted: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__wrap {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The panel takes its outside edges from the section. All other layouts follow the chosen content width. */
	:where(.gallery--layout-grid, .gallery--layout-rail) .gallery__wrap {
		container-type: inline-size;
	}
	.gallery__inner {
		--gallery-rail-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}

	.gallery__intro-cell {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44rem;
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
		text-wrap: balance;
	}
	.gallery__lead {
		max-width: 36rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--gallery-muted);
	}

	/* On a phone the large picture runs the width and the rest follow two by two (a last odd one takes the row). */
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-lg);
	}
	.gallery__item {
		grid-column: span 6;
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.gallery__item:where(.gallery__item--lead, .gallery__item--side, .gallery__item--odd-end) {
		grid-column: 1 / -1;
	}
	@container (min-width: 42rem) {
		.gallery__item:where(.gallery__item--odd-end) {
			grid-column: span 6;
		}
	}
	.gallery__item:where(.gallery__item--lead) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.gallery__frame {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	/* The picture keeps its shape: 3:2 for the large one, 4:3 for the others, wider for one that stands alone. */
	:where(.gallery__figure) :global(.gallery__image) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.gallery--fit) :global(.gallery__image) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	/* A pair is two pictures at one shape, the large picture's, so neither leaves a gap beside the other. */
	:where(.gallery__item--lead, .gallery__item--side) :global(.gallery__image) {
		aspect-ratio: 3 / 2;
	}
	/* On a phone a last odd picture takes the whole row, so it takes the large picture's shape too. */
	@container (width < 42rem) {
		:where(.gallery__item--odd-end) :global(.gallery__image) {
			aspect-ratio: 3 / 2;
		}
	}
	.gallery__caption {
		max-width: 100%;
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--gallery-muted);
	}

	@container (min-width: 42rem) {
		.gallery__item:where(.gallery__item--span-4) {
			grid-column: span 4;
		}
		.gallery__item:where(.gallery__item--span-3, .gallery__item--span-6) {
			grid-column: span 6;
		}
		:where(.gallery--shape-solo) :global(.gallery__image) {
			aspect-ratio: 2 / 1;
		}
	}

	@container (min-width: 58rem) {
		.gallery__grid {
			row-gap: var(--so-space-xl);
		}
		.gallery__item:where(.gallery__item--span-3) {
			grid-column: span 3;
		}
		/* Two pictures side by side as an even pair, the same shape and height: with nothing above it to rule off, the
		   second drops its rule. */
		:where(.gallery--shape-pair) .gallery__item--lead {
			grid-column: span 6;
		}
		:where(.gallery--shape-pair) .gallery__item--side {
			grid-column: span 6;
			padding-block-start: 0;
			border-block-start: 0;
		}
	}
	/* Three or more with an intro: the intro takes the rail beside the large picture, level with the list's first row.
	   The list spans the section and lays its rows on the section's own (a subgrid, as many as the list has rows), so
	   the intro and the large picture share the first row and a tall intro makes that row taller rather than running
	   into the next. The large picture starts after the rail; the intro sits over the list's empty first columns (above
	   it in the stack, so it stays selectable). Without subgrid the intro stays above the list. */
	@container (min-width: 58rem) {
		@supports (grid-template-rows: subgrid) {
			:where(.gallery--shape-many.gallery--intro) .gallery__inner {
				grid-template-columns: repeat(12, minmax(0, 1fr));
				column-gap: var(--so-grid-gutter);
			}
			:where(.gallery--shape-many.gallery--intro) .gallery__intro-cell {
				grid-column: 1 / span var(--gallery-rail-share);
				grid-row: 1;
				position: relative;
				z-index: 1;
				align-self: start;
			}
			:where(.gallery--shape-many.gallery--intro) .gallery__intro {
				padding-inline-end: var(--so-space-lg);
			}
			:where(.gallery--shape-many.gallery--intro) .gallery__grid {
				grid-column: 1 / -1;
				grid-row: 1 / span var(--gallery-rows);
				grid-template-rows: subgrid;
			}
			:where(.gallery--shape-many.gallery--intro) .gallery__item--lead {
				grid-column: calc(var(--gallery-rail-share) + 1) / -1;
			}
		}
	}
	@container (min-width: 58rem) {
		:where(.gallery--shape-many:not(.gallery--intro) .gallery__item--lead) :global(.gallery__image) {
			aspect-ratio: 2 / 1;
		}
	}

	@container (width < 17rem) {
		.gallery__item {
			grid-column: 1 / -1;
		}
	}
	/* Equal tiles stay in source order when a filter changes. */
	@container (min-width: 42rem) {
		:where(.gallery--columns-three) .gallery__item,
		:where(.gallery--columns-four) .gallery__item {
			grid-column: span 4;
		}
	}
	@container (min-width: 58rem) {
		:where(.gallery--columns-four) .gallery__item {
			grid-column: span 3;
		}
	}

	@media screen {
		:where(.gallery__grid--single) .gallery__item {
			grid-column: 1 / -1;
		}
		@container (min-width: 42rem) {
			:where(.gallery__grid--single) :global(.gallery__image) {
				aspect-ratio: 2 / 1;
			}
		}
	}
	.gallery__filter {
		display: none;
		margin-block-end: 0;
	}
	@media screen {
		:global(:where(.so-js)) .gallery__filter {
			display: flex;
		}
	}
	.gallery__filter :where(button) {
		max-inline-size: 100%;
		min-block-size: 44px;
		white-space: normal;
		overflow-wrap: anywhere;
	}

	/* Panel: the heading stands on the site's introduction colour, out to the window's edge, joined to the large picture:
	   above it on a phone, beside it from a desktop up. The rest of the pictures follow on the page. */
	.gallery:where(.gallery--layout-panel.gallery--intro) {
		--gallery-bleed: calc(var(--so-container-gutter) + max(0px, (100cqw - var(--so-container-content)) / 2));
		padding-block-start: 0;
	}
	.gallery__inner:where(.gallery--layout-panel.gallery--intro *) {
		row-gap: 0;
	}
	.gallery__intro-cell:where(.gallery--layout-panel *) {
		margin-inline: calc(-1 * var(--gallery-bleed));
	}
	.gallery__intro:where(.gallery--layout-panel *) {
		max-width: none;
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		padding-inline: var(--gallery-bleed);
		background: var(--so-color-intro, var(--so-color-surface-alt));
		color: var(--so-color-intro-text, var(--so-color-text));
		--gallery-muted: currentColor;
	}
	/* A title with no pictures under it is the whole band, so nothing of the page's ground is left hanging below it. */
	.gallery:where(.gallery--layout-panel.gallery--intro.gallery--bare) {
		padding-block-end: 0;
	}
	.gallery__eyebrow:where(.gallery--layout-panel *) {
		color: currentColor;
	}
	.gallery__heading:where(.gallery--layout-panel *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.gallery__item:where(.gallery--layout-panel.gallery--intro .gallery__item--lead) {
		margin-inline: calc(-1 * var(--gallery-bleed));
	}
	:where(.gallery--layout-panel.gallery--intro .gallery__item--lead) .gallery__caption {
		padding-inline: var(--gallery-bleed);
	}
	:where(.gallery--layout-panel.gallery--intro .gallery__item--lead) .gallery__frame {
		border-radius: 0;
	}
	@container (min-width: 58rem) {
		/* A pair starts under the title. Bleeding the first picture here would cover its neighbour. */
		:where(.gallery--layout-panel.gallery--shape-pair.gallery--intro) .gallery__item--lead {
			margin-inline: 0;
		}
		:where(.gallery--layout-panel.gallery--shape-pair.gallery--intro) .gallery__caption {
			padding-inline: 0;
		}
		:where(.gallery--layout-panel.gallery--shape-pair.gallery--intro) .gallery__frame {
			border-radius: var(--so-radius-sm);
		}
		@supports (grid-template-rows: subgrid) {
			:where(.gallery--layout-panel.gallery--shape-many.gallery--intro) .gallery__intro-cell {
				align-self: stretch;
				margin-inline: calc(-1 * var(--gallery-bleed)) 0;
			}
			:where(.gallery--layout-panel.gallery--shape-many.gallery--intro) .gallery__intro {
				flex: auto;
				padding-block: var(--so-space-2xl);
				padding-inline: var(--gallery-bleed) var(--so-space-lg);
			}
			:where(.gallery--layout-panel.gallery--shape-many.gallery--intro) .gallery__item--lead {
				margin-inline: calc(-1 * var(--so-grid-gutter)) calc(-1 * var(--gallery-bleed));
			}
			:where(.gallery--layout-panel.gallery--shape-many.gallery--intro .gallery__item--lead) .gallery__caption {
				padding-inline: var(--so-space-lg);
			}
			.gallery__heading:where(.gallery--layout-panel *) {
				font-size: calc(var(--so-text-display-size) * 0.82);
			}
		}
	}
	:where(.gallery__item--linked) .gallery__caption {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}
	@media (hover: hover) {
		:where(.gallery__item--linked:hover) .gallery__caption {
			text-decoration-color: currentColor;
		}
	}
</style>
