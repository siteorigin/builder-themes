<script>
	/**
	 * Broadsheet's gallery, shown as a gallery shows works: every picture whole, never cropped, centred on a mat of the
	 * same shape for every picture, with its caption in the label face under the mat (REVIEW.md D51). By default the first picture
	 * takes the row on a wider mat; the rest stand two across on a tablet and three from desktop, so the rows stay level
	 * and the captions line up whatever shapes the pictures are. A grid whose columns the author set keeps every picture
	 * to one cell of it. The kicker, headline and italic standfirst stand over the pictures on their start edge. A picture
	 * that links carries a mark after its caption, across for a page of this site and up and out for an address
	 * elsewhere, and a picture that opens or links turns its caption to the red on hover.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another; a visitor who asks for reduced motion
	 * simply sees them. A mat with no picture keeps its place: the picture is the item, not an extra.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Eleven nights on the Orchard Street bridge',
		headingLevel = 'h2',
		lead = 'Mara Lindqvist photographed the crew who rebuilt the bridge’s east span between midnight and six, while the city slept and the buses waited at the barrier.',
		images = [
			{ id: 'plate-1', image: { assetId: null, alt: '' }, caption: 'The east span at one in the morning, its deck boards lifted for the first time since 1987.', action: 'image', link: { type: 'none', target: '' } },
			{ id: 'plate-2', image: { assetId: null, alt: '' }, caption: 'Welders from the city’s bridge crew take their break on the footway.', action: 'image', link: { type: 'none', target: '' } },
			{ id: 'plate-3', image: { assetId: null, alt: '' }, caption: 'The last night bus, held at the barrier while the crew clears a lane.', action: 'image', link: { type: 'none', target: '' } },
			{ id: 'plate-4', image: { assetId: null, alt: '' }, caption: 'Replacement rivets, counted out by hand before each shift.', action: 'image', link: { type: 'none', target: '' } },
			{ id: 'plate-5', image: { assetId: null, alt: '' }, caption: 'The tide turning under the west pier at four.', action: 'image', link: { type: 'none', target: '' } },
			{ id: 'plate-6', image: { assetId: null, alt: '' }, caption: 'First light on the eleventh night, and the first crossing on the new deck.', action: 'image', link: { type: 'none', target: '' } }
		],
		imageEntrance = 'none',
		matShape = 'landscape',
		variant_layout = 'lead',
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
	const settle = $derived(imageEntrance === 'settle');
	const leading = $derived(variant_layout === 'lead');
	const remaining = $derived((images?.length ?? 0) - (leading ? 1 : 0));
	// Keep a pair on the same row. Give one picture the whole measure.
	const single = $derived(variant_layout === 'single' || remaining <= 1);
	const pairs = $derived(variant_layout === 'pairs' || remaining === 2);
	function sizesFor(index) {
		// A grid the author styled may have columns of any width, so the browser is told the most.
		if (styled(so_o?.grid)) return '100vw';
		if (single || (leading && index === 0)) return '(min-width: 1280px) 1120px, (min-width: 600px) 90vw, 85vw';
		if (pairs) return '(min-width: 1280px) 560px, (min-width: 600px) 46vw, 85vw';
		return '(min-width: 1280px) 340px, (min-width: 1024px) 28vw, (min-width: 600px) 42vw, 85vw';
	}
	/**
	 * Where a picture that follows its link goes, in words, shown where the caption would be on a picture that has none, so
	 * the link says where it leads: the address without its scheme, or the page's path on this site.
	 */
	function destination(item) {
		if (item.action !== 'link' || has(item.caption)) return '';
		const href = typeof item.link?.href === 'string' ? item.link.href.trim() : '';
		if (!/^(https?:|mailto:|tel:|#|\/)/i.test(href)) return '';
		return href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/i, '').replace(/\/$/, '') || href;
	}
	// A picture whose link resolves carries a mark after its caption: across for a page of this site, up and out for an
	// address elsewhere.
	function linkMark(item) {
		if (item.action !== 'link' || !has(item.link)) return '';
		return /^(?:#|\/(?!\/))/.test(String(item.link.href).trim()) ? 'gallery__figure--link' : 'gallery__figure--outbound';
	}
	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

<section
	hidden={!hasHead && !has(images)}
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--mat-${matShape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasHead}
			<div class="gallery__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul role="list" class={['gallery__grid', single && 'gallery__grid--single', pairs && 'gallery__grid--pairs', so_o?.grid]}>
				{#each images as item, index (item.id)}
					{@const where = destination(item)}
					<li class={['gallery__item', index === 0 && leading && 'gallery__item--lead']}>
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure class={['gallery__figure', linkMark(item), so_o?.item, so_oi?.[item.id]?.item]}>
								<!-- A picture that opens full size shows a smaller copy here, so the full one loads only when opened. -->
								<div class={['gallery__mat', so_o?.mat, so_oi?.[item.id]?.mat]}>
									<SoImage
										image={item.action === 'image' ? thumbnail(item.image) : item.image}
										sizes={sizesFor(index)}
										class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
										data-appear={settle ? 'settle' : undefined}
										data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
									/>
								</div>
								{#if has(item.caption) || where || has(item.credit)}
									<figcaption class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
										{#if has(item.caption)}
											<span data-so-text={so_text?.('images.caption', item.id)}>{item.caption}</span>
										{:else if where}
											<bdi>{where}</bdi>
										{/if}
										{#if has(item.credit)}
											{#if has(item.caption) || where}{' · '}{/if}<span data-so-text={so_text?.('images.credit', item.id)} class={['gallery__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</span>
										{/if}
									</figcaption>
								{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.gallery {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.gallery:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__inner {
		container: gallery / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The heading group, on the start edge, the pictures `space.xl` below, under the item tier (`space.2xl`), so the
	   heading reads as the pictures' own (REVIEW.md D1). */
	.gallery__head {
		margin-block-end: var(--so-space-xl);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.gallery__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.gallery__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The pictures: one column on a phone, two on a tablet, three from desktop, rows parted by more space than columns. */
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gallery__item {
		min-width: 0;
	}
	.gallery__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	/* The mat: one shape for every picture, a tint of the section's ink so it reads on every ground, the picture whole
	   and centred inside it (REVIEW.md D51). */
	.gallery__mat {
		display: grid;
		--gallery-inset: 100;
		place-items: center;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		overflow: clip;
		aspect-ratio: 4 / 3;
		padding: min(10%, calc(var(--so-space-lg) * var(--gallery-inset) / 100));
		border-radius: var(--so-radius-md);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
	}
	:where(.gallery--mat-square) .gallery__mat {
		--gallery-shape: 1;
		aspect-ratio: var(--gallery-shape);
	}
	:where(.gallery--mat-portrait) .gallery__mat {
		--gallery-shape: 4 / 5;
		aspect-ratio: var(--gallery-shape);
	}
	:where(.gallery--mat-wide) .gallery__mat {
		--gallery-shape: 16 / 9;
		aspect-ratio: var(--gallery-shape);
	}
	:where(.gallery__mat) :global(.gallery__image) {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		object-fit: contain;
	}
	:where(.gallery__mat) :global(.gallery__image:where(:not(.so-img--placeholder))) {
		display: block;
	}
	.gallery__caption {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.gallery__credit {
		font-style: italic;
	}
	/* A picture that links says so after its caption: across for a page of this site, up and out for elsewhere. */
	.gallery__caption:where(.gallery__figure--link *)::after {
		content: '\2002\2192' / '';
	}
	.gallery__caption:where(.gallery__figure--outbound *)::after {
		content: '\2002\2197' / '';
	}
	.gallery__caption:where(.gallery__figure--link:dir(rtl) *)::after {
		content: '\2002\2190' / '';
	}
	.gallery__caption:where(.gallery__figure--outbound:dir(rtl) *)::after {
		content: '\2002\2196' / '';
	}

	/* A picture that opens or links: its caption turns to the red while the pointer is on it. */
	@media (hover: hover) {
		.gallery__caption:where(:global(a:hover) *) {
			color: var(--so-color-brand);
		}
		.gallery__caption:where(:global(.gallery--tone-inverse a:hover) *) {
			color: var(--so-color-accent);
		}
	}

	/*
	 * In Broadsheet's own columns the first picture takes the row. Where the author sets the columns, the Builder clears
	 * `--_so-grid-cap` on the grid's items, at that size alone: everything worked out from it here then has no value, and
	 * the first picture keeps to one cell on the same mat as the rest. Any other style of the grid, such as its gap,
	 * leaves it set.
	 */
	.gallery__item:where(.gallery__item--lead) {
		--_so-grid-cap: 1;
		grid-column: 1 / calc(-1 * var(--_so-grid-cap));
	}

	@container gallery (min-width: 34rem) {
		.gallery__grid:where(:not(.gallery__grid--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Across the row, the first picture's mat is wider, so a picture of any shape stands large without filling the
		   screen. */
		.gallery__item:where(.gallery__item--lead) {
			--gallery-lead-shape: calc(var(--_so-grid-cap) * 16 / 9);
			--gallery-lead-room: calc(var(--_so-grid-cap) * var(--so-space-xl));
		}
		.gallery__mat:where(.gallery__item--lead *) {
			aspect-ratio: var(--gallery-lead-shape, var(--gallery-shape, 4 / 3));
			padding: min(10%, calc(var(--gallery-lead-room, var(--so-space-lg)) * var(--gallery-inset) / 100));
		}
	}
	@container gallery (min-width: 58rem) {
		.gallery__grid:where(:not(.gallery__grid--pairs, .gallery__grid--single)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.gallery__grid {
			row-gap: var(--so-space-2xl);
			column-gap: var(--so-space-xl);
		}
	}
</style>
