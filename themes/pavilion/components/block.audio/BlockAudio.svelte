<script>
	/**
	 * Audio: a figure with the recording's title and artist, the browser's own audio player, then an optional transcript
	 * in a disclosure and an optional download link. Card is a white ruled panel whose rows (the player, the transcript,
	 * the download) are divided by hairlines; Plain keeps the same rows on the page; Dark is the inverse ground. The
	 * transcript is a real disclosure, its summary a full-width 44 px target, and the player is never autoplayed.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is. With nothing to play, no player shows.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = '',
		artist = '',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	// A cleared rich-text editor can leave a blank paragraph.
	const hasWords = (spans) => spans.some((span) => has(span.text));
	const hasTranscript = $derived(transcript.some((block) => {
		if (block?.spans) return hasWords(block.spans);
		if (block?.items) return block.items.some(hasWords);
		return has(block);
	}));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	/** A link that saves a library recording under its own file name, when the placement offers one. */
	const download = $derived(showDownload && has(downloadLabel) && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const empty = $derived(!src && !hasTranscript);
</script>

{#if !empty || so_editing}
<figure class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if empty}<p class="audio-block__note">Add a recording or a transcript to publish this block.</p>{/if}
	{#if has(title) || has(artist) || src}
		<div class={['audio-block__main', so_o?.main]}>
			{#if has(title) || has(artist)}
				<div class="audio-block__caption">
					{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
					{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
				</div>
			{/if}
			{#if src}
				<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}></audio>
			{/if}
		</div>
	{/if}
	{#if hasTranscript}
		<details class="audio-block__transcript" open={openTranscript || !has(transcriptLabel)}>
			<summary
				hidden={!has(transcriptLabel)}
				data-so-text={so_text?.('transcriptLabel')}
				class={['audio-block__summary', so_o?.transcriptLabel]}
			>
				<span class="audio-block__label">{transcriptLabel}</span>
				<svg class="audio-block__chevron" viewBox="0 0 20 20" aria-hidden="true">
					<path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" />
				</svg>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<p class="audio-block__download-row">
			<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{downloadLabel}</SoLink>
		</p>
	{/if}
</figure>
{/if}

<style>
	/* One column of rows. Plain sits on the page; Card and Dark are the one ruled panel, clipped to its corners. */
	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
	}
	.audio-block:where(.audio-block--tone-default) {
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-card, .audio-block--tone-inverse) {
		gap: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	.audio-block:where(.audio-block--tone-card) {
		border: var(--so-border-default);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
	}

	.audio-block__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) .audio-block__main {
		padding: var(--so-space-md);
	}
	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.audio-block__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio-block__artist {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: var(--so-color-on-inverse);
	}
	/* The browser's own player, as wide as the panel; the panel's rows give it its frame. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		min-height: 44px;
	}

	/* The transcript: a row of its own under a hairline, the whole summary the target. */
	.audio-block__transcript {
		border-block-start: var(--so-border-default);
	}
	:where(.audio-block--tone-default) .audio-block__transcript {
		border-block-end: var(--so-border-default);
	}
	:where(.audio-block--tone-inverse) .audio-block__transcript {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
	}
	.audio-block__summary:where(:not([hidden])) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-xs);
		padding-inline-end: var(--so-space-xs);
		cursor: pointer;
	}
	.audio-block__summary {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.audio-block__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.audio-block__chevron {
		flex: none;
		width: 1.1em;
		height: 1.1em;
	}
	:where(.audio-block__transcript[open]) .audio-block__chevron {
		transform: rotate(180deg);
	}
	@media print {
		.audio-block__chevron {
			display: none;
		}
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) .audio-block__summary {
		padding-inline: var(--so-space-md);
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) :global(.audio-block__transcript-text) {
		padding: var(--so-space-2xs) var(--so-space-md) var(--so-space-md);
	}
	:where(.audio-block--tone-default) :global(.audio-block__transcript-text) {
		padding-block-end: var(--so-space-md);
	}
	:where(.audio-block) :global(.audio-block__transcript-text) {
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}

	.audio-block__download-row {
		margin: 0;
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) .audio-block__download-row {
		padding-inline: var(--so-space-md);
		border-block-start: var(--so-border-default);
	}
	:where(.audio-block--tone-inverse) .audio-block__download-row {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: var(--so-text-eyebrow-weight);
	}

	/* Nothing to show: nothing at all outside Edit, where the box keeps a note for the author. */
	.audio-block__note {
		padding: var(--so-space-md);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__note {
		color: var(--so-color-on-inverse);
	}
</style>
