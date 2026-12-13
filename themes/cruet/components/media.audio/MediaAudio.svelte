<script>
	/**
	 * Audio player, a listing on a paper panel: an introduction, then the recording set like a menu entry
	 * (its title in the menu-item face, its artist or subtitle as an italic note) over the browser's own player, with the
	 * transcript to open and the download link on a dotted rule beneath.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). A library
	 * recording is a file of the site, under its base path; an https:// address plays from where it is; with nothing to
	 * play, no player shows. The transcript is a native disclosure, and only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'From the bakery',
		heading = 'A note from the baker',
		headingLevel = 'h2',
		lead = 'How the loaf of the week is made, read aloud or written out below.',
		title = 'The loaf of the week',
		artist = 'Mixing, resting and shaping',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const textLang = visitorTextLang();
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const recording = $derived(has(title) || has(artist) || !!src || has(transcript));
</script>

<section
	hidden={!hasIntro && !recording && !so_editing}
	class={['audio', 'so-section', `audio--layout-${variant_layout}`, `audio--tone-${variant_tone}`, so_o?.root, className]}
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
		{#if recording}
			<figure class={['audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class={['audio__caption', so_o?.caption]}>
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}
						lang={has(title) ? undefined : textLang('audioLabel')}></audio>
				{/if}
				{#if has(transcript) || download}
					<div class="audio__aside">
						{#if has(transcript)}
							<details open={openTranscript} class="audio__transcript">
								<summary data-so-text={so_text?.('transcriptLabel')} class={['audio__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} data-so-text={so_text?.('downloadLabel')} class={['audio__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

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
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.audio__inner {
		--audio-split: 4;
		inline-size: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.audio__intro {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.audio__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.audio__heading {
		text-wrap: balance;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.audio__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		text-wrap: balance;
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* The recording: one paper panel, as wide as a reading column and a half. */
	.audio__recording {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-inline-size: 46rem;
		margin: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.audio--tone-inverse) .audio__recording {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.audio__title {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	/* Who made it, or a line about it: the one italic note on the panel, as a menu sets an origin. */
	.audio__artist {
		color: var(--so-color-muted);
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	.audio__player {
		inline-size: 100%;
		min-inline-size: 0;
		max-inline-size: 100%;
		min-block-size: 3rem;
	}
	/* Transcript and download: below a dotted rule, the way a menu sets its footnotes. */
	.audio__aside {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	.audio__transcript {
		flex: 1 1 14rem;
		min-inline-size: 0;
	}
	.audio__summary {
		cursor: pointer;
		list-style: none;
		overflow-wrap: anywhere;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-block-size: max(44px, 2.75rem);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	.audio__summary::after {
		content: '+';
		content: '+' / '';
		flex: none;
		inline-size: 1.25em;
		text-align: center;
	}
	:where(.audio__transcript[open]) .audio__summary::after {
		content: '\2212';
		content: '\2212' / '';
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-inline-size: 36em;
		padding-block: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.audio__aside) :global(.audio__download) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		display: inline-flex;
		align-items: center;
		min-block-size: max(44px, 2.75rem);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	@media (prefers-reduced-motion: no-preference) {
		.audio__summary {
			transition: color 160ms ease;
		}
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand-strong));
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.audio--tone-inverse) .audio__eyebrow {
		color: var(--so-color-accent);
	}
	/* Without an introduction or its companion, the one remaining part keeps the whole row. */
	@media (min-width: 960px) {
		:where(.audio--layout-beside) .audio__inner:where(:has(.audio__intro + .audio__recording)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--audio-split) / 12) minmax(0, 1fr);
			align-items: start;
		}
	}
</style>
