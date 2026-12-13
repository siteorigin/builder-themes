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
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class={['video__main', so_o?.media]}>
			<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
		</div>
	</div>
</section>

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
		min-width: 0;
	}
	.video__main:where(:empty) {
		display: none;
	}
	.video__inner {
		--video-split: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.video__intro {
		display: grid;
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
		--video-rule: color-mix(in srgb, currentColor 14%, transparent);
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
	:where(.video__inner) :global(.video__player:where(.so-video)) {
		aspect-ratio: 16 / 9;
	}
	:where(.video__inner) :global(.video__player:where(.so-video))::before {
		aspect-ratio: inherit !important;
	}
	:where(.video__inner) :global(.so-video__label),
	:where(.video__inner) :global(.so-video__note) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	@media (min-width: 1024px) {
		.video__inner:where(:has(> .video__intro)) {
			--video-columns: max(2, var(--so-grid-columns));
			--video-rail: round(max(1, min(var(--video-columns) - 1, var(--video-columns) * var(--video-split) / 12)), 1);
			grid-template-columns: repeat(var(--video-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.video__intro {
			grid-column: 1 / span var(--video-rail);
		}
		:where(.video__inner:has(> .video__intro)) .video__main {
			grid-column: calc(var(--video-rail) + 1) / -1;
		}
	}
</style>
