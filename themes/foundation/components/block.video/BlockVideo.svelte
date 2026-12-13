<script>
	/**
	 * Compact video: one video with an optional caption, sized to its column, a YouTube or Vimeo video or an MP4 or
	 * WebM video file. Foundation theme code component (a block).
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a hosted video's Play button, naming the video and its host over
	 * the poster, and loads the host's player only when a visitor presses it; a video file plays in the browser's own
	 * player, with controls or as a muted loop (playback). An empty or unsupported video shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = null,
		playback = 'controls',
		caption = '',
		captionAlign = 'start',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const source = $derived(parseVideoUrl(url));
	const empty = $derived(!source);
	// A file has no host to name it. Use the visible text when its title is blank.
	const playerTitle = $derived(source?.provider === 'file' && !has(title) ? caption : title);
</script>

<figure
	class={[
		'so-video-block',
		`so-video-block--tone-${variant_tone}`,
		`so-video-block--layout-${variant_layout}`,
		`so-video-block--align-${captionAlign}`,
		empty && `so-video-block--empty`,
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<VideoPlayer {url} title={playerTitle} {poster} {playback} class={['so-video-block__object', so_o?.player]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['so-video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* Plain has no background of its own: its caption takes the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-video-block:where(.so-video-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-video-block:where(.so-video-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.so-video-block) :global(.so-video-block__object) {
		margin-inline: auto;
	}
	.so-video-block:where(.so-video-block--layout-beside:has(> .so-video-block__caption)) {
		flex-flow: row wrap;
		gap: var(--so-space-lg);
	}
	:where(.so-video-block--layout-beside:has(> .so-video-block__caption)) :global(.so-video-block__object) {
		flex: 3 1 min(100%, 24rem);
	}
	:where(.so-video-block--layout-beside) .so-video-block__caption {
		flex: 1 1 min(100%, 12rem);
		min-width: 0;
	}
	:where(.so-video-block--layout-above) .so-video-block__caption {
		order: -1;
	}
	:where(.so-video-block--align-center) .so-video-block__caption {
		text-align: center;
		margin-inline: auto;
	}
	:where(.so-video-block--align-end) .so-video-block__caption {
		text-align: end;
		margin-inline-start: auto;
	}
	.so-video-block__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-video-block--empty {
		display: none !important;
	}
</style>
