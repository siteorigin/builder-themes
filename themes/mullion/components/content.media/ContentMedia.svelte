<script>
	/**
	 * Content with image: one large picture with its caption under it, and narrow text in the margin beside it (from
	 * tablet up; stacked below): an eyebrow, a heading, rich text, a ruled list of points and up to two actions. With
	 * Image last the picture sits at the end and the text at the start. How many of the twelve columns the picture
	 * takes is the Container's split. With no picture chosen, the empty plate shows only while the page is edited; on
	 * the site the text stands alone at its own measure.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A visit to the studio',
		headingLevel = 'h2',
		body = [],
		points,
		showMarks = true,
		image = { src: null, alt: '' },
		caption = '',
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_fit = 'cover',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const shape = $derived(Number(image?.width) > 0 && Number(image?.height) > 0 ? image.width / image.height : 1.5);
	const sizes = '(min-width: 768px) 75vw, 100vw';
	const hasPlate = $derived(has(image) || so_editing === true);
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]} style:--media-shape={shape}>
		<div class="media__plate">
			<SoImage {image} eager={so_eager} sizes={variant_fit === 'contain' ? sizes : cropped(image, 3 / 2, sizes)} class={['media__image', so_o?.media]} />
		</div>
		{#if has(image) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--fit-${variant_fit}`, `media--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if hasPlate && variant_layout !== 'media-end'}{@render picture()}{/if}
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			{#if has(points)}
				<ul role="list" class={['media__points', so_o?.points]}>
					{#each points as point (point.id)}
						{#if has(point.text)}
							<li class="media__point">
								{#if showMarks}<span aria-hidden="true" class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>{/if}
								<span data-so-text={so_text?.('points.text', point.id)} class={['media__detail', so_o?.point, so_oi?.[point.id]?.point]}>{point.text}</span>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
			{#if has(actionLabel) || has(linkLabel)}
				<div class={['media__actions', so_o?.actions]}>
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if has(linkLabel)}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		{#if hasPlate && variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		--media-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.media {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	/*
	 * The Container's split: how many of twelve columns the picture takes beside the text, from tablet up
	 * on the site grid. On phones the picture sits above the text.
	 */
	.media__inner {
		--media-split: 8;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The picture sits in a fixed slot, with its caption under it in the small muted text. Stacked, it always comes
	   first, Image last included, so a phone leads with the picture as every other section does. */
	.media__frame {
		order: -1;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	:where(.media__plate) :global(.media__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* A whole print and its caption share an edge, even for a narrow portrait. */
	:where(.media--fit-contain) .media__frame {
		width: min(100%, max(12rem, calc(var(--media-shape) * 76svh)));
		margin-inline: auto;
	}
	.media__plate {
		overflow: clip;
	}
	:where(.media--fit-contain .media__plate) :global(.media__image) {
		aspect-ratio: var(--media-shape);
		max-height: 76svh;
		object-fit: contain;
		object-position: center;
		background-color: var(--so-color-mat, var(--so-color-surface-alt));
	}
	.media__caption {
		max-width: 60ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--media-quiet, var(--so-color-muted));
	}

	/* The text: the heading level with the picture's top edge. Beside a large picture, in a narrow rail, the words stand
	   on its foot as a label hangs beside a hung work; with more room they follow the heading. Both keep a reading
	   measure. */
	.media__content {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.media__content > :global(*) {
		max-width: 52ch;
	}
	.media__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--media-quiet, var(--so-color-muted));
	}
	.media__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		/* A heading keeps a heading's measure, so with no picture beside it it does not run across the page. */
		max-width: 24ch;
	}
	/* The body is reading prose, in the page's ink; the quiet ink is for captions and labels. */
	:where(.media__content) :global(.media__body) {
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) :global(.media__body) {
		color: var(--so-color-on-inverse);
	}

	/* Points as ruled rows rather than a list of boxes. */
	.media__points {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.media__point {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.media--tone-inverse) .media__point {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.media__detail {
		min-width: 0;
	}
	.media__mark {
		display: inline-flex;
		flex: none;
		color: var(--media-quiet, var(--so-color-muted));
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xs);
	}
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}

	/* An unlinked button is only drawn in the editor. An empty row must leave no space. */
	.media__points:where(:not(:has(.media__point))),
	.media__actions:where(:not(:has(> :global(*)))),
	.media__content:where(:not(:has(.media__eyebrow, .media__heading, :global(.media__body), .media__point, :global(.media__action), :global(.media__link)))),
	.media:where(:not(:has(.media__frame, .media__eyebrow, .media__heading, :global(.media__body), .media__point, :global(.media__action), :global(.media__link)))) {
		display: none;
	}
	/* From tablet up both layouts give the picture its share of the site grid. */
	@media (min-width: 768px) {
		.media__inner {
			display: grid;
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.media__inner > .media__frame) {
			grid-row: 1;
			grid-column: span var(--media-span);
		}
		:where(.media__inner > .media__content) {
			grid-row: 1;
			grid-column: span calc(var(--media-columns) - var(--media-span));
		}
		/* Image last: the text at the start, the picture at the end. */
		:where(.media--layout-media-end .media__inner > .media__content) {
			grid-column: 1 / span calc(var(--media-columns) - var(--media-span));
		}
		:where(.media--layout-media-end .media__inner > .media__frame) {
			grid-column: calc(var(--media-columns) - var(--media-span) + 1) / -1;
		}
		:where(.media__inner:has(> .media__frame) > .media__content) {
			align-self: stretch;
		}
		:where(.media__inner:has(> .media__frame)) .media__heading {
			margin-block-start: -0.16em;
		}
		:where(.media__inner:has(> .media__frame)) .media__heading:where(:not(:last-child)) {
			padding-block-end: var(--so-space-md);
		}
		@container (max-width: 25rem) {
			:where(.media__inner:has(> .media__frame)) .media__heading {
				margin-block-end: auto;
			}
		}
		/* A picture on its own can use the whole grid. */
		:where(.media__inner:not(:has(.media__eyebrow, .media__heading, :global(.media__body), .media__point, :global(.media__action), :global(.media__link))) > .media__frame) {
			grid-column: 1 / -1;
		}
		/* Text with no picture keeps its measure from the start of the grid. */
		:where(.media__inner:not(:has(> .media__frame)) > .media__content) {
			grid-column: 1 / -1;
		}
	}
	@media print {
		.media__inner {
			break-inside: avoid;
		}
		:where(.media--fit-contain) .media__frame {
			max-width: max(12rem, calc(var(--media-shape) * 36vh));
		}
		:where(.media--fit-contain .media__plate) :global(.media__image) {
			max-height: 36vh;
		}
	}
</style>
