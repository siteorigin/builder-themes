<script>
	/**
	 * Video, Cruet's widescreen on a mat: a film in a frame, sitting in a paper mat (a thin padded hairline in the card
	 * and dark tones; bare when plain), with the caption beneath it on a dotted rule. The warm brown ground and square
	 * corners replace the player's own black and round button. Its tone is a modifier class.
	 */
	import { visitorText } from '../runtime/visitor-text.js';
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
		variant_shape = 'wide',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const video = $derived(parseVideoUrl(url));
	// A host supplies its own fallback title. A file needs a name even without a caption.
	const name = $derived(has(title) ? title : has(caption) ? caption : video?.provider === 'file' ? text().videoPlay : '');
</script>

<figure hidden={!video && !so_editing} class={['video-block', variant_tone !== 'default' && `video-block--tone-${variant_tone}`, `video-block--shape-${variant_shape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<VideoPlayer {url} title={name} {poster} {playback} class={so_o?.player} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.video-block) {
		--video-block-ink: currentColor;
		--video-block-quiet: var(--so-surface-ink, var(--so-color-muted));
		--video-block-edge: transparent;
		--video-block-rule: color-mix(in srgb, currentColor 38%, transparent);
		--video-block-mat: transparent;
		--video-block-pad: 0px;
	}
	:where(.video-block--tone-card) {
		--video-block-mat: var(--so-color-surface);
		--video-block-ink: var(--so-color-text);
		--video-block-edge: var(--so-color-border);
		--video-block-pad: var(--so-space-mat, var(--so-space-xs));
	}
	:where(.video-block--tone-inverse) {
		--video-block-mat: var(--so-color-inverse);
		--video-block-pad: var(--so-space-mat, var(--so-space-xs));
		--video-block-ink: var(--so-color-on-inverse);
		--video-block-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--video-block-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--video-block-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
	}
	/* The figure is a paper mat around the picture (in the card and dark tones); plain, it is only the picture. */
	.video-block:where(:not([hidden])) {
		min-inline-size: 0;
		inline-size: 100%;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
		padding: var(--video-block-pad);
		border: 1px solid var(--video-block-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--video-block-mat);
		color: var(--video-block-ink);
	}
	.video-block__caption {
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-2xs) var(--so-space-2xs);
		border-block-start: 1px dotted var(--video-block-rule);
		color: var(--video-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.video-block:not(.video-block--tone-card, .video-block--tone-inverse)) .video-block__caption {
		padding-inline: 0;
	}
	/* design-lint-allow selector-weight: the runtime player's rules weigh two classes, so these repeat the class to outweigh them */
	:where(.video-block) :global(.so-video.so-video.so-video) {
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The host needs room for its controls. A long title can make the frame taller still. */
	/* design-lint-allow selector-weight: outweighs the runtime player's own minimum height */
	:where(.video-block) :global(.so-video.so-video.so-video.so-video) {
		aspect-ratio: var(--film-shape, 16 / 9);
		min-block-size: auto;
		overflow: clip;
	}
	/* What holds the frame open keeps the player's own shape. */
	/* design-lint-allow selector-weight: matches the runtime player's weight */
	:where(.video-block) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}

	/* Tall films keep a readable height, including in a wide column. The player still accepts a custom crop. */
	.video-block:where(.video-block--shape-cinema) {
		--film-shape: 21 / 9;
	}
	.video-block:where(.video-block--shape-square) {
		--film-shape: 1;
		max-inline-size: min(100%, 40rem);
	}
	.video-block:where(.video-block--shape-portrait) {
		--film-shape: 9 / 16;
		max-inline-size: min(100%, 26rem);
	}
	/* A bright poster still leaves enough contrast for the title and the name of the host on hover. */
	:where(.video-block) :global(.so-video__poster) {
		opacity: 0.62;
	}
	/* design-lint-allow selector-weight: match the player's note */
	:where(.video-block) :global(.so-video__note.so-video__note) {
		opacity: 1;
	}
	/* design-lint-allow selector-weight: match the player's play icon */
	:where(.video-block) :global(.so-video__icon.so-video__icon.so-video__icon) {
		border-radius: var(--so-radius-sm);
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		background: color-mix(in srgb, currentColor 10%, transparent);
	}
</style>
