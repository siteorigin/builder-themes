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
	/* Each tone paints its ground; the card is a softly framed panel. */
	:where(.video-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	:where(.video-block--tone-card) {
		padding: var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface-alt);
	}
	:where(.video-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.video-block {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.video-block__caption {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}
</style>
