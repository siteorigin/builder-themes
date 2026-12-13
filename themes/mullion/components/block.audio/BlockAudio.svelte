<script>
	/** A recording on a hairline, its title above the player and a transcript the reader can open without playing it. */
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
		<details class="audio-block__transcript" open={transcriptOpen}>
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</figure>

<style>
	/* A frame can sit inside a dark section. Keep its paper and ink together. */
	:where(.audio-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background-color: var(--so-color-background);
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
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* The browser's own player, as wide as its column. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-width: 0;
		max-width: 100%;
	}
	.audio-block__transcript {
		min-width: 0;
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.audio-block--tone-inverse) .audio-block__transcript {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		list-style: none;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::after {
		content: '+';
		content: '+' / '';
		margin-inline-start: auto;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after {
		content: '−';
		content: '−' / '';
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		padding-block: var(--so-space-xs);
		max-width: 62ch;
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-self: start;
		justify-self: start;
		align-items: center;
		min-width: min(44px, 100%);
		min-height: 44px;
		max-width: 100%;
		font-size: var(--so-text-small-size);
	}
	:global(:where(html:not([data-so-editing]))) .audio-block:where(:not(:has(> :global(*)))) {
		display: none;
	}
</style>
