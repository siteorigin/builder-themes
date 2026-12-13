<script>
	/**
	 * Content with image, drawn as a place story: a 4:3 picture with a small caption set in from its inner edge,
	 * beside copy that stands on the picture's lower edge under a hairline, rather than centred against it. The copy
	 * is a heading, reading-width text, a ruled list of points and up to two actions; the picture sits first or last.
	 * With no picture the copy stands alone at reading width, and from desktop a list of points takes the picture's
	 * place beside it, as one ruled list. The Programme layout draws no picture: its points are a short programme,
	 * each hung from a square node, running across one ruled row under the heading and its text from desktop. From
	 * desktop the picture and copy share the site's grid; below it they stack, the picture first (or last with Image
	 * last). In the Wording layout the heading crosses the page at its largest with the text under it, and the points are
	 * lines of the owner's own writing, set large beside the picture they describe, each with a word on why it is there.
	 * In the Portrait layout a tall picture of a person stands beside an account told in short titled paragraphs, two to a
	 * row. Neither rules nor ticks its points.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A quiet base beside the river',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		caption = '',
		showWhole = false,
		enlarge = false,
		showChecks = true,
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// The Programme layout is words only, so it draws no picture even when one is set.
	const pictured = $derived(has(image) && variant_layout !== 'programme');
	const pictureLast = $derived(variant_layout === 'media-end' || variant_layout === 'wording');

	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const linkShown = $derived(has(linkLabel) && (has(link) || so_editing));
	const uid = $props.id();
	const hasPoints = $derived(points?.some((point) => has(point.text) || has(point.detail)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(body));
	const hasContent = $derived(hasIntro || hasPoints || actionShown || linkShown);
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<SoAction mode={enlarge ? 'image' : 'none'} {image} group={[uid, 'story']}>
			<div class={['media__crop', showWhole && 'media__crop--whole']}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 60vw, 100vw" class={['media__image', so_o?.media]} />
			</div>
		</SoAction>
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{/snippet}

{#if pictured || hasContent || so_editing}
	<section
		class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !pictured && 'media--plain', !hasContent && 'media--standalone', !hasIntro && !actionShown && !linkShown && 'media--list', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['media__inner', so_o?.container]}>
			{#if pictured && !pictureLast}{@render picture()}{/if}
			{#if hasContent || so_editing}
				<div class={['media__content', (variant_layout !== 'wording' || !pictured) && so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
					{#if hasPoints}
						<ul class={['media__points', so_o?.points]}>
							{#each points as point (point.id)}
								{#if has(point.text) || has(point.detail)}
									<li class="media__point">
										{#if showChecks || variant_layout === 'programme'}
											<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
										{/if}
										<span class="media__point-copy">
											{#if has(point.text)}<span data-so-text={so_text?.('points.text', point.id)} class={['media__point-text', so_o?.pointText, so_oi?.[point.id]?.pointText]}>{point.text}</span>{/if}
											{#if has(point.detail)}<span data-so-text={so_text?.('points.detail', point.id)} class={['media__point-detail', so_o?.detail, so_oi?.[point.id]?.detail]}>{point.detail}</span>{/if}
										</span>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if actionShown || linkShown}
						<div class={['media__actions', so_o?.actions]}>
							{#if actionShown}
								<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
							{/if}
							{#if linkShown}
								<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if pictured && pictureLast}{@render picture()}{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.media {
		--media-muted: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.media:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		--media-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container's split: how many of twelve columns the picture takes beside the copy, from desktop up. */
	.media__inner {
		--media-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.media__frame {
		margin: 0;
		min-width: 0;
	}
	/* Clip only the image. The caption, focus ring and viewer control stay clear of the crop. */
	.media__crop {
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.media__frame) :global(.media__image) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* The caption sits in from the picture's inner edge, under a hairline of its own. */
	.media__caption {
		width: min(100%, 24rem);
		margin-block-start: var(--so-space-xs);
		margin-inline-start: auto;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--media-muted);
	}
	:where(.media--layout-media-end) .media__caption {
		margin-inline: 0 auto;
	}

	.media__content {
		--media-points-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* With no picture the copy stands alone at reading width. */
	:where(.media--plain) .media__content {
		max-width: var(--so-container-reading);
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
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The text is SoRichText's element, so it is reached through :global() from the copy column. */
	:where(.media__content) :global(.media__body) {
		max-width: 36rem;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* A point's own line of detail, under its words. */
	.media__point-copy {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.media__point-detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.84;
		text-wrap: pretty;
	}
	/* The points: a ruled list, a check hung from the first line of each. */
	.media__points {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		max-width: 36rem;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.media__point {
		display: flex;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.media__point:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	/* One line tall, so the check stays level with the first line of a point that wraps. */
	.media__mark {
		display: grid;
		place-items: center;
		flex: none;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	:where(.media__mark) :global(.so-icon) {
		width: 1.1em;
		height: 1.1em;
	}
	/* A programme's points are things to do, not inclusions: each hangs from a square node instead of a check. */
	:where(.media--layout-programme .media__mark) :global(.so-icon) {
		display: none;
	}
	:where(.media--layout-programme) .media__mark::before {
		content: '';
		width: 9px;
		height: 9px;
		background: currentColor;
	}

	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xs);
	}

	/* A text link is as tall as a fingertip, as the button beside it is. */
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: min(100%, 44px);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	/* Wording and Portrait: the points are paragraphs, so neither a tick nor a rule goes with them. */
	:where(.media--layout-wording, .media--layout-portrait) .media__mark {
		display: none;
	}
	:where(.media--layout-wording, .media--layout-portrait) .media__points {
		gap: var(--so-space-lg);
		max-width: none;
	}
	.media__point:where(.media--layout-wording *, .media--layout-portrait *) {
		padding-block: 0;
		border-block: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	.media__point-detail:where(.media--layout-wording *, .media--layout-portrait *) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.media--layout-portrait .media__frame) :global(.media__image) {
		inline-size: 100%;
		max-block-size: 40rem;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	/* The heading, its text and the picture are read in that order, so the copy's parts take places of their own. */
	:where(.media--layout-wording:not(.media--plain)) .media__inner {
		gap: var(--so-space-lg);
	}
	:where(.media--layout-wording:not(.media--plain)) .media__content {
		display: contents;
	}
	.media__heading:where(.media--layout-wording *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.media--layout-wording .media__content) :global(.media__body) {
		max-width: 42em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.media--layout-wording .media__frame) :global(.media__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.media--layout-wording:not(.media--plain)) .media__points {
		order: 1;
	}
	:where(.media--layout-wording:not(.media--plain)) .media__actions {
		order: 2;
	}

	:where(.media__crop--whole) :global(.media__image) {
		object-fit: contain;
	}
	/* Stacked, the copy runs the picture's width: the text to a reading measure, the points and their rules across. */
	@media (max-width: 1023px) {
		:where(.media__content) :global(.media__body) {
			max-width: 40em;
		}
		.media__points {
			max-width: none;
		}
	}

	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
			align-self: start;
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		}
		/* The picture last: the copy keeps its columns, at the start. */
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		/* The wording: the heading and its text across the page, then the picture with the lines beside it. */
		:where(.media--layout-wording:not(.media--plain)) .media__inner {
			align-items: start;
		}
		:where(.media--layout-wording:not(.media--plain) .media__content) > :is(.media__eyebrow, .media__heading, :global(.media__body)) {
			grid-column: 1 / -1;
		}
		:where(.media--layout-wording:not(.media--plain)) .media__frame {
			grid-row: auto / span 2;
			grid-column: 1 / var(--media-line);
			margin-block-start: var(--so-space-md);
		}
		:where(.media--layout-wording:not(.media--plain)) .media__points {
			grid-column: var(--media-line) / -1;
			margin-block-start: var(--so-space-md);
		}
		:where(.media--layout-wording:not(.media--plain)) .media__actions {
			grid-column: var(--media-line) / -1;
			align-self: end;
		}
		/* The portrait: a third of the row, and the account in two columns beside it. */
		:where(.media--layout-portrait) .media__inner {
			align-items: center;
		}
		:where(.media--layout-portrait) .media__content {
			gap: var(--so-space-lg);
			padding-block-start: 0;
			padding-inline-start: var(--so-space-xl);
			border-block-start: 0;
		}
		:where(.media--layout-portrait) .media__points {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
			align-items: start;
			gap: var(--so-space-lg) var(--so-space-xl);
		}
		/* With no picture the copy takes the start columns at reading width. */
		:where(.media--plain) .media__content {
			grid-column: 1 / -1;
			padding-block-start: 0;
			border-block-start: 0;
		}
		/* With no picture but a list of points, the points take the picture's place beside the copy: one ruled list
		   at the size of the page's text, so it holds the column; five or more run in two. */
		:where(.media--plain) .media__content:where(:has(> .media__points)) {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-xl)) * var(--media-points-split) / 12))
				minmax(0, 1fr);
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--so-space-xl);
			row-gap: var(--so-space-md);
			max-width: none;
		}
		:where(.media--plain .media__content) > * {
			grid-column: 1;
		}
		:where(.media--plain .media__content) > .media__points {
			grid-column: 2;
			grid-row: 1 / span 4;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-self: start;
			max-width: none;
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		:where(.media--plain .media__content) > .media__points:where(:has(> :nth-child(5))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.media--plain .media__points) .media__point {
			padding-block: var(--so-space-sm);
		}
		:where(.media--plain .media__points) .media__point:where(:last-child) {
			border-block-end: 0;
		}
		:where(.media--plain .media__content) > .media__actions {
			align-self: start;
		}
		/* A programme: the heading at the start and the text beside it, then the points across one ruled row, each hung
		   from a square node, and the actions under them. */
		:where(.media--layout-programme) .media__content:where(:has(> .media__points)) {
			grid-template-rows: none;
			align-items: end;
		}
		:where(.media--layout-programme .media__content:has(> .media__points)) > :global(.media__body) {
			grid-column: 2;
			grid-row: 2;
		}
		:where(.media--layout-programme .media__content) > .media__points {
			grid-column: 1 / -1;
			grid-row: auto;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
			margin-block-start: var(--so-space-lg);
		}
		:where(.media--layout-programme .media__points) .media__point {
			position: relative;
			flex-direction: column;
			padding-block: var(--so-space-lg) 0;
			border-block-start: 1px solid currentColor;
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-wrap: pretty;
		}
		.media__point-copy:where(.media--layout-programme *) {
			gap: var(--so-space-sm);
		}
		.media__point-detail:where(.media--layout-programme *) {
			font-family: var(--so-text-body-family);
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
			font-weight: var(--so-text-body-weight);
			letter-spacing: var(--so-text-body-tracking);
		}
		:where(.media--layout-programme .media__point) .media__mark {
			position: absolute;
			inset-block-start: -5px;
			inset-inline-start: 0;
			height: auto;
		}
		:where(.media--layout-programme .media__content) > .media__actions {
			margin-block-start: var(--so-space-md);
		}

		/* An image or a list can stand by itself, without an empty column beside it. */
		:where(.media--standalone) .media__frame {
			grid-column: 1 / -1;
			margin-block-start: 0;
		}
		:where(.media--list.media--plain .media__content) > .media__points {
			grid-column: 1 / -1;
			grid-row: auto;
			margin-block-start: 0;
		}
		:where(.media--list.media--plain) .media__content:where(:has(> .media__points)) {
			grid-template-rows: auto;
			padding-inline-start: 0;
		}
	}
</style>
