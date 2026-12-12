<script>
	/**
	 * The strong move: the ruled recording. The intro sits in a start rail and the recording hangs from one strong rule
	 * in the wide column as a compact ruled panel: its title and artist, the browser's own player, then the transcript
	 * disclosure and the download link, each on a hairline. No card, no pictures.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). A library
	 * recording is a file of the site, under its base path; an https:// address plays from where it is; with nothing to
	 * play, no player shows. The transcript is a native disclosure, and only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Listen',
		heading = 'Hear it from the team',
		headingLevel = 'h2',
		lead = '',
		title = 'Planning the year ahead: a conversation',
		artist = 'Northline Advisory',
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
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, !hasIntro && 'audio--bare', so_o?.root, className]}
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
			<figure class={['audio__main', 'audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
				{/if}
				{#if has(transcript)}
					<details class="audio__transcript">
						<summary class={['audio__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="audio__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
				{#if download}
					<div class="audio__extras">
						<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.audio__inner {
		--audio-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.audio__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.audio__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.audio--tone-inverse) .audio__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.audio__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.audio__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: inherit;
	}

	/* The media hangs from one strong rule. */
	.audio__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	/* The recording is one ruled panel: rows on hairlines under the strong rule, no card. */
	.audio__recording {
		margin: 0;
		gap: 0;
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-end: var(--so-space-md);
	}
	.audio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	.audio__artist {
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: inherit;
	}
	/* The browser's own player, as wide as the panel: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
		margin-block-end: var(--so-space-md);
	}
	.audio__transcript,
	.audio__extras {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.audio__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-weight: var(--so-text-h3-weight);
	}
	:where(.audio__summary) :global(.audio__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-width: 38em;
		padding-block: var(--so-space-xs) var(--so-space-md);
	}
	.audio__extras {
		display: flex;
		align-items: center;
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		.audio__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--audio-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.audio--bare) .audio__inner {
			display: flex;
		}
		.audio__heading {
			max-width: none;
		}
		.audio__main {
			grid-column: 2;
		}
	}
</style>
