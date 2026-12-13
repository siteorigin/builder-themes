<script>
	/** A recording on a hairline, its title above the player and a transcript the reader can open without playing it. */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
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
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
</script>

<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', split && 'audio__intro--split', has(eyebrow) && 'audio__intro--eyebrow', so_o?.intro]}>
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
					<figcaption class={['audio__caption', so_o?.recordingLabel]}>
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src || has(transcript) || download}
					<div class={['audio__playback', so_o?.playback]}>
						{#if src}
							<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
						{/if}
						{#if has(transcript)}
							<details class="audio__transcript" open={transcriptOpen}>
								<summary data-so-text={so_text?.('transcriptLabel')} class={['audio__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.audio--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.audio__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.audio--tone-inverse) .audio__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.audio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.audio__heading {
		max-width: 22ch;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.audio__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__eyebrow,
	:where(.audio--tone-inverse) .audio__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The recording hangs from a hairline: its title and artist, then the player, the transcript and the download.
	   The label's share of twelve columns, from desktop up, is its split. */
	.audio__recording {
		--audio-recording-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.audio--tone-inverse) .audio__recording {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	/* The player and what goes with it keep the recording's own gap until they are given another. */
	.audio__playback {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
	}
	.audio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio__artist {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* The browser's own player, as wide as its column. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
		max-width: 100%;
	}
	.audio__transcript {
		min-width: 0;
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.audio--tone-inverse) .audio__transcript {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.audio__summary {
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
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	.audio__summary::after {
		content: '+';
		content: '+' / '';
		margin-inline-start: auto;
	}
	:where(.audio__transcript[open]) .audio__summary::after {
		content: '−';
		content: '−' / '';
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		padding-block: var(--so-space-xs);
		max-width: 62ch;
	}
	:where(.audio__playback) :global(.audio__download) {
		display: inline-flex;
		align-self: start;
		justify-self: start;
		align-items: center;
		min-width: min(44px, 100%);
		min-height: 44px;
		max-width: 100%;
		font-size: var(--so-text-small-size);
	}

	@media (min-width: 1024px) {
		.audio__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.audio__eyebrow,
		.audio__heading {
			grid-column: 1 / span 5;
		}
		.audio__lead {
			grid-column: 1 / span 6;
		}
		:where(.audio__intro--split) .audio__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.audio__intro--eyebrow) .audio__lead {
			grid-row: 1 / span 2;
		}
		/* Title and artist in the first columns, the player and what goes with it across the rest. */
		.audio__recording {
			--audio-columns: max(2, var(--so-grid-columns));
			--audio-span: round(max(1, min(var(--audio-columns) - 1, var(--audio-columns) * var(--audio-recording-split) / 12)), 1);
			--audio-line: calc(var(--audio-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--audio-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
			align-items: start;
		}
		.audio__caption {
			grid-column: 1 / var(--audio-line);
			grid-row: 1;
		}
		.audio__playback {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			align-self: stretch;
			grid-column: var(--audio-line) / -1;
			grid-row: 1;
		}
		/* Beside its label the column keeps three rows, so a recording with no transcript has the same room under it. */
		:where(.audio__recording:has(.audio__caption)) .audio__playback {
			grid-template-rows: repeat(3, auto);
		}
	}
	.audio__playback:where(:only-child),
	.audio__caption:where(:only-child) {
		grid-column: 1 / -1;
	}
	:global(:where(html:not([data-so-editing]))) .audio:where(:not(:has(> .audio__inner > :global(*)))) {
		display: none;
	}
</style>
