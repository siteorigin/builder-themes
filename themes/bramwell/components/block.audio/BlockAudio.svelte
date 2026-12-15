<script>
	/**
	 * Audio, Bramwell: a recording as one ruled row. A title over a muted byline, the browser's own player at the
	 * column's width, then the transcript as a plain disclosure and the download link on one line under a hairline.
	 * The Card tone sets it in a flat white panel.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is. With nothing to play, no player shows.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = 'Episode 3. Reading the monthly accounts',
		artist = '14 minutes with Northline Advisory',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		showDownload = false,
		downloadLabel = 'Download',
		so_editing = false,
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

{#if has(title) || has(artist) || src || has(transcript) || so_editing}
<figure class={['audio-block', variant_tone === 'default' ? 'audio-block--plain' : `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class="audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(artist) ? artist : undefined}></audio>
	{/if}
	{#if has(transcript) || download}
		<div class="audio-block__extras">
			{#if has(transcript)}
				<details class="audio-block__transcript" open={transcriptOpen || !src}>
					<summary class={['audio-block__summary', so_o?.transcriptLabel]}>
					<SoIcon name="plus" class="audio-block__toggle-icon" />
					<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
				</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
			{#if download}
				<SoLink link={download} class={['audio-block__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
			{/if}
		</div>
	{/if}
</figure>
{/if}

<style>
	/* The plain row has no ground: its words take the text around it, so it reads on a dark section as on a light one. The
	   Card, Muted and Dark tones paint their own. */
	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		overflow-wrap: anywhere;
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.audio-block:where(.audio-block--plain) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 80%, transparent);
	}
	.audio-block:where(.audio-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-muted) {
		padding: var(--so-space-md);
		border: 1px solid transparent;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		padding: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
		letter-spacing: var(--so-text-body-tracking);
		overflow-wrap: anywhere;
	}
	.audio-block__artist {
		color: color-mix(in srgb, currentColor 82%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	/* The browser's own player, as wide as the column: its controls fit a phone's width. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-width: 0;
		border-radius: var(--so-radius-sm);
	}
	.audio-block__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: 0 var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.audio-block__transcript {
		flex: 1 1 16rem;
		min-width: 0;
	}
	/* The theme hides the browser's own marker: a plus turns to a cross when the transcript is open. */
	.audio-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	:where(.audio-block__summary) :global(.audio-block__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: 40em;
		padding-block-end: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.audio-block__extras) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}
	@media (hover: hover) {
		:where(.audio-block__summary:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
