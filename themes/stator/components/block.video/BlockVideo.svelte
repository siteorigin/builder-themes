<script>
	/**
	 * Video: one video and an optional mono caption, in a figure with nothing around it for the column, slot or design
	 * it is placed in; the card and dark tones put it on a panel.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a Play button on its poster
	 * and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. With no video, or one it cannot play, nothing shows.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const empty = $derived(!parseVideoUrl(url));
</script>

<figure class={['video-block', `video-block--tone-${variant_tone}`, empty && `video-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<VideoPlayer {url} {title} {poster} {playback} class={['video-block__player', so_o?.player]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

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
	:where(.video-block) :global(.video-block__player:where(.so-video)) {
		aspect-ratio: 16 / 9;
	}
	:where(.video-block) :global(.video-block__player:where(.so-video))::before {
		aspect-ratio: inherit !important;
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
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
