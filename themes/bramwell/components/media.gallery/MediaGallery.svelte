<script>
	/**
	 * The strong move: a numbered contact sheet. The intro is an editorial split (heading group at the start, supporting
	 * copy beside it) above one strong rule, then the pictures in hairline frames, each with a caption
	 * line led by its plate number in tabular figures. The first plate can span two rows.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Recent engagements',
		headingLevel = 'h2',
		lead = 'A look inside the workshops and planning meetings behind our recent projects.',
		images = [],
		showNumbers = true,
		variant_layout = 'default',
		imageEntrance = 'none',
		credit = '',
		creditLink = null,
		fit = 'cover',
		variant_shape = 'standard',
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
	const count = $derived(images.filter(shown).length);
	const solo = $derived(count === 1);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if count || hasIntro}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, showNumbers && 'gallery--numbered', `gallery--shape-${variant_shape}`, fit === 'contain' && 'gallery--contain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', solo && 'gallery__inner--single', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', !solo && has(lead) && (has(eyebrow) || has(heading)) && 'gallery__intro--split', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['gallery__grid', count >= 3 && variant_layout === 'feature' && 'gallery__grid--feature', so_o?.grid]}>
				{#each images as item (item.id)}
					{#if shown(item)}
						{@const linked = item.action === 'link' && has(item.link)}
						<li class="gallery__item">
							<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class="gallery__frame">
										<SoImage
											image={item.action === 'image' ? thumbnail(item.image) : item.image}
											sizes="auto, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={settle ? 'settle' : undefined}
											data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if has(item.caption)}
										<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
									{:else if linked && (!has(item.image?.alt) || item.image?.decorative)}
										<span class="so-visually-hidden">{item.link.href}</span>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(credit) && count}
			<p class={['gallery__credit', so_o?.credit]}>
				<SoLink data-so-text={so_text?.('credit')} link={creditLink} appearance="link">{credit}</SoLink>
			</p>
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
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.gallery__inner {
		--plate-spacing: 1;
		--plate-gap: calc(var(--so-space-lg) * var(--plate-spacing));
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.gallery__credit {
		margin: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__credit {
		color: inherit;
	}
	:where(.gallery__credit) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		margin-block: min(0px, calc((1lh - 44px) / 2));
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
		text-wrap: balance;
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

	/* The plates hang from one strong rule. */
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: calc(var(--so-space-xl) * var(--plate-spacing)) var(--plate-gap);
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
		height: 100%;
	}
	:where(.gallery__item) :global(.so-action) {
		height: 100%;
	}

	/* The crop belongs to the picture. The frame holds it even when an editor
	   adds a hover scale, leaving the caption and focus outline clear. */
	.gallery__frame {
		overflow: clip;
		border-radius: var(--so-radius-md);
	}
	.gallery--shape-square {
		--plate-shape: 1;
	}
	.gallery--shape-wide {
		--plate-shape: 16 / 9;
	}
	.gallery--shape-portrait {
		--plate-shape: 4 / 5;
	}
	:where(.gallery__frame) :global(img.gallery__image) {
		display: block;
	}
	:where(.gallery__frame) :global(.gallery__image) {
		width: 100%;
		aspect-ratio: var(--plate-shape, 4 / 3);
		object-fit: cover;
		border-radius: inherit;
	}
	:where(.gallery--contain) :global(.gallery__image) {
		object-fit: contain;
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	:where(.gallery__frame) :global(.gallery__image) {
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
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
	:where(.gallery--numbered) .gallery__caption::before {
		content: counter(gallery-plate, decimal-leading-zero) / "";
		flex: none;
		font-variant-numeric: tabular-nums;
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) .gallery__caption,
	:where(.gallery--tone-inverse) .gallery__caption::before {
		color: inherit;
	}

	/* A single engagement sits beside its introduction, or alone at reading
	   width. A pair takes two equal columns on every screen with room for it. */
	.gallery__inner:where(.gallery__inner--single:not(:has(.gallery__intro))) {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 640px) {
		:where(.gallery__inner:not(.gallery__inner--single)) .gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 896px) {
		.gallery__inner:where(.gallery__inner--single:has(.gallery__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: start;
		}
		:where(.gallery__inner--single) .gallery__credit {
			grid-column: -2 / -1;
		}
	}
	@media (min-width: 768px) {
		:where(.gallery:not(.gallery--layout-two-columns)) .gallery__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.gallery:not(.gallery--layout-two-columns)) .gallery__grid:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A run of four makes two pairs rather than one isolated last plate. */
		:where(.gallery--layout-default) .gallery__grid:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* A lead plate gets the height of its neighbours, including their
		   captions. Neither the photograph nor its zoom can push the rail down. */
		:where(.gallery__grid--feature) .gallery__item:where(:first-child) {
			grid-column: span 2;
			grid-row: span 2;
		}
		/* Four plates need a wide opener above a single row of three. */
		:where(.gallery__grid--feature:has(> :nth-child(4):last-child)) .gallery__item:where(:first-child) {
			grid-column: 1 / -1;
			grid-row: auto;
			aspect-ratio: 2 / 1;
			width: 100%;
		}
		:where(.gallery__grid--feature > :first-child) .gallery__frame {
			position: relative;
			flex: 1;
			min-height: 12rem;
		}
		:where(.gallery__grid--feature > :first-child .gallery__frame) :global(.gallery__image) {
			position: absolute;
			inset: 0;
			height: 100%;
		}
		.gallery__intro:where(.gallery__intro--split) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			align-items: end;
		}
		:where(.gallery__intro--split) .gallery__eyebrow,
		:where(.gallery__intro--split) .gallery__heading {
			grid-column: 1;
		}
		.gallery__heading {
			max-width: none;
		}
		:where(.gallery__intro--split) .gallery__lead {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}
</style>
