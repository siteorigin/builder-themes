<script>
	/**
	 * The strong move: a plate beside a ruled column. The picture sits in a hairline frame at a fixed 4:3, 3:2 or 4:5
	 * with a caption line under it, and the copy hangs from one strong rule that starts level with the picture's top, so
	 * the two read as one composition on twelve columns. Its points are ruled rows, not a checklist of ornaments.
	 * The copy comes first in the document; from desktop the picture takes the start unless the layout puts it last.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'Work that starts from the business you actually run',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		caption = '',
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_ratio = 'four-three',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing = false,
		class: className = ''
	} = $props();
	// With no picture the copy stands alone at reading width; the editor keeps the empty frame, so there is somewhere to
	// choose one.
	const pictured = $derived(has(image) || so_editing);
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, `media--ratio-${variant_ratio}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			{#if has(points)}
				<ul class={['media__points', so_o?.points]}>
					{#each points as point (point.id)}
						<li class="media__point">
							<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
							<span data-so-text={so_text?.('points.text', point.id)} class="media__point-text">{point.text}</span>
						</li>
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
		{#if pictured}
			<figure class={['media__frame', has(caption) && 'media__frame--captioned', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw" class={['media__image', so_o?.media]} />
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.media {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
	}

	/* The Container part. Its split is how many of twelve columns the picture takes beside the copy, from desktop up. */
	.media__inner {
		--media-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The copy's column: one strong rule on top, level with the picture's top edge. */
	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.media__eyebrow {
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
	.media__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.media--tone-inverse) .media__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.media__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.media__eyebrow) + .media__heading {
		margin-block-start: var(--so-space-xs);
	}
	:where(.media__content) :global(.media__body) {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* Points: ruled rows with a small check, a hairline between them. */
	.media__points {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 32em;
		margin: var(--so-space-lg) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.media__point {
		display: flex;
		gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.media__mark {
		display: inline-flex;
		flex: none;
		color: var(--so-color-brand);
		transform: translateY(0.2em);
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	.media__point-text {
		min-width: 0;
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
	:where(.media__actions) :global(.media__action) {
		min-height: 44px;
	}
	:where(.media__actions) :global(.media__link) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}

	/* The plate: a hairline frame, the picture at its ratio, a caption line under it. */
	.media__frame {
		min-width: 0;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
	}
	:where(.media__frame) :global(img.media__image) {
		display: block;
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-md) - 1px);
	}
	:where(.media--ratio-three-two .media__frame) :global(.media__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.media--ratio-portrait .media__frame) :global(.media__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.media__frame--captioned) :global(.media__image) {
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}
	.media__caption {
		padding: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__caption {
		color: inherit;
	}

	/* From tablet the two sit on the site's grid; each takes a row until desktop sets them side by side. */
	@media (min-width: 768px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.media__content,
		.media__frame {
			grid-column: 1 / -1;
		}
		.media__content {
			grid-row: 1;
		}
		.media__frame {
			grid-row: 2;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.media__frame {
			max-width: 40rem;
		}
	}

	/* From desktop the picture takes its share of twelve of the site's columns, rounded once to whole columns, first
	   unless the layout puts it last; the copy starts on the line after it (or ends on the line before it). */
	@media (min-width: 1024px) {
		.media__inner {
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
		/* Copy with no picture beside it hangs from a rule across the whole column, as a section's opening does; its
		   lines keep their own reading measure, so the rule never stops at a line nothing else ends on. */
		.media__content:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* With no picture the copy takes the theme's rail: its eyebrow and heading in the first four of twelve columns,
		   its words, points and actions in the wide column beside them, as every other ruled section sets them. */
		.media__content:where(:only-child) {
			--media-rail: calc(max(1, round(var(--media-columns) / 3, 1)) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			grid-template-rows: auto auto auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.media__content:only-child) > * {
			grid-column: var(--media-rail) / -1;
		}
		:where(.media__content:only-child) .media__eyebrow {
			grid-row: 1;
			grid-column: 1 / var(--media-rail);
		}
		:where(.media__content:only-child) .media__heading {
			grid-row: 2 / -1;
			grid-column: 1 / var(--media-rail);
		}
		/* The text is the rich-text helper's own element, which the scoped rule above never reaches. */
		:where(.media__content:only-child) :global(.media__body) {
			grid-column: var(--media-rail) / -1;
			grid-row: 1 / span 2;
			margin-block-start: 0;
		}
		:where(.media__content:only-child) .media__points {
			grid-row: 3;
		}
		:where(.media__content:only-child) .media__points:where(:first-child) {
			margin-block-start: 0;
		}
		:where(.media__content:only-child) .media__actions {
			grid-row: 4;
		}
	}
</style>
