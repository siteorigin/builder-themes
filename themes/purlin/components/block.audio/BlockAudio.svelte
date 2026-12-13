<script>
	/** A recording with its own transcript. A transcript can stand alone when the recording is missing. */
	import { resolve } from '$app/paths';
	import { visitorText } from '../runtime/visitor-text.js';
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
		openTranscript = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_editing,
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
	/** A link that saves a library recording under its own file name, when the placement offers one. */
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

{#if src || has(transcript) || so_editing}
<figure class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class="audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}></audio>
	{/if}
	{#if has(transcript)}
		<details open={openTranscript || !src} class="audio-block__transcript">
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
	/*
	 * Purlin's audio: the recording's title and artist as a plain caption over the browser's own player, with a
	 * hairline-ruled transcript disclosure and a text link to download. Plain sits on the page; Card is a white squared
	 * box with a hairline edge; Dark paints its own ground.
	 */
	:where(.audio-block--tone-default) { background-color: transparent; color: inherit; }
	:where(.audio-block--tone-card) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.audio-block--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.audio-block { display: grid; gap: var(--so-space-sm); width: 100%; min-width: 0; max-width: 100%; margin: 0; }
	.audio-block--tone-card, .audio-block--tone-inverse { padding: var(--so-space-md); border-radius: var(--so-radius-md); }
	.audio-block--tone-card { border: 1px solid var(--so-color-border); }
	.audio-block--tone-inverse { border: 1px solid color-mix(in srgb, currentColor 24%, transparent); }
	.audio-block__caption { display: grid; gap: var(--so-space-2xs); min-width: 0; }
	.audio-block__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		overflow-wrap: anywhere;
	}
	.audio-block__artist { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: color-mix(in srgb, currentColor 80%, transparent); overflow-wrap: anywhere; }
	.audio-block__player { display: block; width: 100%; min-width: 0; border-radius: var(--so-radius-sm); }
	.audio-block__transcript { min-width: 0; border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent); }
	.audio-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: 44px;
		font-weight: var(--so-text-h3-weight);
		cursor: pointer;
	}
	.audio-block__summary::after {
		content: '';
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		background:
			linear-gradient(currentColor, currentColor) center / 0.65rem 2px no-repeat,
			linear-gradient(currentColor, currentColor) center / 2px 0.65rem no-repeat;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::after { background-size: 0.65rem 2px, 0 0; }
	@media (hover: hover) { .audio-block__summary:where(:hover) { text-decoration: underline; text-underline-offset: 0.2em; } }
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) { padding-block: var(--so-space-xs) var(--so-space-sm); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.audio-block) :global(.audio-block__download) { justify-self: start; }

	@media (forced-colors: active) {
		.audio-block__summary::after { forced-color-adjust: none; color: ButtonText; }
	}
</style>
