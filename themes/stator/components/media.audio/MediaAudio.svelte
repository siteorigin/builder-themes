<script>
	/**
	 * Audio player: an eyebrow, a heading and supporting copy, then one recording in the browser's own player,
	 * with its title, an artist or subtitle, a transcript to open and a download link.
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
		title = '',
		artist = '',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		showDownload = false,
		downloadLabel = 'Download',
		introPosition = 'top',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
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

<!-- With nothing to play or read the section leaves a published page, unless its heading is the page’s title. -->
{#if so_editing || (headingLevel === 'h1' && has(heading)) || src || has(transcript)}
<section
	class={[
		'audio', 'so-section', `audio--tone-${variant_tone}`,
		`audio--layout-${variant_layout}`, `audio--intro-${introPosition}`,
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if so_editing || src || has(transcript)}
			<figure class={['audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class={['audio__caption', so_o?.captionGroup]}>
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(heading) ? heading : undefined}></audio>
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
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.audio__inner {
		--audio-split: 4;
		display: grid;
		container-type: inline-size;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.audio__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.audio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__eyebrow {
		color: var(--so-color-accent);
	}
	.audio__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.audio__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.audio) {
		--audio-rule: color-mix(in srgb, currentColor 14%, transparent);
	}
	/* The recording is one framed object: title and artist, the player, its transcript and the download. */
	.audio__recording {
		/* Even in a dark section the recording has a light ground of its own. */
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-hover: var(--so-color-brand-strong);
		--so-surface-link: var(--so-color-brand);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: currentColor;
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		margin: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--audio-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	:where(.audio--tone-inverse) .audio__recording {
		border-color: transparent;
		box-shadow: none;
	}
	.audio__caption {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.audio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio__artist {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
	}
	.audio__player {
		width: 100%;
		min-width: 0;
		accent-color: var(--so-color-brand);
	}
	.audio__transcript {
		border-block-start: 1px solid var(--audio-rule);
	}
	.audio__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	.audio__summary::after {
		content: '+';
		content: '+' / '';
		color: var(--so-color-muted);
	}
	:where(.audio__transcript[open]) .audio__summary::after {
		content: '–';
		content: '–' / '';
	}
	:where(.audio__recording) :global(.audio__transcript-text) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio__recording) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-width: 0;
		max-width: 100%;
		min-height: max(44px, 2.75rem);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	:where(.audio--layout-above) .audio__inner {
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
	}
	:where(.audio--layout-above) .audio__intro {
		justify-items: center;
		text-align: center;
	}
	.audio__intro,
	.audio__recording {
		grid-column: 1 / -1;
		min-width: 0;
	}
	/* A placement can be much narrower than the site. The two sides share
	   one row only when the container has room and both have content. */
	@media (min-width: 1024px) {
		:where(.audio--layout-default, .audio--layout-media-start) .audio__inner:where(:has(> .audio__intro):has(> .audio__recording)) {
			--audio-columns: max(2, var(--so-grid-columns));
			--audio-rail: round(max(1, min(var(--audio-columns) - 1, var(--audio-columns) * var(--audio-split) / 12)), 1);
			grid-template-columns: repeat(var(--audio-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 3%);
			align-items: start;
		}
		@container (min-width: 46rem) {
			:where(.audio--layout-default) .audio__intro:where(:not(:only-child)) {
				grid-column: 1 / span var(--audio-rail);
			}
			:where(.audio--layout-default) .audio__recording:where(:not(:only-child)) {
				grid-column: calc(var(--audio-rail) + 1) / -1;
			}
			:where(.audio--layout-media-start) .audio__intro:where(:not(:only-child)) {
				grid-column: calc(var(--audio-columns) - var(--audio-rail) + 1) / -1;
				grid-row: 1;
			}
			:where(.audio--layout-media-start) .audio__recording:where(:not(:only-child)) {
				grid-column: 1 / span calc(var(--audio-columns) - var(--audio-rail));
				grid-row: 1;
			}
			:where(.audio--intro-center:not(.audio--layout-above)) .audio__intro {
				align-self: center;
			}
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		@container (min-width: 46rem) {
			:where(.audio--intro-sticky:not(.audio--layout-above)) .audio__intro:where(:not(:only-child)) {
				position: sticky;
				top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
</style>
