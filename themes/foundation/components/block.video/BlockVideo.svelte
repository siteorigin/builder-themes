<script>
	/**
	 * Compact video: one YouTube or Vimeo video with an optional caption, sized to its column. Foundation theme code
	 * component (a block).
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a Play button that names the video and its host, and loads
	 * the host's player only when a visitor presses it. An empty or unsupported address shows no player.
	 */
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let { title = '', url = '', caption = '', variant = 'default', class: className = '' } = $props();
	const text = (v) => (typeof v === 'string' ? v : '');
	const captionText = $derived(text(caption).trim());
</script>

<figure class={['so-video-block', 'so-video-block--' + variant, className]}>
	<VideoPlayer url={text(url)} title={text(title)} />
	{#if captionText}<figcaption class="so-video-block__caption">{caption}</figcaption>{/if}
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
	.so-video-block--card {
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
	}
	.so-video-block--inverse {
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-radius: var(--so-radius-lg);
	}
	.so-video-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
</style>
