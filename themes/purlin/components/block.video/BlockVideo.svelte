<script>
	/**
	 * Video, plain: one video and an optional caption, in a figure with nothing around it for the column, slot or design
	 * it is placed in. Its tone is a modifier class for the theme to design. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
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
	/*
	 * Purlin's video: a squared 16:9 frame (the runtime's player, or its Play button over the poster until a visitor
	 * presses it) and a plain caption set off by a hairline. The card tone is a squared panel; the dark tone sets the
	 * frame in the dark ground. The frame's corners come from the radius token, set smaller here.
	 */
	:where(.video-block--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.video-block--tone-card) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.video-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.video-block {
		--so-radius-lg: var(--so-radius-sm);
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) { padding: var(--so-space-sm); }
	.video-block:where(.video-block--tone-card) { border: 1px solid var(--so-color-border); }
	.video-block__caption {
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.video-block--tone-inverse) .video-block__caption { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); color: color-mix(in srgb, currentColor 78%, transparent); }
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
