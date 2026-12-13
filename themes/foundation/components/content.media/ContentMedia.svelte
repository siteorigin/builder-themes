<script>
	/**
	 * Content with image: copy, a short list of checked points and a call to action beside a framed picture that
	 * takes the wider column (seven of twelve by default, or the split the owner drags). The picture leads from desktop up unless the layout puts it last; on a phone it always
	 * follows the copy.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'Good projects start with listening',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: 'Two people reviewing plans at a table' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// On the site, a picture not chosen yet is left out and the words take its place; the editor keeps its empty frame to fill.
	const pictured = $derived(Boolean(image?.src || so_text));
	const worded = $derived(has(heading) && (has(body) || has(points) || has(actionLabel) || has(linkLabel)));
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !pictured && 'media--words', !pictured && worded && 'media--split', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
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
			<figure class={['media__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw" class={['media__image', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	.media {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.media:where(.media--tone-muted) {
		--media-mat: var(--so-color-mat-soft, var(--so-color-mat, var(--so-color-surface-alt)));
		background: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: its row gap spaces the copy and the picture stacked; from tablet up its column gap is the site
	   grid's gutter. Its split is how many of twelve columns the picture takes beside the copy from desktop up: the
	   owner drags it between the two. */
	.media__inner {
		--media-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.media__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__eyebrow {
		color: var(--so-color-accent);
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.media__content) :global(.media__body) {
		margin-block-start: var(--so-space-md);
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse .media__content) :global(.media__body) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.media__points {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 34em;
		margin-block-start: var(--so-space-xl);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.media__point {
		display: flex;
		align-items: start;
		gap: var(--so-space-sm);
	}
	/* One line of the point tall, so the check sits level with its first line however the point wraps. */
	.media__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	.media__point-text {
		min-width: 0;
	}

	/* On a phone the button runs the full width, the text link under it. */
	.media__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.media__actions) :global(.media__action) {
		width: 100%;
	}
	:where(.media__actions) :global(.media__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		text-align: start;
	}

	/* The theme's coloured surround, the picture inset in it as a framer mats a print. */
	.media__frame {
		min-width: 0;
		padding: var(--so-space-mat, var(--so-space-lg));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--media-mat, var(--so-color-mat, var(--so-color-surface-alt)));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
	}
	:where(.media__frame) :global(.media__image) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}

	/* From tablet the copy and the picture sit on the site's grid, a grid gutter between its columns, each across all of
	   it and on a row of its own until desktop puts them side by side. */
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
		.media__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-xl);
		}
		:where(.media__actions) :global(.media__action) {
			width: fit-content;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.media__content {
			grid-row: 1;
		}
		.media__frame {
			grid-row: 2;
		}
	}

	/* From desktop the picture takes its share of twelve of the site's columns (seven by default), first unless the
	   layout puts it last, and the copy the rest, a grid gutter apart, so both edges fall on the page's grid lines. The
	   picture's share is rounded once to whole columns, never all of them, and the copy starts on the line after it (or
	   ends on the line before it), so on any column count the two fill one row (a one-column site splits in halves). */
	/* Stacked, the side the picture takes is its place in the reading too: first, unless the layout puts it last. */
	@media (max-width: 1023.98px) {
		:where(.media:not(.media--layout-media-end)) .media__frame {
			grid-row: 1;
		}
		:where(.media:not(.media--layout-media-end)) .media__content {
			grid-row: 2;
		}
	}
	@media (min-width: 1024px) {
		.media__inner {
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__frame {
			order: -1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__frame {
			order: 0;
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
		/* The surround is heavy: the words stand a step further off it than a grid gutter. */
		.media__content {
			padding-inline-start: var(--so-space-xl);
		}
		:where(.media--layout-media-end) .media__content {
			padding-inline: 0 var(--so-space-xl);
		}
	}

	/* With no picture the copy has the whole row: from desktop its heading to the start, the rest beside it. */
	@media (min-width: 1024px) {
		.media__inner:where(.media--words *) {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__content:where(.media--words *) {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
		.media__content:where(.media--split *) {
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: auto auto auto 1fr;
		}
		:where(.media--split) .media__eyebrow {
			grid-area: 1 / 1 / 2 / -1;
		}
		:where(.media--split) .media__heading {
			grid-area: 2 / 1 / 5 / var(--media-line);
			padding-inline-end: var(--so-space-lg);
		}
		:where(.media--split .media__content) :global(.media__body) {
			grid-area: 2 / var(--media-line) / 3 / -1;
			margin-block-start: 0;
		}
		:where(.media--split) .media__points {
			grid-area: 3 / var(--media-line) / 4 / -1;
		}
		:where(.media--split) .media__actions {
			grid-area: 4 / var(--media-line) / 5 / -1;
		}
	}
</style>
