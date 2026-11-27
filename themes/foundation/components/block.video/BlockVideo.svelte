<script>
	/**
	 * Compact video: one YouTube or Vimeo video with an optional caption, sized to its column. Foundation theme code
	 * component (a block).
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a Play button that names the video and its host, and loads
	 * the host's player only when a visitor presses it. An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		title = '',
		url = '',
		caption = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<figure class={['so-video-block', `so-video-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<VideoPlayer {url} {title} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class="so-video-block__caption">{caption}</figcaption>{/if}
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
	.so-video-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
</style>
