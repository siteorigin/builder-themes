<script>
	/**
	 * Audio player, Octavo's way. The move: a labelled player held by rules, with its transcript beside it, never in
	 * place of it. The recording's title and its show sit above the browser's own player (quiet, keyboard-operable,
	 * never autoplaying), and the transcript opens below as a plain disclosure. With no recording there is no player
	 * and no stand-in for one: the title, the show and the transcript (open, since it is then what there is to read)
	 * are the section, and it is complete.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). A library
	 * recording is a file of the site, under its base path; an https:// address plays from where it is; with nothing to
	 * play, no player shows. The transcript is a native disclosure, and only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
		title = 'Episode 12: The notebook that outlived its owner',
		artist = 'The Open Notebook',
		audio = null,
		transcript = [
			{ type: 'p', spans: [{ text: 'Host: This week we start with a single notebook, found in a drawer, and the walks it records. Nothing in it was written to be read by anyone else.' }] },
			{ type: 'p', spans: [{ text: 'Guest: That is what I liked about it. Every page is a street, a date and a few lines about what was there.' }] }
		],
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
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', hasIntro && 'audio__inner--rail', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(title) || has(artist) || src || has(transcript) || download}
			<figure class={['audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class={['audio__caption', so_o?.recordingCaption]}>
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
				{/if}
				{#if has(transcript)}
					<details class="audio__transcript" open={!src}>
						<summary data-so-text={so_text?.('transcriptLabel')} class={['audio__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
				{#if download}
					<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.audio {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.audio:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.audio:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio__inner {
		--audio-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 30em;
		min-width: 0;
	}
	.audio__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.audio__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.audio__lead {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: var(--so-color-on-inverse);
	}

	/* The recording: a strong rule above, a hairline under, the player between its caption and its transcript. */
	.audio__recording {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		max-width: 34em;
	}
	.audio__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.audio__artist {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: var(--so-color-on-inverse);
	}
	/* The browser's own player, kept whole: full width, no autoplay, its own keyboard and screen reader behaviour. */
	.audio__player {
		display: block;
		width: 100%;
		max-width: 40rem;
		min-height: 54px;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio--tone-inverse) .audio__player {
		color-scheme: dark;
	}

	/* The transcript: a plain disclosure, its summary a 44 px target with a plus or minus as the structural cue. */
	.audio__transcript {
		align-self: stretch;
	}
	.audio__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		width: fit-content;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		cursor: pointer;
		list-style: none;
	}
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	.audio__summary::before {
		content: '+';
		content: '+' / '';
		display: inline-block;
		inline-size: 1em;
		text-align: center;
	}
	:where(.audio__transcript[open]) .audio__summary::before {
		content: '\2212';
		content: '\2212' / '';
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.22em;
		}
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.audio__recording) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/*
	 * Wide, with an introduction: the section grid every headed band shares, the heading in the rail (a quarter of the
	 * columns) and the recording from the next column line, the seam every band's content starts on.
	 */
	@container (min-width: 56rem) {
		.audio__inner:where(.audio__inner--rail) {
			--audio-columns: max(2, var(--so-grid-columns));
			--audio-rail: round(max(1, min(var(--audio-columns) - 1, var(--audio-columns) * var(--audio-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--audio-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		/* The rail hangs from the ink rule every headed band's rail does, level with the recording's. */
		.audio__intro {
			grid-column: 1 / span var(--audio-rail);
			min-width: 0;
			max-width: none;
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid currentColor;
		}
		.audio__recording {
			grid-column: calc(var(--audio-rail) + 1) / -1;
		}
	}
</style>
