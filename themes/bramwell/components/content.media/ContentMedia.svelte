<script>
	/**
	 * The strong move: a plate beside a ruled column. The picture sits in a hairline frame at its own ratio or cropped
	 * with a caption line under it, and the copy hangs from one strong rule that starts level with the picture's top, so
	 * the two read as one composition on twelve columns. Its points are ruled rows, not a checklist of ornaments.
	 * On small screens the source order can follow the layout or put the chosen part first.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'How we get to know your business',
		headingLevel = 'h2',
		body = [],
		points,
		pointStyle = 'check',
		smallScreen = 'auto',
		pictureAction = 'none',
		pictureLink = null,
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
	const first = $derived(smallScreen === 'image' || (smallScreen === 'auto' && variant_layout === 'default'));
	const canNameLink = $derived(has(caption) || (!image?.decorative && (has(image?.alt) || has(image?.fallbackAlt))));
	const mode = $derived(pictureAction === 'link' && (!has(pictureLink) || !canNameLink) ? 'none' : pictureAction);
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasLink = $derived(has(linkLabel) && (has(link) || so_editing));
	const hasPoints = $derived(points?.some(point => has(point.text)));
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasWords = $derived(has(body) || hasPoints || hasAction || hasLink);
</script>

{#snippet picture()}
	<div class={['media__frame', has(caption) && 'media__frame--captioned', so_o?.frame]}>
		<SoAction {mode} link={pictureLink} {image}>
			<figure class="media__figure">
				<div class="media__crop">
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 700px, (min-width: 1024px) 60vw, 100vw" fallbackAlt="" class={['media__image', so_o?.media]} />
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		</SoAction>
	</div>
{/snippet}

{#if hasTitle || hasWords || pictured}
<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, `media--ratio-${variant_ratio}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if pictured && first}{@render picture()}{/if}
		{#if hasTitle || hasWords}
			<div class={['media__content', so_o?.content]}>
				<!-- With no picture the heading stands in a rail of its own beside the text, from desktop up. -->
				{#if hasTitle}
					<div class={['media__rail', !pictured && so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasWords}
					<div class={['media__words', !pictured && so_o?.textColumn]}>
						{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
						{#if hasPoints}
							<ul class={['media__points', so_o?.points]}>
								{#each points as point (point.id)}
									{#if has(point.text)}
										<li class={['media__point', so_o?.point, so_oi?.[point.id]?.point]}>
											{#if pointStyle !== 'plain'}
												<span class={['media__mark', pointStyle === 'number' && 'media__mark--number', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true">
													{#if pointStyle === 'check'}<SoIcon name="check" />{/if}
												</span>
											{/if}
											<span data-so-text={so_text?.('points.text', point.id)} class={['media__point-text', so_o?.pointText, so_oi?.[point.id]?.pointText]}>{point.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
						{#if hasAction || hasLink}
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
		{#if pictured && !first}{@render picture()}{/if}
	</div>
</section>
{/if}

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

	/* The copy's column: one strong rule on top, level with the picture's top edge. Its split is how many of twelve
	   columns the heading takes beside the text when there is no picture, from desktop up. */
	.media__content {
		--media-heading-share: 4;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.media__rail,
	.media__words {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		width: 100%;
		min-width: 0;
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
	:where(.media--tone-inverse) .media__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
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

	/* Points share one measure. The optional check or number sits in the margin of each row. */
	.media__points {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 32em;
		margin: var(--so-space-lg) 0 0;
		padding: 0;
		list-style: none;
		counter-reset: media-point;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.media__point {
		counter-increment: media-point;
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
	.media__mark:where(.media__mark--number) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
		transform: none;
	}
	.media__mark:where(.media__mark--number)::before {
		content: counter(media-point, decimal-leading-zero);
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
	.media__figure {
		margin: 0;
	}
	.media__crop {
		overflow: clip;
		border-radius: calc(var(--so-radius-md) - 1px);
	}
	:where(.media__frame) :global(.so-card-link:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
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
	:where(.media--ratio-square .media__frame) :global(.media__image) {
		aspect-ratio: 1;
	}
	:where(.media--ratio-original .media__frame) :global(img.media__image) {
		height: auto;
		aspect-ratio: auto;
		object-fit: contain;
	}
	:where(.media__frame--captioned) .media__crop,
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

	.media__frame:where(:only-child) {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.media__words:only-child) > :is(.media__points, .media__actions):where(:first-child),
	:where(.media__words:only-child) > :global(.media__body:where(:first-child)) {
		margin-block-start: 0;
	}
	@media (max-width: 767.98px) {
		.media__actions,
		:where(.media__actions) :global(.media__action) {
			width: 100%;
		}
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
	}
	/* From desktop the picture takes its share of twelve of the site's columns, rounded once to whole columns, first
	   unless the layout puts it last; the copy starts on the line after it (or ends on the line before it). */
	@media (min-width: 1024px) {
		.media__inner {
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			align-items: start;
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-row: 1;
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
			--media-rail: calc(round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-heading-share) / 12)), 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__rail {
			grid-column: 1 / var(--media-rail);
		}
		.media__words {
			grid-row: 1;
			grid-column: var(--media-rail) / -1;
		}
		/* Standalone elements take the whole width. */
		.media__frame:where(:only-child),
		.media__rail:where(:only-child),
		.media__words:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.media__content:only-child > .media__words) > :is(.media__points, .media__actions):where(:first-child) {
			margin-block-start: 0;
		}
		:where(.media__content:only-child > .media__words) > :global(.media__body:where(:first-child)) {
			margin-block-start: 0;
		}
	}
</style>
