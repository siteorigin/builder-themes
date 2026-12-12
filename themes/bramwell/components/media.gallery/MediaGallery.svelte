<script>
	/**
	 * The strong move: a numbered contact sheet. The intro is an editorial split (heading group at the start, supporting
	 * copy beside it) above one strong rule, then the pictures at one fixed 4:3 in hairline frames, each with a caption
	 * line led by its plate number in tabular figures.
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
		eyebrow = 'Selected work',
		heading = 'Recent engagements',
		headingLevel = 'h2',
		lead = 'A few places and moments from recent work, shown with each client\'s agreement.',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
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
	const settle = $derived(imageEntrance === 'settle');
	// An image not chosen yet, or taken away, leaves no empty frame on the published page; the editor keeps it to fill in.
	const shown = (item) => so_editing || has(item.image);
	const hasImages = $derived((images ?? []).some(shown));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasImages || hasIntro}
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
		{#if hasImages}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images as item (item.id)}
					{#if shown(item)}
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
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		align-content: center;
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.gallery__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.gallery__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.gallery__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: inherit;
	}

	/* The plates hang from one strong rule: one column on phones, two on tablets, three from desktop. */
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-lg) 0 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
		counter-reset: gallery-plate;
	}
	.gallery__item {
		min-width: 0;
		counter-increment: gallery-plate;
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin: 0;
	}
	:where(.gallery__figure) :global(img.gallery__image) {
		display: block;
	}
	:where(.gallery__figure) :global(.gallery__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
	}
	.gallery__caption {
		display: flex;
		gap: var(--so-space-sm);
		align-items: baseline;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-align: start;
	}
	.gallery__caption::before {
		content: counter(gallery-plate, decimal-leading-zero);
		flex: none;
		font-variant-numeric: tabular-nums;
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) .gallery__caption,
	:where(.gallery--tone-inverse) .gallery__caption::before {
		color: inherit;
	}

	@media (min-width: 768px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three pictures stand three across from a tablet, so none is left alone on a row. */
		.gallery__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	/* From desktop the intro is an editorial split: the heading group at the start, the supporting copy beside it. */
	@media (min-width: 1024px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.gallery__intro {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			align-items: end;
		}
		.gallery__eyebrow,
		.gallery__heading {
			grid-column: 1;
		}
		.gallery__heading {
			max-width: none;
		}
		.gallery__lead {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}
</style>
