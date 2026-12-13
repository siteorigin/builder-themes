<script>
	/** A recording with cover art. The native player and transcript work without script. */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = '',
		artist = '',
		cover = { assetId: null, alt: '' },
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		variant_art = 'sleeve',
		so_px = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	// The last paragraph may survive clearing the transcript in a rich text editor.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && readable(value.spans ?? value.items ?? value.text);
	const hasTranscript = $derived(readable(transcript));
	const hasCaption = $derived(has(title) || has(artist));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const empty = $derived(!src && !hasCaption && !hasTranscript && !cover?.src);
</script>

<figure class={['so-audio-block', `so-audio-block--tone-${variant_tone}`, empty && 'so-audio-block--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if cover?.src || hasCaption}
		<figcaption class={['so-audio-block__track', variant_art === 'wide' && 'so-audio-block__track--wide']}>
			{#if cover?.src}
				<div class="so-audio-block__sleeve">
					<SoImage image={cover} frame={so_px?.cover} sizes={variant_art === 'wide' ? 'auto, (min-width: 48rem) 44rem, 100vw' : 'auto, 10rem'} class={['so-audio-block__cover', so_o?.cover]} />
				</div>
			{/if}
			{#if hasCaption}
				<div class={['so-audio-block__caption', so_o?.caption]}>
					{#if has(title)}<p data-so-text={so_text?.('title')} class={['so-audio-block__title', so_o?.title]}>{title}</p>{/if}
					{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['so-audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
				</div>
			{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['so-audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}></audio>
	{/if}
	{#if hasTranscript || download}
		<div class={['so-audio-block__extras', so_o?.extras]}>
			{#if hasTranscript}
				<details open={openTranscript} class="so-audio-block__transcript">
					<summary class={['so-audio-block__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="so-audio-block__toggle-icon" /><span class="so-audio-block__summary-label" data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['so-audio-block__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
			{#if download}
				<SoLink link={download} class={['so-audio-block__download', so_o?.download]}><span class="so-audio-block__download-label" data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
			{/if}
		</div>
	{/if}
</figure>

<style>
	:global(:where(html:not([data-so-editing]))) .so-audio-block--empty {
		display: none !important;
	}
	.so-audio-block__track {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.so-audio-block__track:where(.so-audio-block__track--wide) {
		flex-direction: column;
		align-items: stretch;
	}
	.so-audio-block__sleeve {
		width: min(calc(var(--audio-cover) * 1rem), 100%);
		flex: none;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	.so-audio-block__sleeve:where(:not(:only-child)) {
		max-width: 30%;
	}
	:where(.so-audio-block__track--wide) .so-audio-block__sleeve {
		width: 100%;
		max-width: none;
	}
	:where(.so-audio-block__sleeve) :global(.so-audio-block__cover) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		height: auto;
		object-fit: cover;
	}
	:where(.so-audio-block__track--wide) :global(.so-audio-block__cover) {
		aspect-ratio: 2 / 1;
	}

	/* Plain has no background of its own: its words take the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-audio-block {
		--audio-cover: 6;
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
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-audio-block:where(.so-audio-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-audio-block:where(.so-audio-block--tone-campaign) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.so-audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.so-audio-block__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		overflow-wrap: anywhere;
	}
	.so-audio-block__artist {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		opacity: 0.86;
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
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		overflow-wrap: anywhere;
		font-weight: var(--so-text-button-weight);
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
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		overflow-wrap: anywhere;
	}
</style>
