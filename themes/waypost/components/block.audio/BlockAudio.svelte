<script>
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		title = '',
		artist = '',
		audio = null,
		playerLabel = 'Audio recording',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_text,
		so_editing = false,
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
	const ready = $derived(src || has(transcript));
</script>

{#if ready || so_editing}
	<figure class={['audio-block', variant_tone !== 'default' && `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(title) || has(artist)}
			<figcaption class="audio-block__caption">
				{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
				{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
			</figcaption>
		{/if}
		{#if src}
			<audio class={['audio-block__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(playerLabel) ? playerLabel : 'Audio recording'}></audio>
		{/if}
		{#if has(transcript)}
			<details open={openTranscript} class="audio-block__transcript">
				<summary class={['audio-block__summary', so_o?.transcriptLabel]}>
					<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
					<span class="audio-block__mark" aria-hidden="true"></span>
				</summary>
				<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
			</details>
		{/if}
		{#if download}
			<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
		{/if}
		{#if !ready && !has(title) && !has(artist)}
			<p class="audio-block__artist">Add a recording or transcript.</p>
		{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.audio-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
		color: inherit;
		--audio-rule: color-mix(in srgb, currentColor 26%, transparent);
		--audio-muted: currentColor;
		--audio-accent: currentColor;
	}
	.audio-block:where(.audio-block--tone-card) {
		--audio-rule: var(--so-color-border);
		--audio-muted: var(--so-color-muted);
		--audio-accent: var(--so-color-brand);
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--audio-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--audio-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--audio-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--audio-accent: var(--so-color-accent);
	}

	.audio-block__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.audio-block__title {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.audio-block__artist {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--audio-muted);
	}
	.audio-block__player {
		display: block;
		width: 100%;
		min-height: 44px;
		accent-color: var(--so-color-brand);
		color-scheme: light;
	}
	:where(.audio-block--tone-inverse) .audio-block__player {
		color-scheme: dark;
	}
	:where(.audio-block) :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	.audio-block__transcript {
		width: 100%;
		border-block-start: 1px solid var(--audio-rule);
	}
	.audio-block__summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 44px;
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		color: var(--audio-accent);
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__mark {
		position: relative;
		flex: none;
		width: 1em;
		height: 2px;
		background: currentColor;
	}
	:where(.audio-block__transcript:not([open])) .audio-block__mark::after {
		content: '';
		position: absolute;
		inset: 0;
		background: currentColor;
		transform: rotate(90deg);
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--audio-muted);
	}
	@media print {
		.audio-block__transcript::details-content {
			content-visibility: visible;
		}
		.audio-block__mark {
			display: none;
		}
	}
</style>
