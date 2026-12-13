<script>
	/** The site player handles posters, hosted players, file playback and reduced motion.
	 * Keep a transcript readable even if the owner takes the recording down.
	 */
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		notesLabel = '',
		notesLink = null,
		variant_transcript = 'default',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const playable = $derived(!!parseVideoUrl(url));
	const name = $derived(has(title) ? title : has(caption) ? caption : '');
	const notes = $derived(has(notesLabel) && has(notesLink));
	const shown = $derived(playable || has(transcript) || so_editing);
	const label = $derived(has(transcriptLabel) ? transcriptLabel : 'Transcript');
	const empty = $derived(!shown);
</script>

<div
	class={['video-block', `video-block--tone-${variant_tone}`, so_o?.root, className]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if playable || so_editing}
		<figure class="video-block__film">
			<VideoPlayer {url} title={name} {poster} {playback} class={['video-block__player', so_o?.player]} />
			{#if has(caption)}
				<figcaption data-so-text={so_text?.('caption')} class={['video-block__caption', so_o?.caption]}>{caption}</figcaption>
			{/if}
		</figure>
	{/if}
	{#if has(transcript)}
		{#snippet copy()}
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video-block__text', so_o?.transcript]} />
		{/snippet}
		{#if variant_transcript === 'text' || !playable}
			<div class="video-block__transcript">
				<p data-so-text={so_text?.('transcriptLabel')} class={['video-block__label', so_o?.transcriptLabel]}>{label}</p>
				{@render copy()}
			</div>
		{:else}
			<details class="video-block__transcript" open={variant_transcript === 'open'}>
				<summary data-so-text={so_text?.('transcriptLabel')} class={['video-block__label', so_o?.transcriptLabel]}>{label}</summary>
				{@render copy()}
			</details>
		{/if}
	{/if}
	{#if notes}
		<div class="video-block__links">
			{#if notes}
				<SoLink data-so-text={so_text?.('notesLabel')} link={notesLink} appearance="text" class={['video-block__link', so_o?.notes]}>{notesLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:where(.video-block) {
		--video-block-mark: var(--so-color-brand);
		--video-block-rule: var(--so-color-border);
		--video-block-quiet: var(--so-color-muted);
	}
	:where(.video-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video-block--tone-card, .video-block--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.video-block--tone-card) {
		border: 1px solid var(--video-block-rule);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.video-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--video-block-mark: var(--so-color-accent);
		--video-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--video-block-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.video-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.video-block:where([hidden]) {
		display: none;
	}
	.video-block__film {
		display: grid;
		gap: var(--so-space-sm);
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	:where(.video-block) :global(.video-block__player) {
		border-radius: var(--so-radius-sm);
	}
	.video-block__caption {
		max-width: var(--so-container-reading);
		white-space: pre-line;
		color: var(--video-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.video-block__transcript {
		border-block: 1px solid var(--video-block-rule);
	}
	.video-block__label {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
	}
	:where(summary).video-block__label::-webkit-details-marker {
		display: none;
	}
	:where(summary).video-block__label {
		list-style: none;
		cursor: pointer;
		padding-inline-end: var(--so-space-xl);
	}
	:where(summary:focus-visible).video-block__label {
		color: var(--video-block-mark);
	}
	@media (hover: hover) {
		:where(summary:hover).video-block__label {
			color: var(--video-block-mark);
		}
	}
	:where(summary).video-block__label::before,
	:where(summary).video-block__label::after {
		content: '';
		position: absolute;
		inset-inline-end: var(--so-space-xs);
		width: 0.9em;
		height: 2px;
		background-color: var(--video-block-mark);
	}
	:where(summary).video-block__label::after {
		transform: rotate(90deg);
	}
	:where([open] > summary).video-block__label::after {
		content: none;
	}
	:where(.video-block__transcript) :global(.video-block__text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
	}
	.video-block__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.video-block__links) :global(.video-block__link) {
		min-height: 44px;
		max-width: 100%;
	}
	@media print {
		.video-block__transcript::details-content {
			content-visibility: visible;
		}
		.video-block__label::before,
		.video-block__label::after {
			content: none;
		}
	}
</style>
