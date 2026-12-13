<script>
	/**
	 * Text beside a picture: a heading and a few paragraphs, and, when there are points to make, the visit card again,
	 * a sheet of paper holding the points and the actions that crosses one column onto the picture's lower edge, as the
	 * page's opening does. With no points the actions sit under the words. The picture stands before or after the text.
	 * Without a picture the text keeps a reading column of its own, so no empty half is left behind.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A practice that takes its time',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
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

	const withPicture = $derived(has(image));
	// The card gathers points beside a picture; without either the points are a plain list under the words.
	const carded = $derived(has(points));
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<!-- Beside the words the frame is as tall as they are, so a wide picture is cropped and drawn wider than the frame. -->
		<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 70vw, 100vw" class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !withPicture && 'media--text-only', carded && 'media--carded', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
		</div>
		{#if withPicture}{@render picture()}{/if}
		{#if has(points) || has(actionLabel) || has(linkLabel)}
			<!-- The visit card when it stands by a picture with points to hold; else the same things, plain, under the words. -->
			<div class={['media__extras', carded && 'media__card', carded && 'so-surface', so_o?.extras]}>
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
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if has(linkLabel)}
							<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.media {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.media:where(.media--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.media__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
.media__eyebrow {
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

	/* The Container's split: how many of twelve columns the picture takes beside the text, from desktop up, on the site's
	   grid. The text keeps its columns on either side, the picture first or last. Stacked below: picture, then text. */
	.media__inner {
		--media-split: 6;
		--media-text-split: 7;
		gap: var(--so-space-xl);
	}
	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xl);
			align-items: center;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
			padding-inline-start: var(--so-space-xl);
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
			padding-inline: 0 var(--so-space-xl);
		}
		:where(.media--text-only) .media__content {
			grid-column: 1 / -1;
			max-width: 40rem;
			padding-inline: 0;
		}
		/* With the card: the words above it, the picture's height theirs, its foot a step above the card's. */
		.media__frame:where(.media--carded .media__frame) {
			grid-row: 1 / span 2;
			align-self: stretch;
			margin-block-end: var(--so-space-xl);
		}
		.media__content:where(.media--carded .media__content) {
			align-self: end;
		}
		.media__card {
			grid-row: 2;
			grid-column: calc(var(--media-line) - 1) / -1;
		}
		.media__card:where(.media--layout-media-end .media__card) {
			grid-column: 1 / calc(var(--media-line) + 1);
			margin-inline-start: calc(-1 * var(--so-space-card-inset, var(--so-space-lg)));
		}
	}

	/* The picture, in the theme's large corners. Stacked, the card crosses its foot. */
	.media__frame {
		margin: 0;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		height: 100%;
		min-height: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: 50% 25%;
	}
	@media (max-width: 1023.98px) {
		.media__card {
			margin-block-start: calc(-1 * var(--so-space-xl) - var(--so-space-2xl));
			margin-inline: var(--so-space-md);
		}
	}

	/* With no picture the words and what goes with them share the page's width: the card (or, with no points, the text)
	   stands beside the heading rather than leaving a picture's room empty. */
	.media__card:where(.media--text-only .media__card) {
		margin: 0;
	}
	@media (min-width: 1024px) {
		.media__content:where(.media--text-only.media--carded .media__content) {
			grid-row: 1;
			grid-column: 1 / span round(max(1, var(--media-columns) * var(--media-text-split) / 12), 1);
			align-self: center;
		}
		.media__card:where(.media--text-only .media__card) {
			grid-row: 1;
			grid-column: span round(max(1, var(--media-columns) * (12 - var(--media-text-split)) / 12), 1) / -1;
			align-self: center;
			margin: 0;
		}
		.media__content:where(.media--text-only:not(.media--carded) .media__content) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			max-width: none;
		}
		:where(.media--text-only:not(.media--carded) .media__content) > * {
			grid-column: 1;
		}
		:where(.media--text-only:not(.media--carded) .media__content) > :global(.media__body) {
			grid-row: 1 / span 2;
			grid-column: 2;
		}
	}

	.media__extras {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	/* Plain, they follow the words whatever the picture does. */
	@media (max-width: 1023.98px) {
		.media__frame:where(.media:not(.media--carded) .media__frame) {
			order: 1;
		}
	}
	@media (min-width: 1024px) {
		.media__extras:where(.media:not(.media--carded) .media__extras) {
			grid-row: 2;
			grid-column: var(--media-line) / -1;
			align-self: start;
			padding-inline-start: var(--so-space-xl);
		}
		.media__extras:where(.media--layout-media-end:not(.media--carded) .media__extras) {
			grid-column: 1 / var(--media-line);
			padding-inline: 0 var(--so-space-xl);
		}
		.media__extras:where(.media--text-only:not(.media--carded) .media__extras) {
			grid-column: calc(round(max(1, var(--media-columns) * 5 / 12), 1) + 1) / -1;
			padding-inline: 0;
		}
		.media__frame:where(.media:not(.media--carded):has(.media__extras) .media__frame) {
			grid-row: 1 / span 2;
		}
		.media__content:where(.media:not(.media--carded, .media--text-only):has(.media__extras) .media__content) {
			align-self: end;
		}
		.media__inner:where(.media:not(.media--carded):has(.media__extras) .media__inner) {
			row-gap: var(--so-space-md);
		}
	}

	/* The visit card's paper, edge and shadow, as in the page's opening. */
	.media__card {
		position: relative;
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.media__content) > .media__eyebrow {
		margin-block-end: calc(var(--so-space-sm) * -1);
	}
	:where(.media__content) :global(.media__body) {
		max-width: 32em;
	}
	:where(.media--tone-inverse) :global(.media__body) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 90%, var(--so-color-inverse));
	}

	/* Points: a check labels each one, level with its first line. */
	.media__points {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 32em;
	}
	.media__point {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	.media__mark {
		display: flex;
		flex: none;
		align-items: center;
		height: 1lh;
		color: var(--so-color-brand);
	}
	.media__mark:where(.media--tone-inverse:not(.media--carded) .media__mark) {
		color: var(--so-color-accent);
	}

	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-sm);
	}
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	@media (max-width: 767.98px) {
		:where(.media__actions) :global(.media__action) {
			width: 100%;
		}
	}
</style>
