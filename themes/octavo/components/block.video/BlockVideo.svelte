<script>
	/**
	 * Video.
	 * The move: a quiet player, a fixed 16:9 dark frame with square corners and a plain play mark (a hairline
	 * square, no circle), with the caption under it in muted small sans. Its tone is a modifier class: the card
	 * and dark tones pad and frame the figure.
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
	<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	:where(.video-block) {
		--video-block-muted: var(--so-color-muted);
	}
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	/* Each tone paints its ground at no specificity; the base stylesheet reads the tone class to colour links and
	   buttons for it. The card and dark grounds are padded and framed; the default sits on the page. */
	:where(.video-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		padding: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	:where(.video-block--tone-inverse) {
		--video-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
	}
	/* The frame is drawn by the runtime's VideoPlayer (a fixed ratio, with its own link or button when nothing has loaded),
	   so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.video-block :global(.so-video) {
		aspect-ratio: 16 / 9;
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The box owns its shape; what the runtime holds it open with keeps the least height a host's controls need. */
	.video-block :global(.so-video)::before {
		aspect-ratio: auto;
	}
	/* While its button shows, a long title makes the box taller than its shape, so no words are cut off. */
	.video-block :global(.so-video.so-video:has(> .so-video__play)) {
		min-height: auto;
		overflow: clip;
	}
	.video-block :global(.so-video__icon) {
		width: 3rem;
		height: 3rem;
		padding: 0.85rem;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: 0;
		background: transparent;
	}
	.video-block :global(.so-video__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video-block :global(.so-video__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	.video-block :global(.so-video__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}
	.video-block :global(.so-video__toggle) {
		border-radius: 0;
	}
	@media (hover: hover) {
		.video-block :global(.so-video__play:hover .so-video__icon) {
			background: color-mix(in srgb, currentColor 14%, transparent);
		}
	}
	.video-block__caption {
		max-width: 60ch;
		color: var(--video-block-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
