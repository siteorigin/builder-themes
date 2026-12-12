<script>
	/**
	 * Text beside a framed picture: a heading, a few paragraphs, an optional list of points and up to two actions, with a
	 * 3:2 picture set in a hairline frame, before or after the text. Without a picture the text keeps a reading column of
	 * its own, so no empty half is left behind.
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
</script>

{#snippet picture()}
	<figure class={['media__frame', 'so-surface', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !withPicture && 'media--text-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if withPicture && variant_layout !== 'media-end'}{@render picture()}{/if}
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
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if has(linkLabel)}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		{#if withPicture && variant_layout === 'media-end'}{@render picture()}{/if}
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
	}

	/* The picture sits in a thin mat: a hairline frame with a small margin all round, the picture's corners concentric
	   with it. */
	.media__frame {
		margin: 0;
		padding: var(--so-space-sm);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-sm) - 1px);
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
	:where(.media--tone-inverse) .media__mark {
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
