<script>
	/** A recording and its liner notes share the same rule. Asking the browser to
	 * wait for Play avoids fetching metadata for every episode on an index page.
	 */
	import { resolve } from '$app/paths';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		title = '',
		artist = '',
		duration = '',
		cover = { src: null, alt: '' },
		audio = null,
		preload = 'none',
		showDownload = false,
		downloadLabel = 'Download',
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

	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const local = $derived(/^\/(?!\/)/.test(raw));
	const src = $derived(local ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	const playable = $derived(!!src);
	const name = $derived(has(title) ? title : has(artist) ? artist : undefined);
	// A recording stored with the site has a file name and can be saved directly.
	const download = $derived(showDownload && local && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const identity = $derived(has(title) || has(artist) || (playable && has(duration)) || has(cover?.src));
	const notes = $derived(has(notesLabel) && has(notesLink));
	const shown = $derived(playable || has(transcript) || so_editing);
	const label = $derived(has(transcriptLabel) ? transcriptLabel : 'Transcript');
	const empty = $derived(!shown);
</script>

<figure
	class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if identity}
		<figcaption class="audio-block__identity">
			{#if has(cover?.src)}
				<div class="audio-block__cover">
					<SoImage image={cover} sizes="auto, 128px" class={['audio-block__picture', so_o?.cover]} />
				</div>
			{/if}
			{#if has(title) || has(artist) || (playable && has(duration))}
				<div class="audio-block__credit">
					{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
					{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
					{#if playable && has(duration)}
						<span data-so-text={so_text?.('duration')} class={['audio-block__duration', so_o?.duration]}>{duration}</span>
					{/if}
				</div>
			{/if}
		</figcaption>
	{/if}
	{#if playable}
		<audio class={['audio-block__player', so_o?.player]} controls {preload} {src} aria-label={name}></audio>
	{:else if so_editing}
		<p class="audio-block__empty">Choose a recording in Assets or enter its web address.</p>
	{/if}
	{#if has(transcript)}
		{#snippet copy()}
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__text', so_o?.transcript]} />
		{/snippet}
		{#if variant_transcript === 'text' || !playable}
			<div class="audio-block__transcript">
				<p data-so-text={so_text?.('transcriptLabel')} class={['audio-block__label', so_o?.transcriptLabel]}>{label}</p>
				{@render copy()}
			</div>
		{:else}
			<details class="audio-block__transcript" open={variant_transcript === 'open'}>
				<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__label', so_o?.transcriptLabel]}>{label}</summary>
				{@render copy()}
			</details>
		{/if}
	{/if}
	{#if download || notes}
		<div class="audio-block__links">
			{#if download}
				<SoLink data-so-text={so_text?.('downloadLabel')} link={download} appearance="text" class={['audio-block__link', so_o?.download]}>
					{has(downloadLabel) ? downloadLabel : 'Download'}
				</SoLink>
			{/if}
			{#if notes}
				<SoLink data-so-text={so_text?.('notesLabel')} link={notesLink} appearance="text" class={['audio-block__link', so_o?.notes]}>{notesLabel}</SoLink>
			{/if}
		</div>
	{/if}
</figure>

<style>
	:where(.audio-block) {
		--audio-block-mark: var(--so-color-brand);
		--audio-block-rule: var(--so-color-border);
		--audio-block-quiet: var(--so-color-muted);
	}
	:where(.audio-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.audio-block--tone-card) {
		border: 1px solid var(--audio-block-rule);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--audio-block-mark: var(--so-color-accent);
		--audio-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--audio-block-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.audio-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	:where(.audio-block--tone-default) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.audio-block:where([hidden]) {
		display: none;
	}
	.audio-block__identity {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md);
	}
	.audio-block__credit {
		flex: 1 1 min(11em, 55%);
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.audio-block__cover {
		flex: 0 0 min(7em, 30%);
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio-block__cover) :global(.audio-block__picture) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.audio-block__title {
		max-width: 26em;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio-block__artist,
	.audio-block__empty {
		color: var(--audio-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.audio-block__duration {
		color: var(--audio-block-mark);
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.audio-block__player {
		width: 100%;
		min-width: 0;
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}
	.audio-block__transcript {
		border-block: 1px solid var(--audio-block-rule);
	}
	.audio-block__label {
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
	:where(summary).audio-block__label::-webkit-details-marker {
		display: none;
	}
	:where(summary).audio-block__label {
		list-style: none;
		cursor: pointer;
		padding-inline-end: var(--so-space-xl);
	}
	:where(summary:focus-visible).audio-block__label {
		color: var(--audio-block-mark);
	}
	@media (hover: hover) {
		:where(summary:hover).audio-block__label {
			color: var(--audio-block-mark);
		}
	}
	:where(summary).audio-block__label::before,
	:where(summary).audio-block__label::after {
		content: '';
		position: absolute;
		inset-inline-end: var(--so-space-xs);
		width: 0.9em;
		height: 2px;
		background-color: var(--audio-block-mark);
	}
	:where(summary).audio-block__label::after {
		transform: rotate(90deg);
	}
	:where([open] > summary).audio-block__label::after {
		content: none;
	}
	:where(.audio-block__transcript) :global(.audio-block__text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
	}
	.audio-block__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.audio-block__links) :global(.audio-block__link) {
		min-height: 44px;
		max-width: 100%;
	}
	@media print {
		.audio-block__transcript::details-content {
			content-visibility: visible;
		}
		.audio-block__label::before,
		.audio-block__label::after {
			content: none;
		}
	}
</style>
