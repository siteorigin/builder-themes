<script>
	/**
	 * An audio recording: an intro, then one panel (a white surface on a hairline) holding the recording's title and
	 * artist or subtitle, the browser's own player, a transcript to open and a download link.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). A library
	 * recording is a file of the site, under its base path; an https:// address plays from where it is; with nothing to
	 * play, no player shows. The transcript is a native disclosure, and only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
		cover = { src: null, alt: '' },
		title = '',
		artist = '',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	// A cleared rich-text editor can leave a blank paragraph.
	const hasWords = (spans) => spans.some((span) => has(span.text));
	const hasTranscript = $derived(transcript.some((block) => {
		if (block?.spans) return hasWords(block.spans);
		if (block?.items) return block.items.some(hasWords);
		return has(block);
	}));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && has(downloadLabel) && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if src || hasTranscript || so_editing}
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
		<div class={['audio__content', so_o?.content]}>
			<figure class={['audio__recording', 'so-surface', so_o?.card]}>
				{#if has(title) || has(artist) || has(cover)}
					<figcaption class="audio__caption">
						{#if has(cover)}
							<div class={['audio__art', so_o?.art]}>
								<SoImage image={cover} sizes="112px" class={['audio__cover', so_o?.cover]} />
							</div>
						{/if}
						{#if has(title) || has(artist)}
							<div class="audio__byline">
								{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
								{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
							</div>
						{/if}
					</figcaption>
				{/if}
				{#if so_editing && !src && !hasTranscript}<p class="audio__note">Add a recording or a transcript to publish this section.</p>{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}></audio>
				{/if}
				{#if hasTranscript}
					<details class="audio__transcript" open={openTranscript || !has(transcriptLabel)}>
						<summary
							hidden={!has(transcriptLabel)}
							data-so-text={so_text?.('transcriptLabel')}
							class={['audio__summary', so_o?.transcriptLabel]}
						>
							<span class="audio__label">{transcriptLabel}</span>
							<svg class="audio__chevron" viewBox="0 0 20 20" aria-hidden="true">
								<path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" />
							</svg>
						</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
				{#if download}
					<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{downloadLabel}</span></SoLink>
				{/if}
			</figure>
		</div>
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.audio {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.audio:where(.audio--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.audio:where(.audio--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio__inner {
		--audio-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.audio__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.audio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.audio--tone-inverse) .audio__eyebrow {
		color: var(--so-color-accent);
	}
	.audio__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.audio__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	.audio__content {
		width: 100%;
		min-width: 0;
		max-width: 48rem;
	}
	/* One panel: the title and artist, the player, then the transcript and download under hairlines. */
	.audio__recording {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		max-width: 48rem;
		margin: 0;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio__caption {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
	}
	.audio__art {
		flex: 0 0 min(6rem, 32%);
		aspect-ratio: 1;
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio__art) :global(.audio__cover) {
		width: 100%;
		height: 100%;
		min-height: 0;
		contain: size;
		object-fit: cover;
	}
	.audio__byline {
		min-width: 0;
		display: flex;
		flex-direction: column;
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
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.audio__player {
		width: 100%;
		min-width: 0;
		min-height: 44px;
		accent-color: var(--so-color-brand);
	}
	.audio__transcript {
		padding-block-start: var(--so-space-xs);
		border-block-start: var(--so-border-default);
	}
	.audio__summary:where(:not([hidden])) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-xs);
		padding-inline-end: var(--so-space-xs);
		cursor: pointer;
	}
	.audio__summary {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.audio__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.audio__chevron {
		flex: none;
		width: 1.1em;
		height: 1.1em;
	}
	:where(.audio__transcript[open]) .audio__chevron {
		transform: rotate(180deg);
	}
	@media print {
		.audio__chevron {
			display: none;
		}
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		padding-block: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.audio__recording) :global(.audio__download) {
		align-self: start;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	:where(.audio--layout-centered) .audio__inner {
		align-items: center;
	}
	:where(.audio--layout-centered) .audio__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.audio--layout-beside) .audio__inner:where(:has(.audio__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.audio--layout-beside) .audio__intro {
			flex: var(--audio-share) 1 0;
		}
		:where(.audio--layout-beside .audio__inner:has(.audio__intro)) .audio__content {
			flex: calc(12 - var(--audio-share)) 1 0;
		}
	}
</style>
