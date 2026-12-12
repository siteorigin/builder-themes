<script>
	/**
	 * Listen: the heading group in a start rail under an ink rule, the recording beside it as a ledger entry under its
	 * own ink rule: the title in serif, who made it in small Inter, the browser's own player at full width, then the
	 * transcript as a ruled disclosure with a thin plus, and a download link. Stacked on phones and tablets.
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
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
				{/if}
				{#if has(transcript)}
					<details class="audio__transcript">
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.audio) {
		--audio-rule: var(--so-color-border);
		--audio-edge: var(--so-color-text);
		--audio-mark: var(--so-color-brand);
		--audio-soft: var(--so-color-muted);
		--audio-hover: var(--so-color-brand);
	}
	.audio {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.audio--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.audio--tone-inverse) {
		--audio-rule: color-mix(in srgb, currentColor 20%, transparent);
		--audio-edge: currentColor;
		--audio-mark: var(--so-color-accent);
		--audio-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--audio-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio__inner {
		--audio-split: 4;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.audio__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.audio__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--audio-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.audio__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.audio__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The recording: a ledger entry under an ink rule. */
	.audio__recording {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--audio-edge);
	}
	.audio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio__artist {
		margin-block-start: var(--so-space-xs);
		color: var(--audio-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.audio__player {
		width: 100%;
	}
	/* The transcript: a ruled row that opens, a thin plus at its end. */
	.audio__transcript {
		border-block: 1px solid var(--audio-rule);
	}
	.audio__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 3rem;
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	.audio__summary::after {
		content: '';
		flex: none;
		width: 0.875rem;
		height: 0.875rem;
		background:
			linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat,
			linear-gradient(currentColor, currentColor) center / 1px 100% no-repeat;
	}
	.audio__summary:where([open] > *)::after {
		background: linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat;
	}
	@media (prefers-reduced-motion: no-preference) {
		.audio__summary {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			color: var(--audio-hover);
		}
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-width: 34em;
		padding-block-end: var(--so-space-lg);
	}
	:where(.audio__recording) :global(.audio__download) {
		align-self: flex-start;
	}

	/* From desktop up, the intro hangs in a start rail under an ink rule, the frame in the wide column beside it. */
	@media (min-width: 1024px) {
		.audio__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--audio-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.audio__intro {
			min-width: 0;
			max-width: none;
			margin-block-end: 0;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--audio-edge);
		}
		.audio__recording:where(.audio__inner > *) {
			grid-column: 2;
		}
		.audio__recording:where(.audio__inner:not(:has(.audio__intro)) > *) {
			grid-column: 1 / -1;
		}
	}
</style>
