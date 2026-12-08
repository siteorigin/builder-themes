<script>
	/**
	 * Broadsheet's gallery, a picture essay in plates: every picture cropped square-cornered at 3:2, numbered in small caps
	 * ("Plate 3") with its caption in the label face beneath the number. Plate 1 opens the essay on its own row, across
	 * the measure on a phone and tablet and across two parts of three from desktop, its number and caption in a start rail
	 * beside it; the plates that follow it make a numbered grid under it, two across on a tablet and three from desktop,
	 * set in from the start on a phone. The kicker, headline and italic standfirst stand over the plates on their start
	 * edge. A grid whose columns the author set keeps every plate to one cell of it. The
	 * number is the plate's place in the gallery, drawn by the stylesheet, so it never reaches the image viewer's caption
	 * or a screen reader's reading of it. A picture that opens or links turns its number and caption to the red on hover.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another; a visitor who asks for reduced motion
	 * simply sees them. A plate with no picture keeps its frame: the picture is the plate, not an extra.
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
	// How wide each plate is drawn. Plate 1 leads: the measure below desktop, two parts of three from it. The plates
	// after it, counted from plate 2, make rows of three from desktop; four of them make two pairs, two left on the last
	// row share it as a pair, and one left alone there takes the row with its picture two-thirds wide. On a tablet a last
	// one left alone on its row takes the row.
	const count = $derived(Array.isArray(images) ? images.length : 0);
	function sizesFor(index) {
		// A grid whose columns the author set: its plates' widths are the author's, so the browser is told the most.
		if (so_o?.grid) return '100vw';
		if (index === 0) return '(min-width: 1280px) 800px, (min-width: 1024px) 64vw, 100vw';
		const rest = count - 1;
		const last = index === count - 1;
		const pair = rest === 4 || (rest % 3 === 2 && index >= count - 2);
		const desktop = pair
			? '(min-width: 1280px) 600px, (min-width: 1024px) 47vw'
			: last && rest % 3 === 1
				? '(min-width: 1280px) 800px, (min-width: 1024px) 64vw'
				: '(min-width: 1280px) 400px, (min-width: 1024px) 31vw';
		return `${desktop}, ${last && rest % 2 === 1 ? '(min-width: 600px) 100vw' : '(min-width: 600px) 47vw'}, 90vw`;
	}
	/**
	 * Where a plate that follows its link goes, in words, shown where the caption would be on a plate that has none, so
	 * the link says where it leads: the address without its scheme, or the page's path on this site.
	 */
	function destination(item) {
		if (item.action !== 'link' || has(item.caption)) return '';
		const href = typeof item.link?.href === 'string' ? item.link.href.trim() : '';
		if (!/^(https?:|mailto:|tel:|\/)/i.test(href)) return '';
		return href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/i, '').replace(/\/$/, '') || href;
	}
	// A plate whose link resolves carries a mark beside its number: across for a page of this site, up and out for an
	// address elsewhere.
	function linkMark(item) {
		if (item.action !== 'link' || !has(item.link)) return '';
		return /^\/(?!\/)/.test(String(item.link.href).trim()) ? 'gallery__figure--link' : 'gallery__figure--outbound';
	}
	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="gallery__inner">
		{#if hasHead}
			<div class="gallery__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class="gallery__heading">{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="gallery__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul class={['gallery__grid', !so_o?.grid && 'gallery__grid--auto', so_o?.grid]}>
				{#each images as item, index (item.id)}
					<li class="gallery__item">
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure class={['gallery__figure', linkMark(item), so_o?.item, so_oi?.[item.id]?.item]}>
								<!-- A picture that opens full size shows a smaller copy here, so the full one loads only when opened. -->
								<SoImage
									image={item.action === 'image' ? thumbnail(item.image) : item.image}
									sizes={sizesFor(index)}
									class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
									data-appear={settle ? 'settle' : undefined}
									data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
								/>
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
								{#if destination(item)}<span class={['gallery__caption', so_o?.caption]}>{destination(item)}</span>{/if}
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
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The heading group, on the start edge, the plates `space.xl` below, under the item tier (`space.2xl`), so the
	   heading reads as the plates' own (REVIEW.md D1). */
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

	/* The plates: one column on a phone, two on a tablet, three from desktop, rows parted by more space than columns. */
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: gallery-plate;
	}
	.gallery__item {
		min-width: 0;
		counter-increment: gallery-plate;
	}
	/* The picture first, then the plate's number, then its caption: the number is drawn after the picture in the
	   figure's second row, so the caption the viewer reads stays the author's own words. */
	.gallery__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		margin: 0;
	}
	:where(.gallery__figure) :global(.gallery__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.gallery__figure) :global(.gallery__image:where(:not(.so-img--placeholder))) {
		display: block;
	}
	.gallery__figure::after {
		content: 'Plate ' counter(gallery-plate) / '';
		grid-row: 2;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
	}
	/* A plate that links says so beside its number, in the same small caps, out of the plate's name. */
	.gallery__figure:where(.gallery__figure--link)::after {
		content: 'Plate ' counter(gallery-plate) '\2002\2192' / '';
	}
	.gallery__figure:where(.gallery__figure--outbound)::after {
		content: 'Plate ' counter(gallery-plate) '\2002\2197' / '';
	}
	.gallery__figure:where(.gallery__figure--link:dir(rtl))::after {
		content: 'Plate ' counter(gallery-plate) '\2002\2190' / '';
	}
	.gallery__figure:where(.gallery__figure--outbound:dir(rtl))::after {
		content: 'Plate ' counter(gallery-plate) '\2002\2196' / '';
	}
	.gallery__caption {
		grid-row: 3;
		margin-block-start: var(--so-space-xs);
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

	/* A plate that opens or links: its number and caption turn to the red while the pointer is on it. */
	@media (hover: hover) {
		.gallery__figure:where(:global(a:hover) > *)::after,
		.gallery__caption:where(:global(a:hover) *) {
			color: var(--so-color-brand);
		}
		.gallery__figure:where(:global(.gallery--tone-inverse a:hover) > *)::after,
		.gallery__caption:where(:global(.gallery--tone-inverse a:hover) *) {
			color: var(--so-color-accent);
		}
	}

	/* In Broadsheet's own columns, Plate 1 takes its own row; on a phone the plates after it are set in from the start,
	   so the opener reads first. */
	.gallery__item:where(.gallery__grid--auto > :first-child) {
		grid-column: 1 / -1;
	}
	.gallery__item:where(.gallery__grid--auto > :not(:first-child)) {
		margin-inline-start: var(--so-space-xl);
	}

	@media (min-width: 600px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.gallery__item:where(.gallery__grid--auto > :not(:first-child)) {
			margin-inline-start: 0;
		}
		/* The last of the plates after the opener, left alone on its row (an odd number of them), takes the row. */
		.gallery__item:where(.gallery__grid--auto > :last-child:nth-child(even)) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			row-gap: var(--so-space-2xl);
			column-gap: var(--so-space-xl);
		}
		/*
		 * Counted from plate 2, on six tracks so every row fills: the plates after the opener go three to a row, two
		 * tracks each. Four of them make two pairs; two left on the last row share it, three tracks each; one left alone
		 * there takes the row with its picture across two-thirds of it, so no plate stands beside an empty slot.
		 */
		.gallery__grid:where(.gallery__grid--auto) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.gallery__item:where(.gallery__grid--auto > :not(:first-child)) {
			grid-column: span 2;
		}
		.gallery__item:where(.gallery__grid--auto:has(> :nth-child(5):last-child) > :not(:first-child)),
		.gallery__item:where(.gallery__grid--auto > :last-child:nth-child(3n)),
		.gallery__item:where(.gallery__grid--auto > :nth-last-child(2):nth-child(3n + 2)) {
			grid-column: span 3;
		}
		.gallery__item:where(.gallery__grid--auto > :last-child:nth-child(3n + 2):not(:nth-child(5))) {
			grid-column: 1 / -1;
		}
		.gallery__figure:where(.gallery__grid--auto > :last-child:nth-child(3n + 2):not(:nth-child(5)) *) {
			max-inline-size: calc((200% - var(--so-space-xl)) / 3);
		}
		/* The opener: the picture across two parts of three at the end, its number and caption in a start rail of one
		   part beside it, tops level. */
		.gallery__figure:where(.gallery__grid--auto > :first-child *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-xl);
		}
		:where(.gallery__grid--auto > :first-child .gallery__figure) :global(.gallery__image) {
			grid-column: 2;
			grid-row: 1 / -1;
		}
		.gallery__figure:where(.gallery__grid--auto > :first-child *)::after {
			grid-column: 1;
			grid-row: 1;
			margin-block-start: 0;
		}
		.gallery__caption:where(.gallery__grid--auto > :first-child *) {
			grid-column: 1;
			grid-row: 2;
		}
	}
</style>
