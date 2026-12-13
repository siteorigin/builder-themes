<script>
	/** The transcript stands on its own. The download needs a local recording and a file name. */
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
		variant_layout = 'beside',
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
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

<!-- Keep a page title even when the recording is missing. -->
{#if src || written || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, `audio--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if src || written || so_editing}
			<figure class={['audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if so_editing && !src && !written}<p class="audio__artist">Choose a recording or add a transcript.</p>{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload={raw.startsWith('/') ? 'metadata' : 'none'} {src}
						aria-label={has(title) ? title : has(heading) ? heading : has(artist) ? artist : undefined}></audio>
				{/if}
				{#if written}
					<details open={transcriptOpen} class="audio__transcript">
						<summary class={['audio__summary', so_o?.transcriptLabel]}>
							<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
							<span class="audio__toggle-icon" aria-hidden="true"></span>
						</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
				{#if download}
					<SoLink link={download} class={['audio__download', so_o?.download]}>
						<span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span>
					</SoLink>
				{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.audio {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.audio:where(.audio--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.audio:where(.audio--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.audio__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.audio:where(.audio--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.audio--tone-opening) .audio__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.audio--tone-opening) .audio__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.audio__inner {
		--audio-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		max-width: var(--so-container-content);
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	.audio__intro {
		max-width: var(--so-container-reading);
	}
	:where(.audio--layout-column) .audio__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 768px) {
		:where(.audio--layout-beside) .audio__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.audio--layout-beside) .audio__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--audio-split) / 12);
		}
		:where(.audio--layout-beside) .audio__recording {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--audio-split)) / 12);
		}
	}
	.audio__recording {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
		width: 100%;
		padding: min(var(--so-space-lg), 5%);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.audio--tone-inverse) .audio__recording {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		border-color: color-mix(in srgb, currentColor 20%, transparent);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.audio__artist {
		color: var(--so-color-muted);
	}
	.audio__caption {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.audio__title {
		max-width: 23em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.audio__artist {
		max-width: 26em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.audio__player {
		width: 100%;
		min-width: 0;
		min-height: 3rem;
	}
	:global(.audio__download) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: max(44px, 2.75rem);
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
	}
	.audio__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.audio__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: max(44px, 2.75rem);
		padding-block: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.audio__summary:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	.audio__toggle-icon {
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		margin-inline-end: var(--so-space-xs);
		--chevron-angle: 45deg;
		transform: translateY(-0.15em) rotate(var(--chevron-angle));
	}
	.audio__toggle-icon:where(:dir(rtl)) {
		--chevron-angle: -45deg;
	}
	:where(.audio__transcript[open]) .audio__toggle-icon {
		transform: translateY(0.15em) rotate(calc(var(--chevron-angle) - 180deg));
	}
	:global(.audio__transcript-text) {
		max-width: 26em;
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.audio__toggle-icon {
			transition: transform 160ms ease;
		}
	}
	@media print {
		.audio__transcript {
			break-inside: auto;
		}
		.audio__toggle-icon {
			display: none;
		}
	}
</style>
