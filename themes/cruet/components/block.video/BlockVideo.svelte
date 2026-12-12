<script>
	/**
	 * Video, Cruet's widescreen on a mat: the player in a 16:9 frame, sitting in a paper mat (a thin padded hairline in the card
	 * and dark tones; bare when plain), with the caption beneath it on a dotted rule. The warm brown ground and square
	 * corners replace the player's own black and round button. Its tone is a modifier class.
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
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.video-block) {
		--video-block-ink: var(--so-color-text);
		--video-block-quiet: var(--so-color-muted);
		--video-block-edge: var(--so-color-border);
		--video-block-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--video-block-mat: transparent;
		--video-block-pad: 0px;
	}
	:where(.video-block--tone-card) {
		--video-block-mat: var(--so-color-surface);
		--video-block-pad: var(--so-space-xs);
	}
	:where(.video-block--tone-inverse) {
		--video-block-mat: var(--so-color-inverse);
		--video-block-pad: var(--so-space-xs);
		--video-block-ink: var(--so-color-on-inverse);
		--video-block-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--video-block-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--video-block-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
	}
	/* The figure is a paper mat around the picture (in the card and dark tones); plain, it is only the picture. */
	.video-block {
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
	:where(.video-block--tone-default) {
		border-color: transparent;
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
	:where(.video-block--tone-default) .video-block__caption {
		padding-inline: 0;
	}
	/* design-lint-allow selector-weight: the runtime player's rules weigh two classes, so these repeat the class to outweigh them */
	:where(.video-block) :global(.so-video.so-video.so-video) {
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Widescreen unless its shape is set, and taller when a long title needs it: clipping rather than hiding what runs
	   over keeps the height its words ask for. */
	/* design-lint-allow selector-weight: outweighs the runtime player's own minimum height */
	:where(.video-block) :global(.so-video.so-video.so-video.so-video) {
		aspect-ratio: 16 / 9;
		min-block-size: auto;
		overflow: clip;
	}
	/* What holds the frame open keeps the player's own shape. */
	/* design-lint-allow selector-weight: matches the runtime player's weight */
	:where(.video-block) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}
	/* design-lint-allow selector-weight: matches the runtime player's weight */
	:where(.video-block) :global(.so-video__icon.so-video__icon.so-video__icon) {
		border-radius: var(--so-radius-sm);
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
