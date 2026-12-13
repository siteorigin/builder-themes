<script>
	/** A recording with its own transcript. A transcript can stand alone when the recording is missing. */
	import { resolve } from '$app/paths';
	import { visitorText } from '../runtime/visitor-text.js';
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
		showDownload = false,
		openTranscript = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		variant_layout = 'split',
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
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if src || has(transcript) || so_editing}
<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, `audio--layout-${variant_layout}`, so_o?.root, className]}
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
		{#if has(title) || has(artist) || src || has(transcript) || download}
			<figure class={['audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(heading) ? heading : text().audioLabel}></audio>
				{/if}
				{#if has(transcript)}
					<details open={openTranscript || !src} class="audio__transcript">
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
	/*
	 * Purlin's audio: a recording as a ruled row, its title and artist over the browser's own player, an optional transcript
	 * as a square-marked disclosure and a download link. The heading sits at the start edge beside it from 1024 px.
	 */
	:where(.audio--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.audio--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.audio--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.audio) {
		--audio-rule: var(--so-color-border);
		--audio-quiet: var(--so-color-muted);
		--audio-field: var(--so-color-surface);
	}
	.audio {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.audio--tone-inverse) {
		--audio-rule: color-mix(in srgb, currentColor 26%, transparent);
		--audio-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--audio-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.audio__inner {
		--audio-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.audio__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.audio__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.audio__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.audio__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.audio__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.audio__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--audio-quiet); text-wrap: pretty; }

	/* A recording, ruled: its title and artist, the browser's own player at the full width, an optional transcript and
	   download. */
	.audio__recording { display: grid; gap: var(--so-space-md); min-width: 0; max-width: 44rem; margin: 0; padding-block: var(--so-space-lg); border-block: 1px solid var(--audio-rule); }
	.audio__caption { display: grid; gap: var(--so-space-2xs); }
	.audio__title { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); }
	.audio__artist { font-size: var(--so-text-small-size); color: var(--audio-quiet); }
	.audio__player { display: block; width: 100%; min-width: 0; min-height: 3rem; accent-color: var(--so-color-brand); }
	.audio__transcript { min-width: 0; border-block-start: 1px solid var(--audio-rule); }
	.audio__summary { display: flex; cursor: pointer; align-items: center; justify-content: space-between; gap: var(--so-space-md); min-height: 3rem; font-weight: var(--so-text-h3-weight); }
	.audio__summary::after {
		content: '';
		flex: none;
		box-sizing: border-box;
		width: 1.5rem;
		height: 1.5rem;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		--audio-glyph: currentColor;
		background:
			linear-gradient(var(--audio-glyph), var(--audio-glyph)) center / 0.65rem 2px no-repeat,
			linear-gradient(var(--audio-glyph), var(--audio-glyph)) center / 2px 0.65rem no-repeat;
	}
	:where(.audio__transcript[open]) > .audio__summary::after { background-size: 0.65rem 2px, 0 0; }
	:where(.audio__transcript) :global(.audio__transcript-text) { padding-block: var(--so-space-xs) var(--so-space-sm); color: var(--audio-quiet); }
	:where(.audio__recording) :global(.audio__download) { display: inline-flex; align-items: center; min-height: 2.75rem; justify-self: start; font-weight: var(--so-text-h3-weight); text-decoration: underline; text-underline-offset: 0.25em; text-decoration-thickness: 1.5px; }
	@media (hover: hover) { .audio__summary:where(:hover) { text-decoration: underline; text-underline-offset: 4px; } }
	@container (min-width: 1024px) {
		:where(.audio--layout-split) .audio__inner {
			--audio-columns: max(2, var(--so-grid-columns));
			--audio-rail: round(max(1, min(var(--audio-columns) - 1, var(--audio-columns) * var(--audio-split) / 12)), 1);
			grid-template-columns: repeat(var(--audio-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.audio--layout-split) .audio__intro { grid-column: 1 / span var(--audio-rail); max-width: none; }
		:where(.audio--layout-split) .audio__recording { grid-column: calc(var(--audio-rail) + 1) / -1; max-width: none; }
		:where(.audio--layout-split) .audio__intro:where(:only-child) { grid-column: 1 / -1; }
		:where(.audio--layout-split) .audio__recording:where(:only-child) { grid-column: 1 / span round(var(--audio-columns) * 2 / 3, 1); }
	}
	@media (forced-colors: active) { .audio__eyebrow::before { background: Highlight; } }
	@media (forced-colors: active) {
		.audio__summary::after { forced-color-adjust: none; color: ButtonText; }
	}
</style>
