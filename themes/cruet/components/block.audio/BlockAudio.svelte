<script>
	/**
	 * Audio, Cruet's listening card: the title in the display face with the artist beneath it, the browser's own player on a
	 * hairline, then an optional transcript as a dotted-ruled disclosure and an optional download link. The card tones
	 * give it a paper or dark-brown panel with a thin mat; plain, it has no box. A recording from the library is a file of
	 * the site, found under its base path, and only it can be downloaded under its own file name; an https:// address
	 * plays from where it is. With nothing to play, no player shows. The player fetches only the recording's length until
	 * a visitor presses Play (preload="metadata").
	 */
	import { resolve } from '$app/paths';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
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
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const textLang = visitorTextLang();
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	/** A link that saves a library recording under its own file name, when the placement offers one. */
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const recording = $derived(has(title) || has(artist) || !!src || has(transcript));
</script>

<figure hidden={!recording && !so_editing} class={['audio-block', variant_tone !== 'default' && `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class={['audio-block__caption', so_o?.caption]}>
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}
			lang={has(title) ? undefined : textLang('audioLabel')}></audio>
	{/if}
	{#if has(transcript)}
		<details open={openTranscript} class="audio-block__transcript">
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</figure>

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.audio-block) {
		--audio-block-ink: currentColor;
		--audio-block-quiet: var(--so-surface-ink, var(--so-color-muted));
		--audio-block-edge: transparent;
		--audio-block-rule: color-mix(in srgb, currentColor 38%, transparent);
		--audio-block-mat: transparent;
		--audio-block-pad: 0px;
	}
	:where(.audio-block--tone-card) {
		--audio-block-mat: var(--so-color-surface);
		--audio-block-ink: var(--so-color-text);
		--audio-block-edge: var(--so-color-border);
		--audio-block-pad: var(--so-space-md);
	}
	:where(.audio-block--tone-inverse) {
		--audio-block-mat: var(--so-color-inverse);
		--audio-block-pad: var(--so-space-md);
		--audio-block-ink: var(--so-color-on-inverse);
		--audio-block-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--audio-block-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--audio-block-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
	}
	.audio-block:where(:not([hidden])) {
		min-inline-size: 0;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		margin: 0;
		padding: var(--audio-block-pad);
		border: 1px solid var(--audio-block-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--audio-block-mat);
		color: var(--audio-block-ink);
	}
	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-inline-size: 0;
		inline-size: 100%;
	}
	.audio-block__title {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		overflow-wrap: anywhere;
	}
	.audio-block__artist {
		margin: 0;
		color: var(--audio-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	.audio-block__player {
		inline-size: 100%;
		min-inline-size: 0;
		max-inline-size: 100%;
		min-block-size: 3rem;
		border-radius: var(--so-radius-sm);
	}
	/* The transcript: a disclosure on a dotted rule, with a plus that turns to a minus. */
	.audio-block__transcript {
		inline-size: 100%;
		border-block-start: 1px dotted var(--audio-block-rule);
	}
	.audio-block__summary {
		overflow-wrap: anywhere;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-block-size: max(44px, 2.75rem);
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		list-style: none;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::after {
		content: '+';
		content: '+' / '';
		font-variant-numeric: tabular-nums;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after {
		content: '\2212';
		content: '\2212' / '';
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		padding-block-end: var(--so-space-sm);
		color: var(--audio-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		max-inline-size: 100%;
		min-block-size: max(44px, 2.75rem);
		overflow-wrap: anywhere;
		color: inherit;
	}
</style>
