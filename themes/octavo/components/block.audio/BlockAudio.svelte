<script>
	/**
	 * Audio, Octavo's way. The move: a labelled player held by rules, with its transcript beside it, never in place of it.
	 * The title and show sit above the browser's own player (quiet, keyboard-operable, never autoplaying) and the
	 * transcript opens under it as a plain disclosure. With no recording there is no player and no stand-in for one: the
	 * title, the show and the transcript (open then, since it is what there is to read) are the block, and it is complete.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = 'Episode 12: The notebook that outlived its owner',
		artist = 'The Open Notebook',
		audio = null,
		transcript = [
			{ type: 'p', spans: [{ text: 'Host: This week we start with a single notebook, found in a drawer, and the walks it records. Nothing in it was written to be read by anyone else.' }] },
			{ type: 'p', spans: [{ text: 'Guest: That is what I liked about it. Every page is a street, a date and a few lines about what was there.' }] }
		],
		transcriptLabel = 'Transcript',
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	/** A link that saves a library recording under its own file name, when the placement offers one. */
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

<figure class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class={['audio-block__caption', so_o?.recordingCaption]}>
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
	{/if}
	{#if has(transcript)}
		<details class="audio-block__transcript" open={!src}>
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</figure>

<style>
	/* A ruled block: a strong rule above, a hairline under. The soft and dark tones fill it and keep the rules. */
	.audio-block {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-card) {
		padding-inline: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		padding-inline: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		max-width: 34em;
	}
	.audio-block__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.audio-block__artist {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: var(--so-color-on-inverse);
	}
	/* The browser's own player, kept whole: the width it is given, no autoplay, its own keyboard and screen reader behaviour. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-height: 54px;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}

	/* The transcript: a plain disclosure, its summary a 44 px target with a plus or minus as the structural cue. */
	.audio-block__transcript {
		align-self: stretch;
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		width: fit-content;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		cursor: pointer;
		list-style: none;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::before {
		content: '+';
		content: '+' / '';
		display: inline-block;
		inline-size: 1em;
		text-align: center;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::before {
		content: '\2212';
		content: '\2212' / '';
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.22em;
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
