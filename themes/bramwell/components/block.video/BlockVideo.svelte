<script>
	/**
	 * Video, Bramwell: a video in the runtime's own hairline frame with a small muted caption under it, no box around it; the Card and
	 * Dark tones set it in a flat panel.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a Play button on its poster
	 * and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. With no video, or one it cannot play, nothing shows.
	 */
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		captionLink = null,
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

<div class={['video-block', variant_tone !== 'default' && `video-block--tone-${variant_tone}`, empty && !has(transcript) && 'video-block--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
	{#if has(caption) && !empty}
		<p class={['video-block__caption', so_o?.caption]}>
			<SoLink data-so-text={so_text?.('caption')} link={captionLink} appearance="link">{caption}</SoLink>
		</p>
	{/if}
	{#if has(transcript)}
		<details class="video-block__transcript" open={transcriptOpen || empty}>
			<summary class={['video-block__summary', so_o?.transcriptLabel]}>
				<SoIcon name="plus" class="video-block__toggle-icon" />
				<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
</div>

<style>
	/* Plain has no ground: its caption takes the colour of the text around it, so it reads on a dark section as on a
	   light one. The Card, Muted and Dark tones paint their own. */
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		overflow-wrap: anywhere;
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.video-block:where(.video-block--tone-card) {
		padding: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-muted) {
		padding: var(--so-space-sm);
		border: 1px solid transparent;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-inverse) {
		padding: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video-block__caption {
		max-width: 44em;
		color: color-mix(in srgb, currentColor 82%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.video-block__caption) :global(a) {
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		min-height: 44px;
		color: inherit;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .video-block--empty {
		display: none !important;
	}

	/* A transcript can be read without opening a player. */
	.video-block__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.video-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}
	:where(.video-block__summary) :global(.video-block__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.video-block__transcript) :global(.video-block__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.video-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
