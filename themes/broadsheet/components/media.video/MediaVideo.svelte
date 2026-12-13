<script>
	/**
	 * Broadsheet's video, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail, and the
	 * player sits as a square-cornered plate in the wide column beside it, its top level with the kicker, with the video's
	 * title (and its running time, when the author gives one) as its caption under it in the label face: the one place
	 * the title shows, which stays after the video plays. Inside the frame, Play names the video only for screen readers.
	 * Below desktop the heading group stands over the figure; with no heading group the figure takes the whole width.
	 *
	 * The player shows a YouTube or Vimeo video's poster whole, undimmed, with a small square Play mark on it and the
	 * host's name small in its corner (REVIEW.md D53), and loads the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`), which waits to be played for a visitor who asks for reduced motion. Published, or in
	 * Preview, with no video only the heading group and any transcript remain; Edit keeps the player's note.
	 */
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = 'A year on the lower Wye',
		headingLevel = 'h2',
		lead = 'Ruth Ainsley filmed the volunteers who rebuild the riverbanks by hand while she wrote the lead essay of the winter issue. They tell it in their own words.',
		title = 'Laying willow at Brockweir, a six-minute film by Ruth Ainsley',
		url = '',
		poster = { src: null, alt: '' },
		showTitle = true,
		playback = 'controls',
		posterFit = 'crop',
		credit = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasFrame = $derived(so_editing || !!parseVideoUrl(url));
	const hasCaption = $derived((showTitle && has(title)) || has(credit) || has(transcript));
</script>

