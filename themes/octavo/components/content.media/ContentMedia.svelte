<script>
	/**
	 * Content with image, Octavo: an editorial figure beside its text.
	 * The one strong move: a 3:2 picture with its caption and credit set small, muted and in sans directly beneath it,
	 * opposite a column of serif text (the picture first, or last), like a figure in a magazine feature. With the picture
	 * last, the kicker and heading hang in the page's start rail and the text starts on the seam every headed band shares.
	 * Without a picture the text stands alone at the reading width. The text comes first in the source, so a screen reader meets
	 * the heading before the figure; the picture's place is the layout's.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Field report',
		heading = 'Why the 14 is always late on Fridays',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		caption = 'The stop on Mill Road, a little before eight on a Friday morning.',
		credit = 'Photograph: Field Notes Quarterly',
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

	// A site shows no empty frame where an owner has chosen no picture; the editor does, so there is one to choose.
	const picture = $derived(has(image) || !!so_text);
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !picture && 'media--text-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow) || has(heading)}
				<div class="media__title">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(body) || has(points) || has(actionLabel) || has(linkLabel)}
				<div class="media__text">
					{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
					{#if has(points)}
						<ul class={['media__points', so_o?.points]}>
							{#each points as point (point.id)}
								<li class="media__point">
									<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
									<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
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
			{/if}
		</div>
		{#if picture}
			<figure class={['media__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 64rem) 34vw, 100vw" class={['media__image', so_o?.media]} />
				{#if has(caption) || has(credit)}
					<figcaption class={['media__caption', so_o?.caption]}>
						{#if has(caption)}<span data-so-text={so_text?.('caption')} class="media__note">{caption}</span>{/if}
						{#if has(credit)}<span data-so-text={so_text?.('credit')} class="media__credit">{credit}</span>{/if}
					</figcaption>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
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

	/* The section is the container its split answers to, measured inside the page's gutters, as every headed band's is. */
	.media {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.media__inner {
		--media-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* On a phone the picture comes before the text unless the layout puts it last. */
	:where(.media--layout-default) .media__frame {
		order: -1;
	}

	/* Stacked, the picture keeps a column's size rather than becoming a banner over the words (a portrait at tablet width). */
	.media__frame {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		max-inline-size: 26rem;
	}
	:where(.media__frame) :global(.media__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.media__caption {
		display: flex;
		flex-direction: column;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__caption {
		color: inherit;
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	:where(.media--text-only) .media__text > * {
		max-inline-size: var(--so-container-reading);
	}
	/* The kicker and heading under the rail's ink rule, as every headed band's are. */
	.media__title {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		min-inline-size: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.media__text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		min-inline-size: 0;
	}
	:where(.media__title) + .media__text {
		margin-block-start: var(--so-space-md);
	}
	.media__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	:where(.media__text) :global(.media__body) {
		max-inline-size: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	.media__points {
		display: grid;
		inline-size: 100%;
		margin-block-start: var(--so-space-lg);
	}
	.media__point {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.media__point:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.media__mark {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: 1.1em;
	}
	/* A text link keeps a fingertip's height without looking like a button. */
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
	}
	/* The button and the text link share a baseline, so the link's words sit level with the button's label. */
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}

	/*
	 * Between a phone and the grid (a tablet), a picture sits beside the words at a column's size instead of under them
	 * with half the row empty: first or last as the layout says, the words taking the rest.
	 */
	@container (min-width: 40rem) and (max-width: 55.99rem) {
		.media__inner:where(.media:not(.media--text-only) > .media__inner) {
			display: grid;
			grid-template-columns: minmax(12rem, 2fr) minmax(0, 3fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1;
			order: 0;
			max-inline-size: none;
		}
		.media__content {
			grid-row: 1;
			grid-column: 2;
		}
		.media__inner:where(.media--layout-media-end:not(.media--text-only) > .media__inner) {
			grid-template-columns: minmax(0, 3fr) minmax(12rem, 2fr);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: 2;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1;
		}
	}

	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, and the Container's split, how many of twelve columns the picture takes (scaled to the site's column count,
	 * rounded to whole columns). With the picture last, or no picture, the kicker and heading sit in the rail (a quarter of
	 * the columns) and the text starts on the seam the story lists, questions, schedules and forms start on, the picture
	 * closing the row. With the picture first, the picture takes the start columns and the words follow it.
	 */
	@container (min-width: 56rem) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 2, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-rail: round(max(1, var(--media-columns) / 4), 1);
			/* With the words in the rail and the well, the picture leaves the well at least a third of the columns. */
			--media-end: max(1, min(var(--media-span), var(--media-columns) - var(--media-rail) - round(var(--media-columns) / 3, 1)));
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / span var(--media-span);
			order: 0;
			max-inline-size: none;
		}
		.media__content {
			grid-row: 1;
			grid-column: calc(var(--media-span) + 1) / -1;
		}
		:where(.media--layout-media-end, .media--text-only) .media__content {
			display: grid;
			grid-template-columns: subgrid;
			align-items: start;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / calc(var(--media-columns) - var(--media-end) + 1);
		}
		:where(.media--text-only) .media__content {
			grid-column: 1 / -1;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: calc(var(--media-columns) - var(--media-end) + 1) / -1;
		}
		:where(.media--layout-media-end, .media--text-only) .media__title {
			grid-column: 1 / span var(--media-rail);
		}
		:where(.media--layout-media-end, .media--text-only) .media__text {
			grid-column: calc(var(--media-rail) + 1) / -1;
		}
		:where(.media--layout-media-end, .media--text-only) :where(.media__title) + .media__text {
			margin-block-start: 0;
			padding-block-start: calc(var(--so-space-sm) + 1px);
		}
	}
</style>
