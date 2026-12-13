<script>
	/**
	 * A hosted or local film, with or without a caption and expandable transcript. The transcript is useful
	 * even before the film has been uploaded. The panel only appears if it has something to show.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import { visitorText } from '../runtime/visitor-text.js';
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
		openTranscript = false,
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A cleared rich-text editor can leave a blank paragraph.
	const hasWords = (spans) => spans.some((span) => has(span.text));
	const hasTranscript = $derived(transcript.some((block) => {
		if (block?.spans) return hasWords(block.spans);
		if (block?.items) return block.items.some(hasWords);
		return has(block);
	}));
	const text = visitorText();
	const ready = $derived(parseVideoUrl(url));
	const videoTitle = $derived(has(title) || ready?.provider !== 'file' ? title
		: has(caption) ? caption : text().videoPlay);
</script>

{#if ready || hasTranscript || so_editing}
<figure class={['video-block', `video-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if ready || so_editing}
		<div class="video-block__frame"><VideoPlayer {url} title={videoTitle} {poster} {playback} class={['video-block__player', so_o?.player]} /></div>
	{/if}
	{#if has(caption) || hasTranscript}
		<figcaption class="video-block__notes">
			{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</p>{/if}
			{#if hasTranscript}
				<details class="video-block__transcript" open={openTranscript || !has(transcriptLabel)}>
					<summary
						hidden={!has(transcriptLabel)}
						data-so-text={so_text?.('transcriptLabel')}
						class={['video-block__summary', so_o?.transcriptLabel]}
					>
						<span class="video-block__label">{transcriptLabel}</span>
						<svg class="video-block__chevron" viewBox="0 0 20 20" aria-hidden="true">
							<path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" />
						</svg>
					</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
		</figcaption>
	{/if}
</figure>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the play button and scrim override scoped rules inside the runtime player. */
	.video-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
	}
	/* Plain sits straight on the page; Card and Dark are the one ruled panel, clipped to its corners. */
	.video-block:where(.video-block--tone-default) {
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) {
		gap: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	.video-block:where(.video-block--tone-card) {
		border: var(--so-border-default);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * The runtime's frame, redrawn on the theme's grounds: ink, ruled lightly like paper, with the board’s corners. In a panel
	 * the panel clips the corners and the frame runs to the edges.
	 */
	.video-block :global(.so-video) {
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background-color: var(--so-color-inverse);
		background-image: repeating-linear-gradient(to bottom, transparent 0 39px, color-mix(in srgb, var(--so-color-on-inverse) 5%, transparent) 39px 40px);
		color: var(--so-color-on-inverse);
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) :global(.so-video) {
		border-radius: 0;
	}
	.video-block:where(.video-block--tone-inverse) :global(.so-video) {
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
	}
	/* Keep the live player tall enough for its controls. A long title can grow the idle grid. */
	.video-block__frame {
		min-width: 0;
		width: 100%;
	}
	.video-block__frame :global(.so-video) {
		box-sizing: content-box;
		aspect-ratio: 16 / 9;
		overflow: clip;
	}
	.video-block__frame :global(.so-video:has(> .so-video__play)) {
		min-height: auto;
	}
	.video-block__frame :global(.so-video)::before {
		aspect-ratio: inherit;
	}
	.video-block__frame :global(.so-video__play) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-on-inverse));
	}
	/* Keep a light poster behind a consistent scrim, including on hover. */
	.video-block__frame :global(.so-video--poster .so-video__play) {
		background: color-mix(in srgb, var(--so-color-inverse) 82%, transparent);
		color: var(--so-color-on-inverse);
	}
	.video-block__frame :global(.so-video__icon) {
		width: 3.5rem;
		height: 3.5rem;
		padding: 0.95rem;
		background: var(--pavilion-action-fill, var(--so-color-accent));
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.video-block__frame :global(.so-video__play:active .so-video__icon) {
		background: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-on-inverse));
	}
	.video-block__frame :global(.so-video__label) {
		font-family: var(--so-text-button-family);
		font-weight: var(--so-text-button-weight);
	}
	.video-block__frame :global(.so-video__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.video-block__frame :global(.so-video__note) {
		opacity: 1;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	.video-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.video-block--tone-inverse) .video-block__caption {
		color: var(--so-color-on-inverse);
	}
	.video-block__notes {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.video-block--tone-card, .video-block--tone-inverse) .video-block__notes {
		padding: var(--so-space-sm) var(--so-space-md);
	}
	:where(.video-block--tone-card) .video-block__notes {
		border-block-start: var(--so-border-default);
	}
	.video-block__transcript {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.video-block__summary:where(:not([hidden])) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-xs);
		padding-inline-end: var(--so-space-xs);
		cursor: pointer;
	}
	.video-block__summary {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.video-block__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.video-block__chevron {
		flex: none;
		width: 1.1em;
		height: 1.1em;
	}
	:where(.video-block__transcript[open]) .video-block__chevron {
		transform: rotate(180deg);
	}
	@media print {
		.video-block__chevron {
			display: none;
		}
	}
	:where(.video-block__transcript) :global(.video-block__transcript-text) {
		max-width: var(--so-container-reading);
	}
</style>
