<script>
	/**
	 * The gallery balances short rows and leaves empty slots in the editor. A picture keeps its own crop
	 * and caption. The viewer follows the order of the pictures marked to open full size. Without scripts
	 * their links still open the originals. Settle in is the site's ordinary picture entrance.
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
		variant_crop = 'landscape',
		variant_layout = 'grid',
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const visible = (item) => so_editing || has(item.image);
	const pictures = $derived(images.filter(visible));
	const first = $derived(pictures[0]?.id);
	const named = (item) => has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
	const action = (item) => item.action === 'link' && !named(item) ? 'none' : item.action;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if pictures.length || so_editing}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--crop-${variant_crop}`, so_o?.root, className]}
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
		{#if pictures.length}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images as item (item.id)}
					{#if visible(item)}
						<li class="gallery__item">
							<SoAction mode={action(item)} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class={['gallery__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
										<SoImage
											image={action(item) === 'image' ? thumbnail(item.image) : item.image}
											eager={so_eager && item.id === first}
											sizes="auto, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if has(item.caption)}
										<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.gallery {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.gallery:where(.gallery--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
		max-width: var(--so-container-reading);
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
	}
	.gallery__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* Six tracks let a last pair share the width. In a group of four the last two rows are pairs. */
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	.gallery__item:where(:last-child:nth-child(odd)),
	:where(.gallery--layout-featured) .gallery__item:where(:first-child),
	:where(.gallery--layout-featured) .gallery__item:where(:last-child:nth-child(even)) {
		grid-column: 1 / -1;
	}
	:where(.gallery--layout-featured) .gallery__item:where(:last-child:nth-child(odd):not(:first-child)) {
		grid-column: auto;
	}
	.gallery__grid:where(:has(> :only-child)) {
		max-width: var(--so-container-reading);
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.gallery__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	:where(.gallery--crop-square) .gallery__frame {
		aspect-ratio: 1;
	}
	:where(.gallery--crop-portrait) .gallery__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.gallery--crop-wide) .gallery__frame {
		aspect-ratio: 16 / 9;
	}
	:where(.gallery__frame) :global(.gallery__image) {
		width: 100%;
		height: 100%;
		min-height: 0;
		contain: size;
		object-fit: cover;
	}
	:where(.gallery__figure) :global(.so-img--placeholder) {
		border-radius: 0;
	}
	/* A destination is a text link as well as a picture. The viewer has the site's own zoom mark. */
	:where(.gallery__item) :global(:where(.so-card-link:not(.so-action--image)) .gallery__caption) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.gallery__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}
	/* Captions need a full line on a narrow screen, except on the dense picture board. */
	@media (max-width: 767.98px) {
		:where(.gallery--layout-grid, .gallery--layout-pairs, .gallery--layout-featured) .gallery__grid:where(:has(.gallery__caption)) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		}
	}
	@media (min-width: 768px) {
		.gallery__grid {
			gap: var(--so-space-lg);
		}
		:where(.gallery--layout-grid, .gallery--layout-board) .gallery__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.gallery--layout-grid, .gallery--layout-board) .gallery__item {
			grid-column: span 2;
		}
		:where(.gallery--layout-grid, .gallery--layout-board) .gallery__item:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 3;
		}
		:where(.gallery--layout-grid, .gallery--layout-board) .gallery__item:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.gallery--layout-featured .gallery__item:first-child) .gallery__frame,
		:where(.gallery--layout-featured .gallery__item:last-child:nth-child(even)) .gallery__frame,
		:where(.gallery--layout-pairs .gallery__item:last-child:nth-child(odd):not(:first-child)) .gallery__frame {
			aspect-ratio: 2 / 1;
		}
	}
	/* A single rim and fine seams turn the pictures into one noticeboard. */
	:where(.gallery--layout-board) .gallery__grid {
		gap: 1px;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-border);
	}
	:where(.gallery--layout-board) .gallery__item {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.gallery--layout-board) .gallery__frame {
		border-radius: 0;
	}
	:where(.gallery--layout-board) .gallery__figure {
		gap: 0;
	}
	:where(.gallery--layout-board) .gallery__caption {
		padding: var(--so-space-sm) var(--so-space-md);
		color: var(--so-color-muted);
		opacity: 1;
	}
	/* A double line remains visible over the picture, including at a clipped outer edge. */
	:where(.gallery__item) :global(.so-card-link) {
		position: relative;
	}
	:where(.gallery__item) :global(.so-card-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.gallery__item) :global(.so-card-link:where(:focus-visible))::before {
		content: '';
	}
	:where(.gallery__item) :global(.so-card-link)::before {
		position: absolute;
		inset: 3px;
		z-index: 1;
		border: 2px solid var(--so-color-surface);
		outline: 2px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
</style>
