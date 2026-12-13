<script>
	/** The transcript stands on its own. The download needs a local recording and a file name. */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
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
		so_editing = false,
		class: className = ''
	} = $props();

	const written = $derived(transcript?.some((block) => block.spans ? block.spans.some((span) => has(span.text)) : has(block)));

	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	/** A link that saves a library recording under its own file name, when the placement offers one. */
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

{#if src || written || so_editing}
<figure class={['audio-block', `audio-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) || has(artist)}
		<figcaption class="audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</figcaption>
	{/if}
	{#if so_editing && !src && !written}<p class="audio-block__artist">Choose a recording or add a transcript.</p>{/if}
	{#if src}
		<audio class={['audio-block__player', so_o?.player]} controls preload={raw.startsWith('/') ? 'metadata' : 'none'} {src}
			aria-label={has(title) ? title : has(artist) ? artist : undefined}></audio>
	{/if}
	{#if written}
		<details open={transcriptOpen} class="audio-block__transcript">
			<summary class={['audio-block__summary', so_o?.transcriptLabel]}>
				<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
				<span class="audio-block__toggle-icon" aria-hidden="true"></span>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	{#if download}
		<SoLink link={download} class={['audio-block__download', so_o?.download]}>
			<span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span>
		</SoLink>
	{/if}
</figure>
{/if}

<style>
	.audio-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.audio-block:where(.audio-block--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.audio-block:where(.audio-block--tone-card, .audio-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
	}
	.audio-block:where(.audio-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.audio-block:where(.audio-block--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.audio-block--tone-card) .audio-block__artist {
		color: var(--so-color-muted);
	}
	.audio-block__caption {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.audio-block__title {
		max-width: 23em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.audio-block__artist {
		max-width: 26em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.audio-block--tone-inverse) .audio-block__artist {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.audio-block__player {
		width: 100%;
		min-width: 0;
		min-height: 3rem;
	}
	:global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: max(44px, 2.75rem);
		padding-inline: var(--so-space-xs);
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
	}
	:global(.audio-block__download:where(:focus-visible)) {
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.audio-block__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.audio-block__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		padding-inline: var(--so-space-xs);
		padding-block: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.audio-block__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.audio-block__toggle-icon {
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		margin-inline-end: var(--so-space-xs);
		--chevron-angle: 45deg;
		transform: translateY(-0.15em) rotate(var(--chevron-angle));
	}
	.audio-block__toggle-icon:where(:dir(rtl)) {
		--chevron-angle: -45deg;
	}
	:where(.audio-block__transcript[open]) .audio-block__toggle-icon {
		transform: translateY(0.15em) rotate(calc(var(--chevron-angle) - 180deg));
	}
	:global(.audio-block__transcript-text) {
		max-width: 26em;
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.audio-block__toggle-icon {
			transition: transform 160ms ease;
		}
	}
	@media print {
		:global(.audio-block__download:where(:focus-visible)) {
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.audio-block__transcript {
			break-inside: auto;
		}
		.audio-block__toggle-icon {
			display: none;
		}
	}
</style>
