<script>
	/**
	 * Video: one video and an optional caption, in a figure for a column, a slot or a design to place. Plain sits on the
	 * page with a hairline frame; Card is a white ruled panel with the frame to its edges and the caption beneath a
	 * hairline; Dark is the inverse ground. The idle frame is the designed state: ink ground ruled like paper, the
	 * title, and a lime play mark (a small cue, with dark ink), never a bare black box.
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
	<div class="video-block__frame"><VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} /></div>
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* design-lint-allow-component selector-weight: the runtime's own video elements are styled by two-class rules (their class and Svelte's scope class), so reaching them from this block takes the block's class too; none of them is a part, and the block's own parts are one class. */
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		margin: 0;
	}
	/* Plain sits straight on the page; Card and Dark are the one ruled panel, clipped to its corners. */
	.video-block:where(.video-block--tone-default) {
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) {
		gap: 0;
		overflow: hidden;
		border-radius: var(--so-radius-md);
	}
	.video-block:where(.video-block--tone-card) {
		border: var(--so-border-default);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * The runtime's frame, redrawn on the theme's grounds: ink, ruled lightly like paper, with a 10 px corner. In a panel
	 * the panel clips the corners and the frame runs to the edges.
	 */
	.video-block :global(.so-video) {
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-inverse);
		background-image: repeating-linear-gradient(to bottom, transparent 0 39px, color-mix(in srgb, var(--so-color-on-inverse) 5%, transparent) 39px 40px);
		color: var(--so-color-on-inverse);
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) :global(.so-video) {
		border-radius: 0;
	}
	.video-block:where(.video-block--tone-inverse) :global(.so-video) {
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
	}
	/* The play mark: the one lime cue, dark ink on it. */
	.video-block :global(.so-video__icon) {
		width: 3.5rem;
		height: 3.5rem;
		padding: 0.95rem;
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.video-block :global(.so-video__play:hover .so-video__icon) {
			background: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-on-inverse));
		}
	}
	.video-block :global(.so-video__label) {
		font-family: var(--so-text-button-family);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.video-block :global(.so-video__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.video-block :global(.so-video__note) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* The caption: small, muted, plainly under the picture; inside a panel it takes the panel's inset. */
	.video-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.video-block--tone-card, .video-block--tone-inverse) .video-block__caption {
		padding: var(--so-space-sm) var(--so-space-md);
	}
	:where(.video-block--tone-card) .video-block__caption {
		border-block-start: var(--so-border-default);
	}
	:where(.video-block--tone-inverse) .video-block__caption {
		color: var(--so-color-on-inverse);
	}

	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
	/* The frame's shape is the player's own, and what holds its height takes it from there; a long title still makes it taller. */
	.video-block__frame {
		width: 100%;
		min-width: 0;
	}
	:where(.video-block__frame) :global(.so-video) {
		box-sizing: content-box;
		aspect-ratio: 16 / 9;
	}
	:where(.video-block__frame) :global(.so-video.so-video.so-video.so-video.so-video) {
		min-height: auto;
		overflow: clip;
	}
	:where(.video-block__frame) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}
</style>
