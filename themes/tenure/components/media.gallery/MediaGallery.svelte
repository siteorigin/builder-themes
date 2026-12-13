<script>
	/**
	 * Gallery: pictures mounted like prints, each on a linen mat (paper on the linen ground) with 2px corners and its
	 * caption in small Inter inside the mat, under the picture, in an even grid of three (two on tablets, one on
	 * phones). A picture that opens full size or follows a link deepens its mat under the pointer.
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.gallery) {
		--gallery-mat: var(--so-color-surface-alt);
		--gallery-mat-hover: var(--so-color-border);
		--gallery-mark: var(--so-color-brand);
		--gallery-soft: var(--so-color-muted);
	}
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-muted) {
		--gallery-mat: var(--so-color-background);
		--gallery-mat-hover: var(--so-color-surface);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) {
		--gallery-mat: color-mix(in srgb, currentColor 8%, transparent);
		--gallery-mat-hover: color-mix(in srgb, currentColor 16%, transparent);
		--gallery-mark: var(--so-color-accent);
		--gallery-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.gallery__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.gallery__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.gallery__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.gallery__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gallery__item {
		min-width: 0;
	}
	/* Mats in a row share their height, whether or not a link wraps them. */
	:where(.gallery__item) :global(.so-action) {
		height: 100%;
	}
	/* The mount: a mat around the picture, its caption inside it. */
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		height: 100%;
		margin: 0;
		padding: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
		background-color: var(--gallery-mat);
	}
	@media (prefers-reduced-motion: no-preference) {
		.gallery__figure {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		.gallery__figure:where(:global(.so-action:hover) > *) {
			background-color: var(--gallery-mat-hover);
		}
	}
	:where(.gallery__figure) :global(.gallery__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	.gallery__caption {
		color: var(--gallery-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The full-size badge: square, like everything else here. */
	:where(.gallery__item) :global(.so-action--image)::after {
		inset-block-start: var(--so-space-md);
		inset-inline-end: var(--so-space-md);
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 600px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
