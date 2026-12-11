<script>
	/**
	 * Content with image, Octavo: an editorial figure beside its text.
	 * The one strong move: a 3:2 picture with its caption and credit set small, muted and in sans directly beneath it,
	 * opposite a column of serif text (the picture first, or last), like a figure in a magazine feature. Without a
	 * picture the text stands alone at the reading width. The text comes first in the source, so a screen reader meets
	 * the heading before the figure; the picture's place is the layout's.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Why the 14 is always late on Fridays',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		caption = '',
		credit = '',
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
		{#if picture}
			<figure class={['media__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 64rem) 50vw, 100vw" class={['media__image', so_o?.media]} />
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

	.media {
		padding-block: var(--so-space-section);
	}
	.media__inner {
		--media-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* On a phone the picture comes before the text unless the layout puts it last. */
	:where(.media--layout-default) .media__frame {
		order: -1;
	}

	/*
	 * The Container's split, from desktop up: how many of twelve columns the picture takes beside the text, on the
	 * site's grid, rounded once to whole columns so the text keeps its own on either side. The picture is first in the
	 * layout by default, and last in the other; a section with no picture gives the text its own measure.
	 */
	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
			order: 0;
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
			padding-inline-start: var(--so-space-lg);
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
			padding-inline: 0 var(--so-space-lg);
		}
		:where(.media--text-only) .media__content {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
	}

	.media__frame {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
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
	:where(.media--text-only) .media__content > * {
		max-inline-size: var(--so-container-reading);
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
	:where(.media__content) :global(.media__body) {
		margin-block-start: var(--so-space-md);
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
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
</style>
