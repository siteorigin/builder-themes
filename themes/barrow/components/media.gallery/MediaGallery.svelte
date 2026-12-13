<script>
	/** Imported or chosen pictures. The large detail leads a group of three without changing reading order. */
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
		columns = '3',
		variant_layout = 'grid',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		variant_shape = 'auto',
		variant_width = 'inset',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_eager = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const photos = $derived(Array.isArray(images) ? images.filter((item) => has(item?.image)) : []);
	const whole = $derived(wholePicture && variant_shape !== 'original');
	// A link needs a name. A caption can name it even if the picture itself is decorative.
	const action = (item) => {
		if (item.action === 'image') return 'image';
		const named = has(item.linkLabel) || has(item.caption) || (!item.image?.decorative && has(item.image?.alt));
		return item.action === 'link' && has(item.link) && named ? 'link' : 'none';
	};
	const across = $derived(Math.min(photos.length, ['2', '3', '4'].includes(columns) ? Number(columns) : 3));
	const focus = $derived(variant_layout === 'window' && variant_shape !== 'original');
	const order = $derived(new Map(photos.map((item, i) => [item.id, i])));
	// Balance the last two rows. Five pictures in a shelf of four make a row of three and a pair.
	const shelf = $derived(variant_layout === 'shelf');
	const rowSize = (index) => {
		const rows = Math.ceil(photos.length / across);
		const count = Math.ceil(photos.length / rows);
		const shorter = rows * count - photos.length;
		return index < (rows - shorter) * count ? count : count - 1;
	};
	const placement = (index) => {
		if (!focus || index % 3 !== 0) return '';
		return photos.length - index === 1 ? 'gallery__item--single' : photos.length - index > 2 ? 'gallery__item--large' : 'gallery__item--pair';
	};
	const sizes = $derived(across === 1 || focus ? '100vw' : across === 2 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw');
</script>

<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, `gallery--shape-${variant_shape}`, `gallery--width-${variant_width}`, whole && 'gallery--whole', !photos.length && 'gallery--empty', so_o?.root, className]}
	style:--photo-mat={whole ? mat : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['gallery__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['gallery__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['gallery__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if photos.length}
			<ul class={['gallery__grid', `gallery__grid--${across}`, focus && 'gallery__grid--window', so_o?.grid]}>
				{#each images as item (item.id)}
					{#if has(item.image)}
						{@const mode = action(item)}
						<li class={['gallery__item', placement(order.get(item.id))]} style:--row-size={shelf ? rowSize(order.get(item.id)) : undefined}>
							<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class="gallery__frame">
										<SoImage
											image={mode === 'image' ? thumbnail(item.image) : item.image}
											{sizes}
											eager={so_eager && item.id === photos[0]?.id}
											frame={so_px?.image}
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if has(item.caption) || (mode === 'link' && has(item.linkLabel))}
										<figcaption class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
											{#if has(item.caption)}<span data-so-text={so_text?.('images.caption', item.id)}>{item.caption}</span>{/if}
											{#if mode === 'link' && has(item.linkLabel)}
												<span class={['gallery__link', so_o?.linkLabel, so_oi?.[item.id]?.linkLabel]}>{item.linkLabel}</span>
											{/if}
										</figcaption>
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

<style>
	.gallery {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.gallery:where(.gallery--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .gallery:where(:not(:has(.gallery__inner > *))) {
		display: none;
	}
	.gallery__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: pictures / inline-size;
	}
	.gallery__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		opacity: 0.84;
	}

	.gallery:where(.gallery--width-edge) {
		padding-inline: 0;
	}
	:where(.gallery--width-edge) .gallery__inner {
		max-width: none;
	}
	:where(.gallery--width-edge) .gallery__intro,
	:where(.gallery--width-edge) .gallery__caption {
		padding-inline: var(--so-container-gutter);
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	.gallery__frame {
		position: relative;
		min-width: 0;
		overflow: clip;
		background: var(--photo-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.gallery__frame) :global(.gallery__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	:where(.gallery--layout-shelf.gallery--shape-auto .gallery__frame) :global(.gallery__image),
	:where(.gallery--shape-portrait .gallery__frame) :global(.gallery__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.gallery--shape-square .gallery__frame) :global(.gallery__image) {
		aspect-ratio: 1;
	}
	:where(.gallery--shape-wide .gallery__frame) :global(.gallery__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.gallery--shape-original .gallery__frame) :global(.gallery__image) {
		aspect-ratio: auto;
	}
	:where(.gallery--whole .gallery__frame) :global(.gallery__image) {
		object-fit: contain;
	}
	.gallery__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.gallery__link {
		color: var(--so-color-brand);
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
	}
	:where(.gallery--tone-inverse) .gallery__link {
		color: var(--so-color-accent);
	}
	:global(:where(html:not([data-so-editing]))) .gallery:where(.gallery--empty) {
		display: none;
	}
	@media print {
		.gallery__figure {
			break-inside: avoid;
		}
	}

	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	.gallery__item {
		min-width: 0;
	}
	.gallery__grid--window {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	:where(.gallery--layout-shelf) .gallery__grid:where(:not(:has(.gallery__caption))) {
		row-gap: var(--so-space-shelf-gap, var(--so-space-xs));
	}
	.gallery__item--large,
	.gallery__item--single {
		grid-column: 1 / -1;
	}
	@container pictures (min-width: 36rem) {
		.gallery__grid:where(:not(.gallery__grid--1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container pictures (min-width: 54rem) {
		.gallery__grid--3 {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.gallery__grid--4 {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@container pictures (min-width: 42rem) {
		/* Six tracks give the closing pair half each. The last picture alone gets the full row. */
		.gallery__grid--window {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.gallery__grid--window) .gallery__item {
			grid-column: span 2;
		}
		.gallery__item--large {
			grid-column: span 4;
			grid-row: span 2;
		}
		.gallery__item--pair,
		.gallery__item--pair + :where(.gallery__item) {
			grid-column: span 3;
		}
		.gallery__item--single {
			grid-column: 1 / -1;
		}
		:where(.gallery__item--large) :global(.so-card-link),
		:where(.gallery__item--large) .gallery__figure {
			height: 100%;
		}
		:where(.gallery__item--large) .gallery__frame {
			flex: 1 1 auto;
			min-height: min(40cqi, 14rem);
		}
		:where(.gallery__item--large .gallery__frame) :global(.gallery__image) {
			position: absolute;
			inset: 0;
			height: 100%;
		}
		:where(.gallery--shape-auto .gallery__item--single .gallery__frame) :global(.gallery__image) {
			aspect-ratio: 2 / 1;
		}
	}

	/* The shelf grows to fill each row. The phone shelf has room for a pair at most. */
	:where(.gallery--layout-shelf) .gallery__grid {
		--shelf-gap: var(--so-space-shelf-gap, var(--so-space-xs));
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--shelf-gap);
	}
	:where(.gallery--layout-shelf) .gallery__item {
		flex: 1 1 calc((100% - var(--shelf-gap)) / 2);
	}
	@container pictures (min-width: 54rem) {
		:where(.gallery--layout-shelf) .gallery__item {
			flex-basis: calc((100% + var(--shelf-gap)) / var(--row-size, 3) - var(--shelf-gap));
		}
	}

	/* Keep the ring over the picture even at a page or scroll edge. */
	:where(.gallery__item) :global(.so-card-link:where(:focus-visible)) {
		outline: none;
	}
	:global(:where(.so-card-link:focus-visible)) .gallery__frame::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		border: 2px solid var(--so-color-inverse);
		outline: 2px solid var(--so-color-on-inverse);
		outline-offset: -4px;
	}
	@media (forced-colors: active) {
		:global(:where(.so-card-link:focus-visible)) .gallery__frame::after {
			border-color: Highlight;
			outline-color: Canvas;
		}
	}
</style>
