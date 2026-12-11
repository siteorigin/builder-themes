<script>
	/**
	 * Video: one video and an optional caption, its frame square-cornered to the theme's small radius, the caption under it small and quiet
	 * after a short hairline. Plain sits on the page's ground; Card and Dark give it a ground of its own, padded. A
	 * block: it goes inside a column, a grid cell or a component's slot.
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
		--video-block-quiet: var(--so-color-muted);
		--video-block-rule: var(--so-color-border);
	}
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	/* Plain paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.video-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video-block--tone-card) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: inset 0 0 0 1px var(--so-color-border);
	}
	:where(.video-block--tone-inverse) {
		--video-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--video-block-rule: color-mix(in srgb, currentColor 30%, transparent);
		padding: var(--so-space-md);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.video-block) > :global(:where(:first-child)) {
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	.video-block__caption {
		max-width: 40em;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--video-block-rule);
		color: var(--video-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
