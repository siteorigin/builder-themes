<script>
	/**
	 * Audio: a hairline, the recording's title in serif and its subtitle small and quiet, the browser's own audio player
	 * full width, then a ruled transcript row that opens under it and an optional download link. Plain sits on the
	 * page's ground; Card and Deep give it a ground of its own, padded. A block: it goes inside a column, a grid cell or
	 * a component's slot.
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
	:where(.audio-block) {
		--audio-block-quiet: var(--so-color-muted);
		--audio-block-rule: var(--so-color-border);
		--audio-block-mark: var(--so-color-brand);
	}
	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--audio-block-rule);
	}
	/* Plain paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.audio-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-card) {
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.audio-block--tone-inverse) {
		--audio-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--audio-block-rule: color-mix(in srgb, currentColor 22%, transparent);
		--audio-block-mark: var(--so-color-accent);
		padding: var(--so-space-lg);
		border-color: transparent;
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.audio-block__title {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio-block__artist {
		color: var(--audio-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.audio-block__player {
		display: block;
		width: 100%;
		accent-color: var(--audio-block-mark);
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}

	/* The transcript: a ruled row with a plus that turns as it opens, the text under it at reading width. */
	.audio-block__transcript {
		border-block: 1px solid var(--audio-block-rule);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 2.75rem;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		list-style: none;
		cursor: pointer;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::after {
		content: '+';
		flex: none;
		color: var(--audio-block-mark);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after {
		content: '\2212';
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			color: var(--audio-block-mark);
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: 40em;
		padding-block-end: var(--so-space-md);
		color: var(--audio-block-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.audio-block) :global(.audio-block__download) {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
</style>
