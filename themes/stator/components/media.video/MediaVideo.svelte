<script>
	/**
	 * Video: an eyebrow, a heading and supporting copy in a rail, then one video in the site's runtime player, framed
	 * with a hairline and the one shadow.
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import SoRichText from '../runtime/RichText.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		introPosition = 'top',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const video = $derived(parseVideoUrl(url));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if video || so_editing || has(transcript) || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'video', 'so-section', `video--tone-${variant_tone}`,
		`video--layout-${variant_layout}`, `video--intro-${introPosition}`,
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if video || so_editing || has(transcript)}
			<div class={['video__main', so_o?.media]}>
				{#if video || so_editing}
					<div class={['video__screen', so_o?.player]}>
						<div class={['video__size', so_o?.shape]} aria-hidden="true"></div>
						<VideoPlayer {url} title={has(title) ? title : heading} {poster} {playback} class="video__player" />
					</div>
				{/if}
				{#if has(transcript)}
					<details class="video__transcript" open={transcriptOpen}>
						<summary data-so-text={so_text?.('transcriptLabel')} class={['video__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.video__main {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		min-width: 0;
	}
	.video__inner {
		--video-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.video__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.video__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		color: var(--so-color-accent);
	}
	.video__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.video__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.video) {
		--video-muted: var(--so-color-muted);
		--video-edge: color-mix(in srgb, var(--so-color-text) 14%, transparent);
	}
	:where(.video--tone-inverse) {
		--video-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--video-edge: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	/* The player is the frame: a hairline, the large radius it draws and the one shadow, with its words in mono. */
	:where(.video__inner) :global(.video__player) {
		box-sizing: border-box;
		border: 1px solid var(--video-edge);
		box-shadow: var(--so-shadow-md);
	}
	:where(.video--tone-inverse) :global(.video__player) {
		box-shadow: none;
	}
	/* Share one grid cell between the chosen shape and the player. The shape
	   sets a minimum. A long title can still make the play button taller. */
	.video__screen {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.video__size {
		grid-area: 1 / 1;
		align-self: start;
		width: 100%;
		aspect-ratio: 16 / 9;
	}
	:where(.video__screen) :global(.video__player) {
		grid-area: 1 / 1;
		align-self: stretch;
		height: 100%;
	}
	:where(.video__screen) :global(.video__player)::before {
		aspect-ratio: auto !important;
	}
	:where(.video__inner) :global(.so-video__label),
	:where(.video__inner) :global(.so-video__note) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.video__transcript {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.video__summary {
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
	.video__summary::-webkit-details-marker {
		display: none;
	}
	.video__summary::after {
		content: '+';
		content: '+' / '';
		color: var(--video-muted);
	}
	:where(.video__transcript[open]) .video__summary::after {
		content: '–';
		content: '–' / '';
	}
	:where(.video__main) :global(.video__transcript-text) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--video-muted);
	}
	.video__screen :global(:where(.so-video__note)) {
		opacity: 1;
	}
	/* Keep the play label readable even over a white product screen on hover. */
	:where(.video__screen) :global(.so-video__poster) {
		opacity: 0.62;
	}
	:where(.video--layout-above) .video__transcript {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.video--layout-above) .video__intro {
		justify-items: center;
		text-align: center;
	}
	.video__intro,
	.video__main {
		grid-column: 1 / -1;
		min-width: 0;
	}
	/* A placement can be much narrower than the site. The two sides share
	   one row only when the container has room and both have content. */
	@media (min-width: 1024px) {
		:where(.video--layout-default, .video--layout-media-start) .video__inner:where(:has(> .video__intro):has(> .video__main)) {
			--video-columns: max(2, var(--so-grid-columns));
			--video-rail: round(max(1, min(var(--video-columns) - 1, var(--video-columns) * var(--video-split) / 12)), 1);
			grid-template-columns: repeat(var(--video-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 3%);
			align-items: start;
		}
		@container (min-width: 46rem) {
			:where(.video--layout-default) .video__intro:where(:not(:only-child)) {
				grid-column: 1 / span var(--video-rail);
			}
			:where(.video--layout-default) .video__main:where(:not(:only-child)) {
				grid-column: calc(var(--video-rail) + 1) / -1;
			}
			:where(.video--layout-media-start) .video__intro:where(:not(:only-child)) {
				grid-column: calc(var(--video-columns) - var(--video-rail) + 1) / -1;
				grid-row: 1;
			}
			:where(.video--layout-media-start) .video__main:where(:not(:only-child)) {
				grid-column: 1 / span calc(var(--video-columns) - var(--video-rail));
				grid-row: 1;
			}
			:where(.video--intro-center:not(.video--layout-above)) .video__intro {
				align-self: center;
			}
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		@container (min-width: 46rem) {
			:where(.video--intro-sticky:not(.video--layout-above)) .video__intro:where(:not(:only-child)) {
				position: sticky;
				top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
</style>
