<script>
	/**
	 * Video.
	 * The move: a quiet player, a 16:9 dark frame with square corners and a plain play mark (a hairline
	 * square, no circle), with the caption under it in muted small sans. Its tone is a modifier class: the card
	 * and dark tones pad and frame the figure.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a Play button on its poster
	 * and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. With no video, or one it cannot play, nothing shows.
	 */
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		frameShape = 'wide',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const video = $derived(parseVideoUrl(url));
	const empty = $derived(!video);
	const text = visitorText();
	const accessibleTitle = $derived(video?.provider !== 'file' || has(title) ? title : has(caption) ? caption : text().videoPlay);
</script>

{#if !empty || so_editing}
	<figure class={['video-block', `video-block--tone-${variant_tone}`, `video-block--shape-${frameShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<VideoPlayer {url} title={accessibleTitle} {poster} {playback} class={so_o?.player} />
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.video-block) {
		--video-block-muted: var(--so-color-muted);
	}
	.video-block {
		overflow-wrap: anywhere;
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
		aspect-ratio: var(--octavo-video-ratio, 16 / 9);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Reserve the poster with the runtime's grid spacer. Its neighbouring
	   button can then grow taller than the ratio in a narrow column. */
	.video-block :global(.so-video:has(> .so-video__play)) {
		aspect-ratio: auto;
	}
	.video-block :global(.so-video)::before {
		aspect-ratio: var(--octavo-video-ratio, 16 / 9);
	}
	.video-block :global(.so-video__icon) {
		width: 3rem;
		height: 3rem;
		padding: var(--so-space-sm);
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

	:where(.video-block--shape-standard) {
		--octavo-video-ratio: 4 / 3;
	}
	:where(.video-block--shape-square) {
		--octavo-video-ratio: 1;
	}
	:where(.video-block--shape-vertical) {
		--octavo-video-ratio: 9 / 16;
	}
	.video-block:where(.video-block--shape-vertical) :global(.so-video) {
		max-inline-size: min(100%, 25rem);
	}
	/* A pale poster still needs a dark enough ground under the host notice. */
	.video-block :global(.so-video.so-video--poster .so-video__play) {
		background: color-mix(in srgb, var(--so-color-inverse) 78%, transparent);
	}
	.video-block :global(.so-video--poster .so-video__note) {
		color: var(--so-color-on-inverse);
	}
</style>
