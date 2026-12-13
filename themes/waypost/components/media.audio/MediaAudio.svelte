<script>
	/**
	 * Audio player, plain: an eyebrow, a heading and supporting copy, then one recording in the browser's own player,
	 * with its title, an artist or subtitle, a transcript to open and a download link. It keeps the contract and carries
	 * no design: redesign it in the theme's own language.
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
		so_editing = false,
		class: className = ''
	} = $props();

	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const held = $derived(has(title) || has(artist) || src || has(transcript) || download);
	// With nothing to play or read, a heading over nothing is left out too, unless it is the page's own title.
	const standing = $derived(held || so_editing || (hasIntro && headingLevel === 'h1'));
</script>

{#if standing}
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
			{#if held}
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
{/if}

<style>
	:where(.audio--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--audio-muted: var(--so-color-muted);
		--audio-accent: var(--so-color-brand);
		--audio-rule: var(--so-color-border);
	}
	:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--audio-muted: var(--so-color-muted);
		--audio-accent: var(--so-color-brand);
		--audio-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--audio-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--audio-accent: var(--so-color-accent);
		--audio-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.audio {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.audio__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.audio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--audio-accent);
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
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--audio-muted);
	}

	/* One recording: a ruled block, the title in the display face, the player full width, transcript and download beneath. */
	.audio__recording {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		max-width: var(--so-container-reading);
		margin: 0;
		padding-block: var(--so-space-lg);
		border-block: 1px solid var(--audio-rule);
	}
	.audio__caption {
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
		color: var(--audio-muted);
	}
	.audio__player {
		width: 100%;
		min-height: 44px;
	}
	.audio__transcript {
		width: 100%;
	}
	.audio__summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		color: var(--audio-accent);
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--audio-muted);
	}
	:where(.audio__recording) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
