<script>
	/**
	 * Audio: a figure with the recording's title and artist as its caption, the browser's own audio player, then
	 * an optional transcript in a disclosure and an optional download link, with nothing around it for the column, slot
	 * or design it is placed in.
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
		transcriptOpen = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_text,
		so_editing = false,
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

{#if so_editing || src || has(transcript)}
<figure class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class={['audio-block__caption', so_o?.captionGroup]}>
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(artist) ? artist : undefined}></audio>
	{/if}
	{#if has(transcript)}
		<details class="audio-block__transcript" open={transcriptOpen}>
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</figure>
{/if}

<style>
	:where(.audio-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 14%, transparent);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:where(.audio-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-radius: var(--so-radius-lg);
	}
	:where(.audio-block--tone-card, .audio-block--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.audio-block) {
		--audio-block-muted: var(--so-color-muted);
		--audio-block-rule: color-mix(in srgb, currentColor 14%, transparent);
		--audio-block-edge: color-mix(in srgb, var(--so-color-text) 14%, transparent);
	}
	:where(.audio-block--tone-inverse) {
		--audio-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.audio-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		margin: 0;
		min-width: 0;
	}
	.audio-block__caption {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--audio-block-muted);
	}
	.audio-block__player {
		width: 100%;
		min-width: 0;
		accent-color: var(--so-color-brand);
	}
	.audio-block__transcript {
		border-block-start: 1px solid var(--audio-block-rule);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::after {
		content: '+';
		content: '+' / '';
		color: var(--audio-block-muted);
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after {
		content: '–';
		content: '–' / '';
	}
	:where(.audio-block) :global(.audio-block__transcript-text) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--audio-block-muted);
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-width: 0;
		max-width: 100%;
		min-height: max(44px, 2.75rem);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}

</style>
