<script>
	/** A title names the player. A caption credits the film. A transcript remains readable without the player. */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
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
		variant_tone = 'default',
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

{#if ready || written || so_editing}
<figure class={['video-block', `video-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if ready || so_editing}
		<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
	{/if}
	{#if written}
		<details open={transcriptOpen} class="video-block__transcript">
			<summary class={['video-block__summary', so_o?.transcriptLabel]}>
				<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
				<span class="video-block__toggle-icon" aria-hidden="true"></span>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	.video-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.video-block:where(.video-block--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.video-block:where(.video-block--tone-card, .video-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
	}
	.video-block:where(.video-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.video-block:where(.video-block--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video-block__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.video-block--tone-card) .video-block__caption {
		color: var(--so-color-muted);
	}
	:where(.video-block--tone-inverse) .video-block__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* Keep the provider readable on a light poster, including while the Play button is hovered. */
	.video-block :global(:where(.so-video--poster) :is(button, a):where(.so-video__play)) {
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, var(--so-color-inverse) 40%, transparent);
	}
	.video-block :global(span:where(.so-video__note)) {
		opacity: 1;
	}
	.video-block__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.video-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		padding-inline: var(--so-space-xs);
		padding-block: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.video-block__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.video-block__toggle-icon {
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		margin-inline-end: var(--so-space-xs);
		--chevron-angle: 45deg;
		transform: translateY(-0.15em) rotate(var(--chevron-angle));
	}
	.video-block__toggle-icon:where(:dir(rtl)) {
		--chevron-angle: -45deg;
	}
	:where(.video-block__transcript[open]) .video-block__toggle-icon {
		transform: translateY(0.15em) rotate(calc(var(--chevron-angle) - 180deg));
	}
	:global(.video-block__transcript-text) {
		max-width: 26em;
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.video-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.video-block__toggle-icon {
			transition: transform 160ms ease;
		}
	}
	@media print {
		.video-block__transcript {
			break-inside: auto;
		}
		.video-block__toggle-icon {
			display: none;
		}
	}
</style>
