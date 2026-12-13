<script>
	/**
	 * Audio, Octavo's way. The move: a labelled player held by rules, with its transcript beside it, never in place of it.
	 * The title and show sit above the browser's own player (quiet, keyboard-operable, never autoplaying) and the
	 * transcript opens under it as a plain disclosure. With no recording there is no player and no stand-in for one: the
	 * title, the show and the transcript (open then, since it is what there is to read) are the block, and it is complete.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = '6. The notebook that outlived three apps',
		artist = 'The Open Notebook',
		artwork,
		artworkShape = 'square',
		audio = null,
		unavailableLabel = 'This recording could not be loaded.',
		transcript = [
			{ type: 'p', spans: [{ text: 'Ellis Marlow', strong: true }, { text: ' — What is the first thing you write in a new notebook?' }] },
			{ type: 'p', spans: [{ text: 'Ada Renner', strong: true }, { text: ' — The date, and a sentence about why I started it. Not a plan, just a sentence.' }] }
		],
		transcriptDisplay = 'auto',
		transcriptLabel = 'Transcript',
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_editing,
		so_eager = false,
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

	const text = visitorText();
	const textLang = visitorTextLang();
	const recording = $derived(has(title) || has(artist) || !!src || has(transcript));
	const label = $derived(has(title) ? title : has(artist) ? artist : text().audioLabel);
	let player = $state();
	let failed = $state(false);
	const expanded = $derived(failed || transcriptDisplay === 'open' || (transcriptDisplay === 'auto' && !src));

	// A remote recording can fail before the visitor script starts.
	$effect(() => {
		failed = !!player?.error;
	});
</script>

{#if recording || so_editing}
	<figure class={['audio-block', `audio-block--tone-${variant_tone}`, `audio-block--shape-${artworkShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(title) || has(artist) || has(artwork)}
			<figcaption class={['audio-block__caption', so_o?.recordingCaption]}>
				{#if has(artwork)}
					<div class="audio-block__frame">
						<SoImage image={artwork} eager={so_eager} sizes="7rem" class={['audio-block__art', so_o?.artwork]} />
					</div>
				{/if}
				{#if has(title) || has(artist)}
					<div class="audio-block__credits">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
					</div>
				{/if}
			</figcaption>
		{/if}
		{#if src}
			{#key src}
				<audio
					bind:this={player} class={['audio-block__player', so_o?.player]}
					controls preload="metadata" {src} aria-label={label} lang={has(title) || has(artist) ? undefined : textLang('audioLabel')}
					onerror={() => (failed = true)} onloadedmetadata={() => (failed = false)}
				></audio>
			{/key}
			{#if failed && has(unavailableLabel)}
				<p role="status" data-so-text={so_text?.('unavailableLabel')} class={['audio-block__warning', so_o?.warning]}>{unavailableLabel}</p>
			{/if}
		{/if}
		{#if has(transcript)}
			<details class="audio-block__transcript" open={expanded}>
				<summary class={['audio-block__summary', so_o?.transcriptLabel]}><span data-so-text={so_text?.('transcriptLabel')} class="audio-block__label">{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
				<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
			</details>
		{/if}
		{#if download && !failed}
			<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
		{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* A ruled block: a strong rule above, a hairline under. The soft and dark tones fill it and keep the rules. */
	.audio-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-card) {
		padding-inline: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		padding-inline: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio-block__caption {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		max-inline-size: 100%;
	}
	.audio-block__frame {
		flex: 0 0 clamp(3rem, 25%, 7rem);
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio-block__frame) :global(.audio-block__art) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1;
		object-fit: contain;
	}
	:where(.audio-block--shape-book) :global(.audio-block__art) {
		aspect-ratio: 2 / 3;
	}
	:where(.audio-block--shape-original) :global(.audio-block__art) {
		aspect-ratio: auto;
	}
	.audio-block__warning {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.audio-block__credits {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		max-width: 34em;
	}
	.audio-block__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.audio-block__artist {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: var(--so-color-on-inverse);
	}
	/* The browser's own player, kept whole: the width it is given, no autoplay, its own keyboard and screen reader behaviour. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-height: 54px;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}

	/* The transcript: a plain disclosure, its summary a 44 px target with a plus or minus as the structural cue. */
	.audio-block__transcript {
		align-self: stretch;
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		width: fit-content;
		max-width: 100%;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		cursor: pointer;
		list-style: none;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::before {
		content: '+';
		content: '+' / '';
		display: inline-block;
		flex: none;
		inline-size: 1em;
		text-align: center;
	}
	:where(.audio-block__transcript[open]) .audio-block__summary::before {
		content: '\2212';
		content: '\2212' / '';
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.22em;
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	@media print {
		.audio-block__player,
		.audio-block__summary::before,
		:where(.audio-block) :global(.audio-block__download) {
			display: none;
		}
		.audio-block__transcript::details-content {
			content-visibility: visible;
		}
	}
</style>
