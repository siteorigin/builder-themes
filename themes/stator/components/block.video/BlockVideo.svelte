<script>
	/**
	 * Video: one video and an optional mono caption, in a figure with nothing around it for the column, slot or design
	 * it is placed in; the card and dark tones put it on a panel.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a Play button on its poster
	 * and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. A transcript can stand alone while the video is being replaced.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		caption = '',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const video = $derived(parseVideoUrl(url));
</script>

{#if so_editing || video || has(transcript)}
<figure class={['video-block', `video-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if video || so_editing}
		<div class={['video-block__screen', so_o?.player]}>
			<div class={['video-block__size', so_o?.shape]} aria-hidden="true"></div>
			<VideoPlayer {url} title={has(title) ? title : caption} {poster} {playback} class="video-block__player" />
		</div>
	{/if}
	{#if has(transcript)}
		<details class="video-block__transcript" open={transcriptOpen}>
			<summary data-so-text={so_text?.('transcriptLabel')} class={['video-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	:where(.video-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 14%, transparent);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:where(.video-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-radius: var(--so-radius-lg);
	}
	:where(.video-block--tone-card, .video-block--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.video-block) {
		--video-block-muted: var(--so-color-muted);
		--video-block-rule: color-mix(in srgb, currentColor 14%, transparent);
		--video-block-edge: color-mix(in srgb, var(--so-color-text) 14%, transparent);
	}
	:where(.video-block--tone-inverse) {
		--video-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.video-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		margin: 0;
		min-width: 0;
	}
	/* The player is the frame; inside a card or a dark panel the panel is, so it drops its own hairline and shadow. */
	:where(.video-block) :global(.video-block__player) {
		box-sizing: border-box;
		border: 1px solid var(--video-block-edge);
		box-shadow: var(--so-shadow-md);
	}
	:where(.video-block--tone-card, .video-block--tone-inverse) :global(.video-block__player) {
		border: 0;
		box-shadow: none;
	}
	/* Share one grid cell between the chosen shape and the player. The shape
	   sets a minimum. A long title can still make the play button taller. */
	.video-block__screen {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.video-block__size {
		grid-area: 1 / 1;
		align-self: start;
		width: 100%;
		aspect-ratio: 16 / 9;
	}
	:where(.video-block__screen) :global(.video-block__player) {
		grid-area: 1 / 1;
		align-self: stretch;
		height: 100%;
	}
	:where(.video-block__screen) :global(.video-block__player)::before {
		aspect-ratio: auto !important;
	}
	:where(.video-block) :global(.so-video__label),
	:where(.video-block) :global(.so-video__note) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.video-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--video-block-muted);
	}
	.video-block__transcript {
		border-block-start: 1px solid var(--video-block-rule);
	}
	.video-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.video-block__summary::-webkit-details-marker {
		display: none;
	}
	.video-block__summary::after {
		content: '+';
		content: '+' / '';
		color: var(--video-block-muted);
	}
	:where(.video-block__transcript[open]) .video-block__summary::after {
		content: '–';
		content: '–' / '';
	}
	:where(.video-block) :global(.video-block__transcript-text) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--video-block-muted);
	}
	:where(.video-block__screen) :global(.so-video__note) {
		opacity: 1;
	}
	/* Keep the play label readable even over a white product screen on hover. */
	:where(.video-block__screen) :global(.so-video__poster) {
		opacity: 0.62;
	}
</style>
