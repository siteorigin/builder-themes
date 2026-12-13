<script>
	/** A title names the player. A caption credits the film. A transcript remains readable without the player. */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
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
		transcriptOpen = false,
		variant_tone = 'default',
		variant_layout = 'beside',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const written = $derived(transcript?.some((block) => block.spans ? block.spans.some((span) => has(span.text)) : has(block)));
	const ready = $derived(!!parseVideoUrl(url));
</script>

<!-- Keep a page title even when the video is missing. -->
{#if ready || written || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, `video--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if ready || written || so_editing}
			<div class={['video__body', so_o?.body]}>
				{#if ready || so_editing}
					<figure class="video__film">
						<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
						{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</figcaption>{/if}
					</figure>
				{/if}
				{#if written}
					<details open={transcriptOpen} class="video__transcript">
						<summary class={['video__summary', so_o?.transcriptLabel]}>
							<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
							<span class="video__toggle-icon" aria-hidden="true"></span>
						</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.video:where(.video--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.video:where(.video--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.video__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.video:where(.video--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.video--tone-opening) .video__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.video--tone-opening) .video__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.video__inner {
		--video-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		max-width: var(--so-container-content);
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	.video__intro {
		max-width: var(--so-container-reading);
	}
	:where(.video--layout-column) .video__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 768px) {
		:where(.video--layout-beside) .video__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.video--layout-beside) .video__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--video-split) / 12);
		}
		:where(.video--layout-beside) .video__body {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--video-split)) / 12);
		}
	}
	.video__body,
	.video__film {
		display: grid;
		gap: var(--so-space-sm);
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		width: 100%;
	}
	.video__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.video--tone-default, .video--tone-muted) .video__caption {
		color: var(--so-color-muted);
	}
	:where(.video--tone-opening) .video__caption {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.video--tone-inverse) .video__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* Keep the provider readable on a light poster, including while the Play button is hovered. */
	.video :global(:where(.so-video--poster) :is(button, a):where(.so-video__play)) {
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, var(--so-color-inverse) 40%, transparent);
	}
	.video :global(span:where(.so-video__note)) {
		opacity: 1;
	}
	.video__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.video__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		padding-block: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.video__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	.video__toggle-icon {
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		margin-inline-end: var(--so-space-xs);
		--chevron-angle: 45deg;
		transform: translateY(-0.15em) rotate(var(--chevron-angle));
	}
	.video__toggle-icon:where(:dir(rtl)) {
		--chevron-angle: -45deg;
	}
	:where(.video__transcript[open]) .video__toggle-icon {
		transform: translateY(0.15em) rotate(calc(var(--chevron-angle) - 180deg));
	}
	:global(.video__transcript-text) {
		max-width: 26em;
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.video__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.video__toggle-icon {
			transition: transform 160ms ease;
		}
	}
	@media print {
		.video__transcript {
			break-inside: auto;
		}
		.video__toggle-icon {
			display: none;
		}
	}
</style>
