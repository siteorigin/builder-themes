<script>
	/**
	 * Gallery, Octavo: a contact sheet of one ratio.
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
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_layout = 'grid',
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
</script>

<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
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
								<SoImage
									image={item.action === 'image' ? thumbnail(item.image) : item.image}
									sizes="auto, 100vw"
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
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	/* One picture is a figure on a reading width, not a thumbnail beside empty columns. */
	.gallery__grid:where(:has(> .gallery__item:only-child)) {
		grid-template-columns: minmax(0, 46rem);
	}
	.gallery__item {
		min-inline-size: 0;
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.gallery__figure) :global(.gallery__image) {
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
	.gallery:where(.gallery--layout-words) {
		container-type: inline-size;
	}
	.gallery__grid:where(.gallery--layout-words .gallery__grid) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-md);
	}
	.gallery__caption:where(.gallery--layout-words .gallery__caption) {
		font-family: var(--so-text-h2-family);
		font-size: min(var(--so-text-h2-size), 6.2cqi);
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
		.gallery__caption:where(.gallery--layout-words .gallery__item:hover .gallery__caption) {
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
</style>
