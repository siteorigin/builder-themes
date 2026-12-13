<script>
	/**
	 * Broadsheet's video is a captioned figure: the player across the column, square-cornered, and under it the caption
	 * line in the label face, small and quiet, as every picture in the theme has. On the page's own ground there is no
	 * edge or padding; the card and dark tones paint a ground and hold the figure inside it.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a small square Play mark on
	 * its undimmed poster (REVIEW.md D53) and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. With no video, or one it cannot play, nothing shows to visitors; the
	 * editor keeps the empty frame and its note so a video can be added.
	 */
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = 'Night crossing on the Eastside ferry',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		posterFit = 'crop',
		credit = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		caption = 'Filmed on the last night crossing of the Eastside ferry, for the lead essay of Issue 13.',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A transcript can stand on its own. Edit always keeps the frame to fill.
	const hasFrame = $derived(so_editing || !!parseVideoUrl(url));
	const hasCaption = $derived(has(caption) || has(credit) || has(transcript));
</script>

<figure class={['video-block', `video-block--tone-${variant_tone}`, !hasFrame && !has(transcript) && 'video-block--empty', posterFit === 'whole' && 'video-block--whole', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if hasFrame}
		<VideoPlayer {url} title={has(title) ? title : caption} {poster} {playback} class={so_o?.player} />
	{/if}
	{#if hasCaption}
		<figcaption>
			{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</p>{/if}
			{#if has(credit)}<p data-so-text={so_text?.('credit')} class={['video-block__credit', so_o?.credit]}>{credit}</p>{/if}
			{#if has(transcript)}
				<details open={openTranscript} class="video-block__transcript">
					<summary data-so-text={so_text?.('transcriptLabel')} class={['video-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__text', so_o?.transcript]} />
				</details>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	.video-block {
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		margin: 0;
		container-type: inline-size;
		/* Plain paints nothing: the figure takes the column's own ground and ink, and its caption a quieter share of
		   that ink (about 7:1 on the page’s paper and on a soft ground); on a dark or brand section, its ink at full strength. */
		--video-quiet: var(--so-surface-ink, color-mix(in srgb, currentColor 76%, transparent));
	}
	.video-block:where(.video-block--tone-default) {
		--so-surface-ink: inherit;
	}
	.video-block:where(.video-block--tone-card) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--video-quiet: var(--so-color-muted);
	}
	.video-block:where(.video-block--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
		--video-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The caption line under the frame: the label face, small and quiet, as wide as the frame (REVIEW.md D4). */
	.video-block__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--video-quiet);
		text-wrap: pretty;
	}

	/*
	 * The cover before the player loads, as the video section's (REVIEW.md D53): the poster as it is, with no cover
	 * over the picture, and one small mark on it to play, a square of the text colour with the triangle in its ground,
	 * brand red on hover. No words over the frame: the play label and the video's name stay the button's name for screen
	 * readers, hidden from sight, and the note of where the player loads from sits small in the frame's bottom corner.
	 * With no poster the frame is the gallery's mat (D51), not a black box. The runtime's player rules weigh two classes
	 * and more, so these hold with !important.
	 */
	.video-block {
		--video-mark: var(--so-color-text);
		--video-mark-on: var(--so-color-background);
		--video-mark-hover: var(--so-color-brand);
		--video-mark-hover-on: var(--so-color-on-brand);
	}
	.video-block:where(.video-block--tone-inverse) {
		--video-mark: var(--so-color-on-inverse);
		--video-mark-on: var(--so-color-inverse);
		--video-mark-hover: var(--so-color-accent);
		--video-mark-hover-on: var(--so-color-inverse);
	}
	/* The frame's shape, 16:9 until the author sets another, taken up by the box that holds it open. `auto` keeps the
	   ratio to the picture inside any hairline round the frame, and a wide shape in a narrow column stays as tall as the
	   players' controls need. */
	:where(.video-block) :global(.so-video) {
		aspect-ratio: auto 16 / 9;
		min-height: 200px !important;
	}
	:where(.video-block) :global(.so-video)::before {
		aspect-ratio: inherit !important;
	}
	:where(.video-block) :global(.so-video:where(:not(.so-video--poster))) {
		background-color: color-mix(in srgb, currentColor 6%, transparent) !important;
		color: inherit !important;
	}
	:where(.video-block) :global(:where(.so-video--poster) .so-video__play) {
		background-color: transparent !important;
		text-shadow: none !important;
	}
	:where(.video-block) :global(.so-video__icon) {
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
		:where(.video-block) :global(:where(.so-video__play:hover) .so-video__icon) {
			background-color: var(--video-mark-hover) !important;
			color: var(--video-mark-hover-on);
		}
	}
	:where(.video-block) :global(:where(.so-video__label, .so-video__title)) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	:where(.video-block) :global(.so-video__note) {
		position: absolute;
		inset-block-end: var(--so-space-sm);
		inset-inline-end: var(--so-space-sm);
		max-width: calc(100% - 2 * var(--so-space-sm));
		padding: 0 var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size) !important;
		line-height: var(--so-text-small-line-height);
		opacity: 1 !important;
		background-color: var(--video-mark);
		color: var(--video-mark-on);
	}
	@media (forced-colors: active) {
		:where(.video-block) :global(.so-video__icon) {
			border: 1px solid CanvasText;
		}
	}

	/*
	 * Play fills the frame, which clips: its ring is drawn inside the frame's edge, 2px of the paper colour over a band of
	 * ink, so it reads over the empty frame and over any poster. The runtime's own ring weighs more than one class, so
	 * this one holds with !important. In forced colours the ring takes the system's focus colour.
	 */
	/* Broadsheet has no motion: the ring is there the moment Play takes focus, not after a frame of the browser's own. */
	:where(.video-block) :global(.so-video__play) {
		transition-property: none;
	}
	:where(.video-block) :global(.so-video__play:where(:focus-visible)) {
		outline: 2px solid var(--so-color-on-inverse) !important;
		outline-offset: -4px !important;
		box-shadow: inset 0 0 0 6px var(--so-color-inverse);
	}
	@media (forced-colors: active) {
		:where(.video-block) :global(.so-video__play:where(:focus-visible)) {
			outline-color: Highlight !important;
		}
	}
	.video-block:where(.video-block--empty) {
		display: none !important;
	}

	:where(.video-block) :global(.so-video) {
		container: picture / inline-size;
	}
	:where(.video-block--whole) :global(img.so-video__poster) {
		object-fit: contain !important;
		background-color: var(--so-color-inverse);
	}
	/* A light Play square can sit on a pale poster and a dark one on a night shot. */
	:where(.video-block) :global(:where(.so-video--poster) .so-video__icon),
	:where(.video-block) :global(:where(.so-video--poster) .so-video__note) {
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--video-mark-on) 76%, transparent);
	}
	/* The short provider line must have room to wrap without sitting on Play. */
	@container picture (width < 18rem) {
		:where(.video-block) :global(:where(.so-video__play) .so-video__note) {
			position: static;
			max-width: 100%;
			align-self: end;
			margin-block-start: auto;
		}
		:where(.video-block) :global(.so-video__icon) {
			flex: none;
			margin-block-start: auto !important;
		}
	}
	.video-block__credit {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.video-block__credit:where(:first-child) {
		margin-block-start: var(--so-space-sm);
	}
	.video-block__transcript {
		margin-block-start: var(--so-space-sm);
	}
	.video-block__summary {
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
	.video-block__summary::-webkit-details-marker {
		display: none;
	}
	.video-block__summary::before {
		content: '+';
		flex: none;
		inline-size: 1ch;
		font-size: var(--so-text-body-size);
	}
	.video-block__summary:where(details[open] > *)::before {
		content: '\2212';
	}
	@media (hover: hover) {
		.video-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
		}
	}
	:where(.video-block__transcript) :global(.video-block__text) {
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
