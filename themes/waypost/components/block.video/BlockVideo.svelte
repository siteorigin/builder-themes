<script>
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		caption = '',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(parseVideoUrl(url));
</script>

{#if ready || so_editing}
	<figure class={['video-block', variant_tone !== 'default' && `video-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
		{#if has(transcript)}
			<details open={openTranscript} class="video-block__transcript">
				<summary class={['video-block__summary', so_o?.transcriptLabel]}>
					<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
					<span class="video-block__mark" aria-hidden="true"></span>
				</summary>
				<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__transcript-text', so_o?.transcript]} />
			</details>
		{/if}
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
		overflow-wrap: anywhere;
		color: inherit;
		--video-rule: color-mix(in srgb, currentColor 26%, transparent);
		--video-muted: currentColor;
		--video-accent: currentColor;
	}
	.video-block:where(.video-block--tone-card) {
		--video-rule: var(--so-color-border);
		--video-muted: var(--so-color-muted);
		--video-accent: var(--so-color-brand);
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--video-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--video-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--video-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--video-accent: var(--so-color-accent);
	}

	/* The caption hangs under the frame, start-aligned and small, with a hairline above it. */
	.video-block__caption {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--video-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--video-muted);
	}

	.video-block__transcript {
		width: 100%;
		border-block-start: 1px solid var(--video-rule);
	}
	.video-block__summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 44px;
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		color: var(--video-accent);
	}
	.video-block__summary::-webkit-details-marker {
		display: none;
	}
	.video-block__mark {
		position: relative;
		flex: none;
		width: 1em;
		height: 2px;
		background: currentColor;
	}
	:where(.video-block__transcript:not([open])) .video-block__mark::after {
		content: '';
		position: absolute;
		inset: 0;
		background: currentColor;
		transform: rotate(90deg);
	}
	@media (hover: hover) {
		.video-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.video-block__transcript) :global(.video-block__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--video-muted);
	}
	@media print {
		.video-block__transcript::details-content {
			content-visibility: visible;
		}
		.video-block__mark {
			display: none;
		}
	}
</style>
