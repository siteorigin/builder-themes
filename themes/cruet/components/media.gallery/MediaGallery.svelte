<script>
	/**
	 * Gallery, a contact sheet: a masthead-ruled introduction, then pictures on one 3:2 ratio, each on a thin paper mat
	 * with its caption set beneath it in the mat's lower margin. Three columns, then two, then one. No hover zoom: a
	 * picture that does something (opens, links) only darkens its mat's edge.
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
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, so_o?.root, className]}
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
					<li class={['gallery__item', item.action !== 'none' && 'gallery__item--live']}>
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
	}
	.gallery__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The masthead rule: a 2px ink line over a hairline, like the head of a printed menu. */
	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.gallery__intro::before {
		content: '';
		display: block;
		block-size: 5px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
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
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.gallery__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* One ratio, three columns on a desktop, two on a tablet and one on a phone. */
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	@media (min-width: 560px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 960px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.gallery__item {
		display: grid;
		min-inline-size: 0;
	}
	:where(.gallery__item) :global(.so-action) {
		display: block;
		min-inline-size: 0;
	}
	/* The mat: a paper margin with a hairline edge, deeper beneath the picture, where the caption sits. */
	.gallery__figure {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.gallery--tone-inverse) .gallery__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.gallery__figure) :global(.gallery__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 0;
	}
	/* The empty picture: a quiet paper panel with its own hairline, on the same ratio as the pictures. */
	:where(.gallery__figure) :global(.so-img--placeholder) {
		min-block-size: 0;
		aspect-ratio: 3 / 2;
		border-radius: 0;
	}
	.gallery__caption {
		color: var(--so-color-muted);
		/* A short note under a picture is the one place Cruet sets a line in italic, as a menu does for an origin. */
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-wrap: pretty;
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	@media (prefers-reduced-motion: no-preference) {
		.gallery__figure {
			transition: border-color 160ms ease;
		}
	}
	@media (hover: hover) {
		:where(.gallery__item--live:hover) .gallery__figure {
			border-color: color-mix(in srgb, currentColor 55%, transparent);
		}
	}
</style>