<section
	hidden={!hasHead && !hasFrame && !has(transcript)}
	class={['video', 'so-section', `video--tone-${variant_tone}`, posterFit === 'whole' && 'video--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['video__head', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasFrame || has(transcript)}
			<figure class={['video__figure', so_o?.figure]}>
				{#if hasFrame}
					<VideoPlayer {url} title={has(title) ? title : heading} {poster} {playback} class={['video__player', so_o?.player]} />
				{/if}
				{#if hasCaption}
					<figcaption>
						{#if showTitle && has(title)}<p data-so-text={so_text?.('title')} class={['video__caption', so_o?.caption]}>{title}</p>{/if}
						{#if has(credit)}<p data-so-text={so_text?.('credit')} class={['video__credit', so_o?.credit]}>{credit}</p>{/if}
						{#if has(transcript)}
							<details open={openTranscript} class="video__transcript">
								<summary data-so-text={so_text?.('transcriptLabel')} class={['video__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__text', so_o?.transcript]} />
							</details>
						{/if}
					</figcaption>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.video {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.video:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.video:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the figure,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its figure's own (REVIEW.md D1). */
	.video__inner {
		--video-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__head {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.video__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		color: var(--so-color-accent);
	}
	.video__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.video__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The figure: the player as a square-cornered plate, and the player's own words in the label face. */
	.video__figure {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* On the ink ground the player's own dark frame would melt into the section: a hairline of the paper colour mixed
	   into the ink keeps the plate's edge, past 3:1 against the band. */
	:where(.video--tone-inverse .video__figure) :global(.video__player) {
		box-sizing: border-box;
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 44%, var(--so-color-inverse));
	}
	/*
	 * The caption under the plate carries the film's title and running time, so the frame's own copy only plays it and
	 * says where it loads from: the title inside the Play button is kept for screen readers, which still name the button
	 * by it, and hidden from sight.
	 */
	:where(.video__figure) :global(.so-video__title) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	/*
	 * The frame shows its poster as it is, with one small mark on it to play, as galleries and publications do (REVIEW.md
	 * D53): a square of the section's text colour with the triangle in its ground, brand red on hover; no cover over the
	 * picture and no words over it. "Play video" stays the button's name for screen readers, hidden from sight, and the
	 * note of where the player loads from sits small in the frame's bottom corner. With no poster the frame is the mat
	 * the gallery sets its pictures on (D51), not a black box. The runtime's player rules weigh two classes, so these
	 * hold with !important.
	 */
	.video {
		--video-mark: var(--so-color-text);
		--video-mark-on: var(--so-color-background);
		--video-mark-hover: var(--so-color-brand);
		--video-mark-hover-on: var(--so-color-on-brand);
	}
	.video:where(.video--tone-inverse) {
		--video-mark: var(--so-color-on-inverse);
		--video-mark-on: var(--so-color-inverse);
		--video-mark-hover: var(--so-color-accent);
		--video-mark-hover-on: var(--so-color-inverse);
	}
	/* The frame's shape, 16:9 until the author sets another, taken up by the box that holds it open. `auto` keeps the
	   ratio to the picture inside any hairline round the frame, and a wide shape in a narrow column stays as tall as the
	   players' controls need. */
	:where(.video__figure) :global(.so-video) {
		aspect-ratio: auto 16 / 9;
		min-height: 200px !important;
	}
	/* On the ink ground the hairline stands outside that height. */
	:where(.video--tone-inverse .video__figure) :global(.so-video) {
		min-height: 202px !important;
	}
	:where(.video__figure) :global(.so-video)::before {
		aspect-ratio: inherit !important;
	}
	:where(.video__figure) :global(.so-video:where(:not(.so-video--poster))) {
		background-color: color-mix(in srgb, currentColor 6%, transparent) !important;
		color: inherit !important;
	}
	:where(.video__figure) :global(:where(.so-video--poster) .so-video__play) {
		background-color: transparent !important;
		text-shadow: none !important;
	}
	:where(.video__figure) :global(.so-video__icon) {
		box-sizing: border-box;
		width: var(--so-space-2xl) !important;
		height: var(--so-space-2xl) !important;
		margin: 0 !important;
		padding: calc(var(--so-space-2xl) * 0.3) !important;
		border-radius: 0 !important;
		background-color: var(--video-mark) !important;
		color: var(--video-mark-on);
	}
	@media (hover: hover) {
		:where(.video__figure) :global(:where(.so-video__play:hover) .so-video__icon) {
			background-color: var(--video-mark-hover) !important;
			color: var(--video-mark-hover-on);
		}
	}
	:where(.video__figure) :global(.so-video__label) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	:where(.video__figure) :global(.so-video__note) {
		position: absolute;
		inset-block-end: var(--so-space-sm);
		inset-inline-end: var(--so-space-sm);
		max-width: calc(100% - 2 * var(--so-space-sm));
		padding: 0 var(--so-space-sm);
		font-size: var(--so-text-small-size) !important;
		line-height: var(--so-text-small-line-height);
		opacity: 1 !important;
		background-color: var(--video-mark);
		color: var(--video-mark-on);
	}
	@media (forced-colors: active) {
		:where(.video__figure) :global(.so-video__icon) {
			border: 1px solid CanvasText;
		}
	}

	/*
	 * Play fills the frame, which clips: its ring is drawn inside the frame's edge, 2px of the paper colour over a band of
	 * ink, so it reads over the empty frame and over any poster. The runtime's own ring weighs more than one class, so
	 * this one holds with !important. In forced colours the ring takes the system's focus colour.
	 */
	/* Broadsheet has no motion: the ring is there the moment Play takes focus, not after a frame of the browser's own. */
	:where(.video__figure) :global(.so-video__play) {
		transition-property: none;
	}
	:where(.video__figure) :global(.so-video__play:where(:focus-visible)) {
		outline: 2px solid var(--so-color-on-inverse) !important;
		outline-offset: -4px !important;
		box-shadow: inset 0 0 0 6px var(--so-color-inverse);
	}
	@media (forced-colors: active) {
		:where(.video__figure) :global(.so-video__play:where(:focus-visible)) {
			outline-color: Highlight !important;
		}
	}
	/* A caption takes its figure's width, at the small size (REVIEW.md D4). */
	.video__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.video--tone-inverse) .video__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From desktop, align the introduction with the top of the figure, so a
	   long headline keeps a few lines. */
	@media (min-width: 1024px) {
		.video__inner:where(:has(> .video__head):has(> .video__figure)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--video-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
	}

	.video__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.video__eyebrow:where(:only-child) {
		margin-block-end: 0;
	}

	:where(.video__figure) :global(.so-video) {
		container: picture / inline-size;
	}
	:where(.video--whole) :global(img.so-video__poster) {
		object-fit: contain !important;
		background-color: var(--so-color-inverse);
	}
	/* A light Play square can sit on a pale poster and a dark one on a night shot. */
	:where(.video__figure) :global(:where(.so-video--poster) .so-video__icon),
	:where(.video__figure) :global(:where(.so-video--poster) .so-video__note) {
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--video-mark-on) 76%, transparent);
	}
	/* The short provider line must have room to wrap without sitting on Play. */
	@container picture (width < 18rem) {
		:where(.video__figure) :global(:where(.so-video__play) .so-video__note) {
			position: static;
			max-width: 100%;
			align-self: end;
			margin-block-start: auto;
		}
		:where(.video__figure) :global(.so-video__icon) {
			flex: none;
			margin-block-start: auto !important;
		}
	}
	.video__credit {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.video__credit:where(:first-child) {
		margin-block-start: var(--so-space-sm);
	}
	.video__transcript {
		margin-block-start: var(--so-space-sm);
	}
	.video__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		inline-size: fit-content;
		max-inline-size: 100%;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		cursor: pointer;
		list-style: none;
	}
	.video__summary::-webkit-details-marker {
		display: none;
	}
	.video__summary::before {
		content: '+';
		flex: none;
		inline-size: 1ch;
		font-size: var(--so-text-body-size);
	}
	.video__summary:where(details[open] > *)::before {
		content: '\2212';
	}
	@media (hover: hover) {
		.video__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
		}
	}
	:where(.video__transcript) :global(.video__text) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		max-inline-size: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-md);
	}
</style>
