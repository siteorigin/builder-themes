<script>
	/**
	 * Content with picture: a stepped split. The picture takes five or seven of twelve columns (or the split the owner drags),
	 * laid on an offset solid field and stepped down from the copy's first line, with the copy and its actions beside it. The
	 * points are ruled rows, each counted in mono and ended with a tick, and the actions close the section. On a phone and a
	 * tablet everything stacks in reading order: the copy, the picture it talks about, the points, the actions. From desktop
	 * up the picture sits beside the copy (first unless the layout puts it last), and the points run across the whole width
	 * under both, in two columns, so a long list never leaves the picture standing over empty paper, with the actions
	 * after them.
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
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !showFigure && 'media--no-picture', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(body)}
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
		</div>
		{/if}
		{#if showFigure}
		<figure class={['media__frame', so_o?.frame]}>
			<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw" class={['media__image', so_o?.media]} />
		</figure>
		{/if}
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
		--media-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* With points under it, the copy beside the picture carries a longer heading over a list that runs the full width:
	   half the columns each, unless the owner has dragged the split. */
	.media__inner:where(:has(> .media__points)) {
		--media-split: 6;
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* The marker: a square in the brand colour and a mono label. */
	.media__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.media__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__eyebrow::before {
		background: var(--so-color-accent);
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
	   in mono and ended by its tick. */
	.media__points {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 34em;
		border-block-start: 2px solid currentColor;
		counter-reset: media-point;
	}
	.media__point {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr) auto;
		align-items: start;
		column-gap: var(--so-space-sm);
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
		padding-block-start: 0.3em;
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
		text-align: start;
	}

	/* The picture on a solid field it steps off, like a print laid on a board: the theme's field colour on paper (else the
	   brand's), violet on a dark ground. */
	.media__frame {
		position: relative;
		min-width: 0;
		isolation: isolate;
	}
	.media__frame::before {
		content: '';
		position: absolute;
		inset-block: var(--so-space-md) calc(var(--so-space-md) * -1);
		inset-inline: calc(var(--so-space-md) * -1) var(--so-space-md);
		z-index: -1;
		/* Ink, not the field colour: the page's one solid field is its hero or its call to action. */
		background: var(--so-color-text);
	}
	:where(.media--tone-inverse) .media__frame::before {
		background: var(--so-color-brand);
	}
	/* A picture that is still its placeholder keeps its own tint: the field behind would only repeat it. */
	.media__frame:where(:has(.so-img--placeholder))::before {
		display: none;
	}
	:where(.media__frame) :global(.media__image) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	/* From tablet the copy, the picture, the points and the actions sit on the site's grid, a grid gutter between its
	   columns, each across all of it and on a row of its own, in that order, until desktop puts the copy beside the
	   picture. */
	@media (min-width: 768px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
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
		}
		.media__point {
			grid-template-columns: 3.5rem minmax(0, 1fr) auto;
		}
	}
	/* From desktop the picture takes its share of twelve of the site's columns (seven by default), first unless the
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
		:where(.media--no-picture) .media__content {
			--media-step: calc(round(down, var(--media-columns) / 2, 1) + 1);
			display: grid;
			grid-template-columns: subgrid;
			grid-column: 1 / -1;
			padding-inline: 0;
		}
		.media__eyebrow:where(.media--no-picture *),
		.media__heading:where(.media--no-picture *) {
			grid-column: 1 / min(calc(var(--media-step) + 2), calc(var(--media-columns) + 1));
			justify-self: start;
		}
		:where(.media--no-picture .media__content) :global(.media__body) {
			grid-column: var(--media-step) / -1;
		}
		:where(.media--no-picture) .media__actions {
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
</style>
