<script>
	/**
	 * Compact audio: one recording in the browser's own player, sized to its column, with its display-type title, an artist
	 * or subtitle in the label face, an optional transcript to open (a plus) and an optional download link. Plain
	 * on paper, a strong-edged square box as Card, a solid ink field as Dark. Rondo theme code component (a block).
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"), and its keyboard
	 * controls are the browser's own. A library recording is a file of the site, under its base path; an https://
	 * address plays from where it is. With nothing to play, no player shows (Project health says so).
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = 'Episode 12: Making the mark',
		artist = '',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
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

	const text = visitorText();
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const empty = $derived(!src && !has(title) && !has(artist) && !has(transcript));
</script>

<figure class={['so-audio-block', variant_tone !== 'default' && `so-audio-block--tone-${variant_tone}`, empty && 'so-audio-block--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class="so-audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['so-audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['so-audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['so-audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(artist) ? artist : text().audioLabel}></audio>
	{/if}
	{#if has(transcript) || download}
		<div class="so-audio-block__extras">
			{#if has(transcript)}
				<details class="so-audio-block__transcript" open={openTranscript}>
					<summary class={['so-audio-block__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="so-audio-block__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['so-audio-block__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
			{#if download}
				<SoLink link={download} class={['so-audio-block__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
			{/if}
		</div>
	{/if}
</figure>

<style>
	/* Plain has no background of its own: its words take the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-audio-block:where(.so-audio-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-strong);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-audio-block:where(.so-audio-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.so-audio-block__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	.so-audio-block__artist {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		opacity: 0.8;
		overflow-wrap: anywhere;
	}
	/* The browser's own player, as wide as the column: its controls fit a phone's width. */
	.so-audio-block__player {
		display: block;
		width: 100%;
		min-width: 0;
	}
	.so-audio-block__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-sm) var(--so-space-md);
	}
	.so-audio-block__transcript {
		flex: 1 1 16rem;
		min-width: 0;
	}
	/* The theme hides the browser's own marker: a plus turns to a cross when the transcript is open. */
	.so-audio-block__summary {
		display: flex;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.so-audio-block__summary) :global(.so-audio-block__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.so-audio-block__transcript) :global(.so-audio-block__transcript-text) {
		padding-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.so-audio-block__extras) :global(.so-audio-block__download) {
		display: inline-flex;
		align-items: center;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		min-height: 44px;
	}
	:global(:where(html:not([data-so-editing]))) .so-audio-block--empty {
		display: none !important;
	}
</style>
