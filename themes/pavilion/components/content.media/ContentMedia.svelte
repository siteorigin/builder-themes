<script>
	/**
	 * The picture can sit beside the copy or above it at page width. With the wide picture or no
	 * picture, the headline and the details share the row. The caption stays outside the crop.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Come and see the hall',
		headingLevel = 'h2',
		body = [],
		points,
		showMarks = true,
		pointIcon = 'check',
		caption = '',
		pinPicture = true,
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictured = $derived(!!image?.src);
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasLink = $derived(has(linkLabel) && has(link));
	const hasActions = $derived(hasAction || hasLink);
	const hasPoints = $derived((points ?? []).some((point) => has(point.text)));
	const wide = $derived(variant_layout === 'wide');
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(body) || hasPoints || hasActions);
	/** Without a picture the heading takes its side, so the copy never leaves half the row empty. */
	const beside = $derived((!pictured || wide) && has(heading) && (has(body) || hasPoints));
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasCopy || pictured || !!so_editing);
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<div class="media__crop">
			<SoImage {image} eager={so_eager} sizes={wide || !hasCopy ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 1280px) 900px, (min-width: 768px) 75vw, 100vw'} class={['media__image', so_o?.media]} />
		</div>
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{/snippet}

{#if shown}
<section
	class={[
		'media',
		'so-section',
		`media--tone-${variant_tone}`,
		`media--layout-${variant_layout}`,
		(!pictured || wide) && 'media--type',
		pictured && pinPicture && !wide && hasCopy && 'media--pin',
		beside && 'media--beside',
		pictured && !hasCopy && 'media--picture-only',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if pictured && (variant_layout !== 'media-end' || !hasCopy)}{@render picture()}{/if}
		<!-- Picture alone: no copy column to sit beside. -->
		{#if hasCopy || !pictured}
			<div class={['media__content', so_o?.content]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['media__rail', so_o?.headingRail]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(body) || hasPoints || hasActions}
					<div class={['media__copy', so_o?.copyColumn]}>
						{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
						{#if hasPoints}
							<ul class={['media__points', so_o?.points]}>
								{#each points as point (point.id)}
									{#if has(point.text)}
										<li class="media__point">
											{#if showMarks && has(pointIcon)}
												<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true"><SoIcon name={pointIcon} /></span>
											{/if}
											<span data-so-text={so_text?.('points.text', point.id)} class={['media__point-text', so_o?.pointText, so_oi?.[point.id]?.pointText]}>{point.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
						{#if hasActions}
							<div class={['media__actions', so_o?.actions]}>
								{#if hasAction}
									<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
								{/if}
								{#if hasLink}
									<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured && hasCopy && variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>
{/if}

<style>
	.media {
		align-content: center;
		overflow-wrap: anywhere;
		--media-rule: var(--so-color-border);
		--media-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.media:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--media-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--media-label: var(--so-color-accent);
	}

	/* The Container's split: how many of twelve columns the picture takes beside the copy, from tablet up, on the
	   site grid. The picture first by default; Image last moves the picture's columns to the end. */
	.media__inner {
		--media-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.media__frame {
		margin: 0;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		min-width: 0;
	}
	.media__crop {
		overflow: clip;
		border-radius: inherit;
	}
	.media__caption {
		max-width: 44em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__caption {
		color: var(--so-color-on-inverse);
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.media__frame) :global(.media__image:where(.so-img--placeholder)) {
		min-height: 0;
		border: 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-muted);
	}
	:where(.media--tone-muted .media__frame) :global(.media__image:where(.so-img--placeholder)) {
		background: var(--so-color-background);
	}
	:where(.media--tone-inverse .media__frame) :global(.media__image:where(.so-img--placeholder)) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}

	.media__content {
		--media-heading-share: 5;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* The heading and the copy, a box each, spaced as the column is: side by side from tablet up when there is no picture. */
	.media__rail,
	.media__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		gap: inherit;
		min-width: 0;
	}
	.media__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--media-label);
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-md));
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 20em;
	}
	:where(.media__content) :global(.media__body) {
		max-width: 32em;
	}

	/* The points: a ruled list, a check mark at each one's start. */
	.media__points {
		align-self: stretch;
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		border-block-end: 1px solid var(--media-rule);
	}
	.media__point {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--media-rule);
	}
	.media__point-text {
		min-width: 0;
	}
	.media__mark {
		display: inline-flex;
		flex: none;
		color: var(--media-label);
		transform: translateY(0.2em);
	}

	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-sm);
	}

	/* A fingertip tall without moving the line. */
	:where(.media__actions) :global(.media__link) {
		min-height: 44px;
		padding-block: var(--so-space-sm);
	}

	@media (min-width: 768px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		/* The picture starts at the top of its row: with copy shorter than it, the row is the picture and the copy centres
		   beside it; with copy taller, the picture starts level with the heading and stays in view while the copy runs on. */
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
			align-self: start;
		}
		:where(.media--pin) .media__frame {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
		}
		/* Image last: the picture keeps its columns, at the end. */
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
		/* No picture: the copy is the section, on the container's start edge. */
		:where(.media--type) .media__content {
			grid-column: 1 / -1;
		}
		/* A picture and nothing to set beside it: the picture is the section, across the content width rather than
		   beside an empty column, cropped wider so it stays within a screen's height. */
		:where(.media--layout-wide) .media__content {
			grid-row: auto;
		}
		:where(.media--layout-wide) .media__frame,
		:where(.media--picture-only) .media__frame {
			grid-column: 1 / -1;
			position: static;
		}
		:where(.media--layout-wide .media__frame) :global(.media__image),
		:where(.media--picture-only .media__frame) :global(.media__image) {
			aspect-ratio: 16 / 9;
		}
	}

	/* The copy keeps clear of the picture beyond the columns' own gutter. */
	@media (min-width: 1024px) {
		:where(.media:not(.media--type)) .media__content {
			padding-inline-start: var(--so-space-xl);
		}
		:where(.media--layout-media-end:not(.media--type)) .media__content {
			padding-inline: 0 var(--so-space-xl);
		}
	}
	/* Full width: the heading at the start, the words, points and actions beside it, all from one line. */
	@media (min-width: 768px) {
		.media__content:where(.media--beside *) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--media-heading-share) / 12) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-md);
		}
		/* The text takes the first two of four rows, the points and the actions one each. */
		.media__copy:where(.media--beside *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto auto 1fr;
			align-items: start;
		}
		:where(.media--beside .media__copy) > :global(.media__body) {
			grid-row: 1 / span 2;
		}
	}
</style>
