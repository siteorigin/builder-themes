<script>
	/** A recording and its liner notes share the same rule. Asking the browser to
	 * wait for Play avoids fetching metadata for every episode on an index page.
	 */
	import { resolve } from '$app/paths';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		title = '',
		artist = '',
		duration = '',
		cover = { src: null, alt: '' },
		audio = null,
		preload = 'none',
		showDownload = false,
		downloadLabel = 'Download',
		transcript = [],
		transcriptLabel = 'Transcript',
		notesLabel = '',
		notesLink = null,
		variant_transcript = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const local = $derived(/^\/(?!\/)/.test(raw));
	const src = $derived(local ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	const playable = $derived(!!src);
	const name = $derived(has(title) ? title : has(heading) ? heading : has(artist) ? artist : undefined);
	// A recording stored with the site has a file name and can be saved directly.
	const download = $derived(showDownload && local && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const identity = $derived(has(title) || has(artist) || (playable && has(duration)) || has(cover?.src));
	const notes = $derived(has(notesLabel) && has(notesLink));
	const shown = $derived(playable || has(transcript) || so_editing);
	const label = $derived(has(transcriptLabel) ? transcriptLabel : 'Transcript');
	const empty = $derived(!hasIntro && !shown);
</script>

<section
	class={['audio', !empty && 'so-section', `audio--tone-${variant_tone}`, `audio--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty}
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
		{#if shown}
			<figure class={['audio__card', so_o?.card]}>
				{#if identity}
					<figcaption class="audio__identity">
						{#if has(cover?.src)}
							<div class="audio__cover">
								<SoImage image={cover} sizes="auto, 128px" class={['audio__picture', so_o?.cover]} />
							</div>
						{/if}
						{#if has(title) || has(artist) || (playable && has(duration))}
							<div class="audio__credit">
								{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
								{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
								{#if playable && has(duration)}
									<span data-so-text={so_text?.('duration')} class={['audio__duration', so_o?.duration]}>{duration}</span>
								{/if}
							</div>
						{/if}
					</figcaption>
				{/if}
				{#if playable}
					<audio class={['audio__player', so_o?.player]} controls {preload} {src} aria-label={name}></audio>
				{:else if so_editing}
					<p class="audio__empty">Choose a recording in Assets or enter its web address.</p>
				{/if}
				{#if has(transcript)}
					{#snippet copy()}
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__text', so_o?.transcript]} />
					{/snippet}
					{#if variant_transcript === 'text' || !playable}
						<div class="audio__transcript">
							<p data-so-text={so_text?.('transcriptLabel')} class={['audio__label', so_o?.transcriptLabel]}>{label}</p>
							{@render copy()}
						</div>
					{:else}
						<details class="audio__transcript" open={variant_transcript === 'open'}>
							<summary data-so-text={so_text?.('transcriptLabel')} class={['audio__label', so_o?.transcriptLabel]}>{label}</summary>
							{@render copy()}
						</details>
					{/if}
				{/if}
				{#if download || notes}
					<div class="audio__links">
						{#if download}
							<SoLink data-so-text={so_text?.('downloadLabel')} link={download} appearance="text" class={['audio__link', so_o?.download]}>
								{has(downloadLabel) ? downloadLabel : 'Download'}
							</SoLink>
						{/if}
						{#if notes}
							<SoLink data-so-text={so_text?.('notesLabel')} link={notesLink} appearance="text" class={['audio__link', so_o?.notes]}>{notesLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
		:where(.audio) {
		--audio-mark: var(--so-color-brand);
		--audio-quiet: var(--so-color-muted);
		--audio-rule: var(--so-color-border);
	}
	:where(.audio--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.audio--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--audio-mark: var(--so-color-accent);
		--audio-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--audio-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.audio {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		container: audio / inline-size;
	}
	.audio__inner {
		--audio-split: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.audio__intro {
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-md);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.audio__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.audio__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.audio__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.audio__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	@container audio (min-width: 56rem) {
		:where(.audio--layout-default) .audio__inner:where(:has(.audio__intro + .audio__card)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--audio-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: var(--so-container-content);
		}
	}
	.audio__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.audio:where([hidden]) {
		display: none;
	}
	.audio__identity {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md);
	}
	.audio__credit {
		flex: 1 1 min(11em, 55%);
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.audio__cover {
		flex: 0 0 min(7em, 30%);
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.audio__cover) :global(.audio__picture) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.audio__title {
		max-width: 26em;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.audio__artist,
	.audio__empty {
		color: var(--audio-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.audio__duration {
		color: var(--audio-mark);
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.audio__player {
		width: 100%;
		min-width: 0;
	}
	:where(.audio--tone-inverse) .audio__player {
		color-scheme: dark;
	}
	.audio__transcript {
		border-block: 1px solid var(--audio-rule);
	}
	.audio__label {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
	}
	:where(summary).audio__label::-webkit-details-marker {
		display: none;
	}
	:where(summary).audio__label {
		list-style: none;
		cursor: pointer;
		padding-inline-end: var(--so-space-xl);
	}
	:where(summary:focus-visible).audio__label {
		color: var(--audio-mark);
	}
	@media (hover: hover) {
		:where(summary:hover).audio__label {
			color: var(--audio-mark);
		}
	}
	:where(summary).audio__label::before,
	:where(summary).audio__label::after {
		content: '';
		position: absolute;
		inset-inline-end: var(--so-space-xs);
		width: 0.9em;
		height: 2px;
		background-color: var(--audio-mark);
	}
	:where(summary).audio__label::after {
		transform: rotate(90deg);
	}
	:where([open] > summary).audio__label::after {
		content: none;
	}
	:where(.audio__transcript) :global(.audio__text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
	}
	.audio__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.audio__links) :global(.audio__link) {
		min-height: 44px;
		max-width: 100%;
	}
	@media print {
		.audio__transcript::details-content {
			content-visibility: visible;
		}
		.audio__label::before,
		.audio__label::after {
			content: none;
		}
	}
</style>
