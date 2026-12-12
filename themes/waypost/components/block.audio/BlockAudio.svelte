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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		margin: 0;
	--audio-rule: var(--so-color-border);
	--audio-muted: var(--so-color-muted);
	--audio-accent: var(--so-color-brand);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-default) {
		background: none;
	}
	.audio-block:where(.audio-block--tone-card) {
		padding: var(--so-space-lg);
		border: 1px solid var(--audio-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--audio-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--audio-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--audio-accent: var(--so-color-accent);
	}

	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.audio-block__title {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.audio-block__artist {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--audio-muted);
	}
	.audio-block__player {
		display: block;
		width: 100%;
		min-height: 44px;
		accent-color: var(--so-color-brand);
		color-scheme: light;
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}
	.audio-block__transcript {
		border-block-start: 1px solid var(--audio-rule);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
	}
	.audio-block__transcript-text {
		max-width: var(--so-container-reading);
		padding-block-end: var(--so-space-md);
		color: var(--audio-muted);
	}
	.audio-block__download {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
</style>
