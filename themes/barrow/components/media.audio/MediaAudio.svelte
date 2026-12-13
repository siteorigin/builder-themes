<script>
	/** A recording with cover art. The native player and transcript work without script. */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
		title = '',
		artist = '',
		cover = { assetId: null, alt: '' },
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		variant_art = 'sleeve',
		variant_layout = 'stack',
		so_px = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const text = visitorText();
	// The last paragraph may survive clearing the transcript in a rich text editor.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && readable(value.spans ?? value.items ?? value.text);
	const hasTranscript = $derived(readable(transcript));
	const hasCaption = $derived(has(title) || has(artist));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const empty = $derived(!src && !hasCaption && !hasTranscript && !cover?.src);
	const beside = $derived(variant_layout === 'beside' && hasIntro && !empty);
</script>

<section class={['audio', 'so-section', `audio--tone-${variant_tone}`, empty && 'audio--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['audio__inner', beside && 'audio__inner--beside', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if !empty}
			<figure class={['audio__card', so_o?.card]}>
				{#if cover?.src || hasCaption}
					<figcaption class={['audio__track', variant_art === 'wide' && 'audio__track--wide']}>
						{#if cover?.src}
							<div class="audio__sleeve">
								<SoImage image={cover} frame={so_px?.cover} sizes={variant_art === 'wide' ? 'auto, (min-width: 48rem) 44rem, 100vw' : 'auto, 10rem'} class={['audio__cover', so_o?.cover]} />
							</div>
						{/if}
						{#if hasCaption}
							<div class={['audio__caption', so_o?.caption]}>
								{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
								{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
							</div>
						{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : text().audioLabel}></audio>
				{/if}
				{#if hasTranscript || download}
					<div class={['audio__extras', so_o?.extras]}>
						{#if hasTranscript}
							<details open={openTranscript} class="audio__transcript">
								<summary class={['audio__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="audio__toggle-icon" /><span class="audio__summary-label" data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class={['audio__download', so_o?.download]}><span class="audio__download-label" data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	:global(:where(html:not([data-so-editing]))) .audio--empty {
		display: none !important;
	}
	.audio__track {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.audio__track:where(.audio__track--wide) {
		flex-direction: column;
		align-items: stretch;
	}
	.audio__sleeve {
		width: min(calc(var(--audio-cover) * 1rem), 100%);
		flex: none;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	.audio__sleeve:where(:not(:only-child)) {
		max-width: 30%;
	}
	:where(.audio__track--wide) .audio__sleeve {
		width: 100%;
		max-width: none;
	}
	:where(.audio__sleeve) :global(.audio__cover) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		height: auto;
		object-fit: cover;
	}
	:where(.audio__track--wide) :global(.audio__cover) {
		aspect-ratio: 2 / 1;
	}

	.audio {
		container: audio-section / inline-size;
		overflow-wrap: anywhere;
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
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
		--audio-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
		min-width: 0;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	@container audio-section (min-width: 52rem) {
		.audio__inner:where(.audio__inner--beside) {
			max-width: var(--so-container-content);
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--audio-split) / 12) minmax(0, 1fr);
		}
	}

	.audio__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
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
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	/* The recording on a card of its own, so it reads as one thing on any background. */
	.audio__card {
		--audio-cover: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding: clamp(var(--so-space-md), 4cqi, var(--so-space-lg));
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.audio--tone-inverse) .audio__card {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 35%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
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
		opacity: 0.86;
	}
	/* The browser's own player, as wide as the card: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
	}
	.audio__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.audio__transcript {
		flex: 1 1 18rem;
		min-width: 0;
	}
	/* The theme hides the browser's own marker: a plus turns to a cross when the transcript is open. */
	.audio__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		overflow-wrap: anywhere;
		font-weight: var(--so-text-button-weight);
	}
	:where(.audio__summary) :global(.audio__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		padding-block-start: var(--so-space-xs);
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		overflow-wrap: anywhere;
	}
</style>
