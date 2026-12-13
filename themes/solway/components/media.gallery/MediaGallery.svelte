<script>
	/**
	 * A quiet gallery: every picture on one ratio, in a grid of four across from desktop, three on a tablet and two on
	 * a phone, each with its caption beneath in small text. The tight layout is a square, closely set contact sheet for
	 * pictures that speak for themselves. Captions are the picture's own description, never decoration. An entry whose
	 * picture is not chosen yet is left out, and a gallery with none chosen is left out of the page; the editor's Edit
	 * (so_editing) keeps them, to be filled.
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
	/** The pictures a visitor sees: those chosen. In the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(images) ? images : []).filter((item) => so_editing || has(item?.image)));
</script>

<!-- A gallery with no picture to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
<!-- A gallery with no pictures yet is left out, unless its heading is the page's own title. -->
{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images ?? [] as item (item.id)}
					{#if shown.includes(item)}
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
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.gallery) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.gallery__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.gallery__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}	.gallery__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.gallery__lead {
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	.gallery__item {
		min-width: 0;
	}
	.gallery__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		align-content: start;
	}
	:where(.gallery__figure) :global(.gallery__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
		background-color: var(--sx-panel);
	}
	.gallery__caption {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}

	/* Tight: square, closely set, the corners a little tighter. */
	:where(.gallery--layout-tight) .gallery__grid {
		gap: var(--so-space-xs);
	}
	:where(.gallery--layout-tight) :global(.gallery__image) {
		aspect-ratio: 1;
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 768px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.gallery--layout-tight) .gallery__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: var(--so-space-xs);
		}
	}
	/* Four on a tablet are two by two, so no picture is left alone on a row. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.gallery__grid:where(.gallery--layout-default .gallery__grid:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.gallery__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.gallery--layout-tight) .gallery__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}
</style>
