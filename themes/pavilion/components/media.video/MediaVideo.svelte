<script>
	/**
	 * A hosted film waits behind a labelled Play button, a local file uses the browser’s controls.
	 * The transcript also works alone when the recording is still to come.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import { visitorText } from '../runtime/visitor-text.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_tone = 'default',
		variant_layout = 'stacked',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const videoTitle = $derived(has(title) || ready?.provider !== 'file' ? title
		: has(heading) ? heading : has(caption) ? caption : text().videoPlay);
</script>

{#if ready || hasTranscript || so_editing}
<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, `video--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<figure class={['video__content', so_o?.content]}>
			{#if ready || so_editing}
				<div class="video__frame"><VideoPlayer {url} title={videoTitle} {poster} {playback} class={['video__player', so_o?.player]} /></div>
			{/if}
			{#if has(caption) || hasTranscript}
				<figcaption class="video__notes">
					{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</p>{/if}
					{#if hasTranscript}
						<details class="video__transcript" open={openTranscript || !has(transcriptLabel)}>
							<summary
								hidden={!has(transcriptLabel)}
								data-so-text={so_text?.('transcriptLabel')}
								class={['video__summary', so_o?.transcriptLabel]}
							>
								<span class="video__label">{transcriptLabel}</span>
								<svg class="video__chevron" viewBox="0 0 20 20" aria-hidden="true">
									<path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" />
								</svg>
							</summary>
							<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
						</details>
					{/if}
				</figcaption>
			{/if}
		</figure>
	</div>
</section>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the play button and scrim override scoped rules inside the runtime player. */
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.video:where(.video--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.video:where(.video--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video__inner {
		--video-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.video__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.video__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		color: var(--so-color-accent);
	}
	.video__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.video__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	.video__content {
		--so-radius-lg: var(--so-radius-board, var(--so-radius-md));
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: 60rem;
		min-width: 0;
		margin: 0;
	}
	.video__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__caption {
		color: var(--so-color-on-inverse);
	}
	.video__notes {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.video__transcript {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.video__summary:where(:not([hidden])) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-xs);
		padding-inline-end: var(--so-space-xs);
		cursor: pointer;
	}
	.video__summary {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.video__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.video__chevron {
		flex: none;
		width: 1.1em;
		height: 1.1em;
	}
	:where(.video__transcript[open]) .video__chevron {
		transform: rotate(180deg);
	}
	@media print {
		.video__chevron {
			display: none;
		}
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		max-width: var(--so-container-reading);
	}

	:where(.video--layout-centered) .video__inner {
		align-items: center;
	}
	:where(.video--layout-centered) .video__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.video--layout-beside) .video__inner:where(:has(.video__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.video--layout-beside) .video__intro {
			flex: var(--video-share) 1 0;
		}
		:where(.video--layout-beside .video__inner:has(.video__intro)) .video__content {
			flex: calc(12 - var(--video-share)) 1 0;
		}
	}
	:where(.video--layout-centered) :global(.video__player) {
		margin-inline: auto;
	}
	.video__frame :global(.so-video) {
		background-color: var(--so-color-inverse);
		background-image: repeating-linear-gradient(to bottom, transparent 0 39px, color-mix(in srgb, var(--so-color-on-inverse) 5%, transparent) 39px 40px);
		color: var(--so-color-on-inverse);
	}
	/* Keep the live player tall enough for its controls. A long title can grow the idle grid. */
	.video__frame {
		min-width: 0;
		width: 100%;
	}
	.video__frame :global(.so-video) {
		box-sizing: content-box;
		aspect-ratio: 16 / 9;
		overflow: clip;
	}
	.video__frame :global(.so-video:has(> .so-video__play)) {
		min-height: auto;
	}
	.video__frame :global(.so-video)::before {
		aspect-ratio: inherit;
	}
	.video__frame :global(.so-video__play) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-on-inverse));
	}
	/* Keep a light poster behind a consistent scrim, including on hover. */
	.video__frame :global(.so-video--poster .so-video__play) {
		background: color-mix(in srgb, var(--so-color-inverse) 82%, transparent);
		color: var(--so-color-on-inverse);
	}
	.video__frame :global(.so-video__icon) {
		width: 3.5rem;
		height: 3.5rem;
		padding: 0.95rem;
		background: var(--pavilion-action-fill, var(--so-color-accent));
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.video__frame :global(.so-video__play:active .so-video__icon) {
		background: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-on-inverse));
	}
	.video__frame :global(.so-video__label) {
		font-family: var(--so-text-button-family);
		font-weight: var(--so-text-button-weight);
	}
	.video__frame :global(.so-video__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.video__frame :global(.so-video__note) {
		opacity: 1;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
