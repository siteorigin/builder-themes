<script>
	/**
	 * Compact video: one video with an optional caption, sized to its column, a YouTube or Vimeo video or an MP4 or
	 * WebM video file. Plain on paper, a strong-edged square box as Card, a solid ink field as Dark, with a caption.
	 * Rondo theme code component (a block).
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a hosted video's Play button, naming the video and its host over
	 * the poster, and loads the host's player only when a visitor presses it; a video file plays in the browser's own
	 * player, with controls or as a muted loop. A transcript can stand alone if the film is unavailable.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = null,
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Empty placements stay in Edit for the author. A transcript is useful even before a film is attached.
	const empty = $derived(!parseVideoUrl(url) && !has(transcript));
</script>

<figure class={['so-video-block', variant_tone !== 'default' && `so-video-block--tone-${variant_tone}`, empty && `so-video-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['so-video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	{#if has(transcript)}
		<details class="so-video-block__transcript" open={openTranscript}>
			<summary class={['so-video-block__summary', so_o?.transcriptLabel]}>
				<SoIcon name="plus" class="so-video-block__toggle-icon" />
				<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['so-video-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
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
		border: var(--so-border-strong);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-video-block:where(.so-video-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-video-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
		overflow-wrap: anywhere;
	}
	.so-video-block__transcript {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		min-inline-size: 0;
	}
	.so-video-block__summary {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		gap: var(--so-space-xs);
		overflow-wrap: anywhere;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.so-video-block__summary) :global(.so-video-block__toggle-icon) {
		flex: none;
		inline-size: 1em;
		block-size: 1em;
	}
	:where(.so-video-block__transcript) :global(.so-video-block__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-xs);
		overflow-wrap: anywhere;
	}
	/* The same square play mark on a hosted film and its no-script link. Keeping the poster
	   a little darker also holds the host name legible over a white frame on hover. */
	.so-video-block :global(img:where(.so-video__poster)) {
		opacity: 0.76;
	}
	.so-video-block :global(button:where(.so-video__play)),
	.so-video-block :global(a:where(.so-video__play)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
		text-align: start;
	}
	.so-video-block :global(svg:where(.so-video__icon)) {
		width: 3.5rem;
		height: 3.5rem;
		padding: var(--so-space-sm);
		margin-block-end: var(--so-space-xs);
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.so-video-block :global(span:where(.so-video__label, .so-video__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		opacity: 1;
	}
	.so-video-block :global(span:where(.so-video__title)) {
		max-width: min(100%, 24ch);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.so-video-block :global(button:where(.so-video__toggle)) {
		border-radius: 0;
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the player sets the hovered icon background on two scoped classes */
		.so-video-block :global(.so-video__play:hover .so-video__icon) {
			background: var(--so-color-on-inverse);
			color: var(--so-color-inverse);
		}
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-video-block--empty {
		display: none !important;
	}
</style>
