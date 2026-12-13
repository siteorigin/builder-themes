<script>
	/**
	 * Content with picture: a stepped split. The picture takes its share of the site grid,
	 * laid on an offset solid field and stepped down from the copy's first line, with the copy and its actions beside it. The
	 * points are ruled rows, each counted in the label face and ended with a tick, and the actions close the section. On a phone and a
	 * tablet everything stacks in reading order: the copy, the picture it talks about, the points and the actions. From desktop
	 * up the picture sits beside the copy (first unless the layout puts it last), and the points run across the whole width
	 * under both, in two columns, with the actions after them. A wide picture can also stand below the copy.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'Good identities start with listening',
		headingLevel = 'h2',
		body = [],
		points,
		pointStyle = 'both',
		caption = '',
		crop = 'landscape',
		board = 'field',
		boardColor = 'var(--so-color-brand)',
		image = { src: null, alt: 'Two people reviewing printed logo sketches at a table' },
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
		so_editing,
		class: className = ''
	} = $props();

	// The picture slot: drawn when there is a picture, and in the editor's Edit view so an empty one can be chosen. A
	// published section with no picture is its copy alone, across the width: no empty frame, no board behind nothing.
	const showFigure = $derived(has(image) || so_editing === true);
	const words = $derived(has(eyebrow) || has(heading) || has(body));
	const details = $derived(points?.some((point) => has(point.text)));
	const actions = $derived((has(actionLabel) && (has(actionLink) || so_editing === true)) || (has(linkLabel) && (has(link) || so_editing === true)));
	const wide = $derived(variant_layout === 'wide' || !words);
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, (!showFigure || wide) && 'media--stacked', so_o?.root, className]}
	hidden={!words && !showFigure && !details && !actions} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if words}
			<div class={['media__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			</div>
		{/if}
		{#if showFigure}
			<figure class={['media__frame', `media__frame--${crop}`, board === 'plain' && 'media__frame--plain', so_o?.frame]}>
				<div class="media__print" style:--media-board={board === 'custom' ? boardColor : undefined}>
					<div class="media__crop">
						<SoImage {image} eager={so_eager} sizes={wide ? '100vw' : '(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw'} class={['media__image', so_o?.media]} />
					</div>
				</div>
				{#if has(image) && has(caption)}
					<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>
				{/if}
			</figure>
		{/if}
		{#if details}
			<ul class={['media__points', `media__points--${pointStyle}`, so_o?.points]}>
				{#each points as point (point.id)}
					{#if has(point.text)}
						<li class={['media__point', so_o?.point, so_oi?.[point.id]?.point]}>
							{#if pointStyle === 'both' || pointStyle === 'check'}<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>{/if}
							<span data-so-text={so_text?.('points.text', point.id)} class="media__point-text">{point.text}</span>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(actionLabel) || has(linkLabel)}
			<div hidden={!actions} class={['media__actions', so_o?.actions]}>
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
				{#if has(linkLabel)}
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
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
		--media-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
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
	/* The eyebrow: a short line in the display face over the heading. */
	.media__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.media__heading {
		max-width: 12em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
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

	/* The points are ruled rows: a heavy rule opens the list, a hairline closes each row, each row led by its own count
	   in the label face and ended by its tick. */
	.media__points {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 34em;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		counter-reset: media-point;
	}
	.media__point {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr) auto;
		align-items: start;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		counter-increment: media-point;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.media__point::before {
		content: counter(media-point, decimal-leading-zero);
		grid-column: 1;
		grid-row: 1;
		height: calc(var(--so-text-body-size) * var(--so-text-body-line-height));
		align-content: center;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__point::before {
		color: var(--so-color-accent);
	}
	.media__point-text {
		grid-column: 2;
		grid-row: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* One line of the point tall, so the tick sits level with its first line however the point wraps. */
	.media__mark {
		grid-column: 3;
		grid-row: 1;
		display: flex;
		align-items: center;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}

	:where(.media__points--check, .media__points--plain) .media__point::before {
		display: none;
	}
	:where(.media__points--check, .media__points--plain) .media__point-text {
		grid-column: 1 / 3;
	}
	:where(.media__points--number) .media__point-text {
		grid-column: 2 / -1;
	}
	:where(.media__points--plain) .media__point-text {
		grid-column: 1 / -1;
	}

	/* On a phone the button runs the full width, the text link under it. */
	.media__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		width: 100%;
	}
	:where(.media__actions) :global(.media__action) {
		width: 100%;
	}
	:where(.media__actions) :global(.media__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		min-width: min(100%, 44px);
		max-width: 100%;
		text-align: start;
	}

	/* The picture stands on a low step of the theme's field colour, which shows past its outer edge and under half its
	   foot: the opening's stair, small. */
	.media__frame {
		--media-backing: 100;
		min-width: 0;
	}
	.media__print {
		position: relative;
		isolation: isolate;
	}
	.media__print::before {
		content: '';
		position: absolute;
		inset-block: 50% calc(var(--so-space-xl) * var(--media-backing) / -100);
		inset-inline: calc(min(var(--so-container-gutter), var(--so-space-md) * var(--media-backing) / 100) * -1) 50%;
		z-index: -1;
		background: var(--media-board, var(--so-color-field, var(--so-color-brand)));
	}
	/* A picture that is still its placeholder keeps its own tint: the field behind would only repeat it. */
	:where(.media__frame--plain) .media__print::before,
	.media__print:where(:has(:global(.so-img--placeholder)))::before {
		display: none;
	}
	.media__crop {
		overflow: clip;
	}
	:where(.media__crop) :global(.media__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	:where(.media__frame--widescreen) :global(.media__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.media__frame--upright) :global(.media__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.media__frame--square) :global(.media__image) {
		aspect-ratio: 1;
	}
	:where(.media__frame--natural) :global(img.media__image) {
		aspect-ratio: auto;
		height: auto;
		max-height: max(32rem, 85svh);
		object-fit: contain;
	}
	/* Leave room between a deep step and the rule or action that follows the picture. */
	.media__frame:where(:not(.media__frame--plain):not(:has(.media__caption))) {
		padding-block-end: max(0px, calc(var(--so-space-xl) * (var(--media-backing) - 100) / 100));
	}
	.media__caption {
		margin-block-start: var(--so-space-md);
		margin-inline-start: calc(50% + var(--so-space-md));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		overflow-wrap: anywhere;
	}
	:where(.media__frame--plain) .media__caption {
		margin-inline-start: 0;
	}
	@media (max-width: 479.98px) {
		:where(.media__frame:not(.media__frame--plain)) .media__caption {
			margin-block-start: calc(var(--so-space-xl) * var(--media-backing) / 100 + var(--so-space-md));
			margin-inline-start: 0;
		}
	}

	/* From tablet the copy, the picture, the points and the actions sit on the site's grid, a grid gutter between its
	   columns, each across all of it and on a row of its own, in that order, until desktop puts the copy beside the
	   picture. */
	@media (min-width: 768px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--media-columns));
		}
		.media__content,
		.media__points,
		.media__actions,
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
			max-width: 100%;
		}
		.media__point {
			grid-template-columns: 3.5rem minmax(0, 1fr) auto;
		}
	}
	/* From desktop the picture takes its share of twelve of the site's columns (half by default), first unless the
	   layout puts it last, and the copy the rest, a grid gutter apart. The picture's share is rounded once to whole
	   columns, never all of them, and the copy starts on the line after it (or ends on the line before it), so on any
	   column count the two fill one row. The picture steps down from the copy's first line. With no points, the actions
	   follow the copy in a row that takes whatever height the picture needs beyond it. The points run under both, across
	   the whole width in two columns of ruled rows, from below whichever of the picture and the copy ends lower, and the
	   actions then close the section under them, in the order the page reads. */
	@media (min-width: 1024px) {
		.media__inner {
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			grid-template-rows: auto 1fr auto auto;
			row-gap: 0;
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__frame {
			grid-column: 1 / var(--media-line);
			grid-row: 1 / 3;
			margin-block-start: var(--so-space-3xl);
		}
		.media__content,
		.media__actions {
			grid-column: var(--media-line) / -1;
		}
		.media__content {
			grid-row: 1;
		}
		.media__actions {
			grid-row: 2;
			margin-block-start: var(--so-space-xl);
		}
		/* Over a list of points and with no action of its own, the copy stands on the picture's foot, next to the list. */
		.media__content:where(.media--layout-default:not(.media--stacked) .media__inner:has(> .media__points):not(:has(> .media__actions:not([hidden]))) > *) {
			grid-row: 1 / 3;
			align-self: end;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content,
		:where(.media--layout-media-end) .media__actions {
			grid-column: 1 / var(--media-line);
		}
		/* The copy keeps a gutter clear of the picture's side where the picture comes last, as its board steps out
		   towards the copy, and on the even split the points bring, where a long heading otherwise runs up to it. With
		   the picture first the copy starts on the grid line itself, the line Rondo's openings share. */
		:where(.media--layout-media-end) .media__content,
		:where(.media__inner:has(> .media__points)) .media__content {
			padding-inline-end: var(--so-grid-gutter);
		}
		:where(.media--layout-default .media__inner:has(> .media__points)) .media__content {
			padding-inline-end: 0;
		}
		/* With no picture the copy steps like Rondo's other openings: the eyebrow and heading from the start edge, the
		   text and its actions dropped below from the half-way column, held to the text's own measure. */
		:where(.media--stacked) .media__content {
			--media-step: calc(round(down, var(--media-columns) / 2, 1) + 1);
			display: grid;
			grid-template-columns: subgrid;
			grid-column: 1 / -1;
			padding-inline: 0;
		}
		.media__eyebrow:where(.media--stacked *),
		.media__heading:where(.media--stacked *) {
			grid-column: 1 / min(calc(var(--media-step) + 2), calc(var(--media-columns) + 1));
			justify-self: start;
		}
		:where(.media--stacked .media__content) :global(.media__body) {
			grid-column: var(--media-step) / -1;
		}
		:where(.media--stacked) .media__actions {
			grid-column: calc(round(down, var(--media-columns) / 2, 1) + 1) / -1;
			padding-inline: 0;
		}
		/* After the points, the actions run from the start of the row. */
		:where(.media__inner:has(> .media__points)) .media__actions {
			grid-column: 1 / -1;
			grid-row: 4;
		}
		.media__points {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-row: 3;
			column-gap: var(--so-grid-gutter);
			max-width: none;
			margin-block-start: var(--so-space-3xl);
		}
		/* An odd count never leaves half a row: three points take a column each, and the last of five or more runs the
		   full width. */
		.media__points:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.media__point:where(:nth-child(odd):last-child:not(:nth-child(3))) {
			grid-column: 1 / -1;
		}
	}

	/* A wide print follows the opening and precedes its list. Each item can also stand alone. */
	@media (min-width: 1024px) {
		:where(.media--stacked) .media__inner {
			grid-template-rows: none;
			row-gap: var(--so-space-2xl);
		}
		:where(.media--stacked) .media__frame,
		:where(.media--stacked) .media__points,
		:where(.media--stacked) .media__actions {
			grid-column: 1 / -1;
			grid-row: auto;
			margin-block-start: 0;
		}
		:where(.media--stacked .media__inner:not(:has(> .media__points, > .media__frame)):has(> .media__content)) .media__actions {
			grid-column: calc(round(down, var(--media-columns) / 2, 1) + 1) / -1;
		}
	}
	.media:where([hidden]),
	.media__actions:where([hidden]) {
		display: none;
	}
</style>
