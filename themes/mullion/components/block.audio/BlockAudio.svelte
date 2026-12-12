<script>
	/**
	 * Audio, plain: a figure with the recording's title and artist as its caption, the browser's own audio player, then
	 * an optional transcript in a disclosure and an optional download link, with nothing around it for the column, slot
	 * or design it is placed in. Its tone is a modifier class for the theme to design. It keeps the contract and carries
	 * no design: redesign it in the theme's own language.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is. With nothing to play, no player shows.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = '',
		artist = '',
		audio = null,
		transcript = [],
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
		<figcaption class="audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
	{/if}
	{#if has(transcript)}
		<details class="audio-block__transcript">
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</figure>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. Card is a hairline frame, not a filled card. */
	:where(.audio-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background-color: transparent;
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) {
		padding: var(--so-space-lg);
	}
	/* The caption sits under the frame in the small muted text, as under a picture. */
	.audio-block__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.audio-block__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio-block__artist {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* The browser's own player, as wide as its column. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-width: 0;
		max-width: 100%;
	}
	.audio-block__transcript {
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.audio-block--tone-inverse) .audio-block__transcript {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		cursor: pointer;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* A plus that turns to a minus when the transcript is open, at the end of the row. */
	.audio-block__summary::after {
		content: '+';
		margin-inline-start: auto;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after {
		content: '\2212';
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		padding-block: var(--so-space-xs);
	}
	:where(.audio-block) :global(.audio-block__download) {
		align-self: start;
		font-size: var(--so-text-small-size);
	}
</style>
