<script>
	/**
	 * Audio player: one recording under an optional heading, in the browser's own player, with its title, an artist
	 * or subtitle, an optional transcript to open and an optional download link. The heading stands in a rail at the
	 * start, and the recording is a ruled row stepped in beside it.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"), and its keyboard
	 * controls are the browser's own. A library recording is a file of the site, under its base path; an https://
	 * address plays from where it is. With nothing to play, no player shows (Project health says so).
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
		title = 'Sample recording: how we brief a project',
		artist = 'Sample show',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const text = visitorText();
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const empty = $derived(!hasIntro && !src && !has(title) && !has(artist) && !has(transcript));
</script>

<section class={['audio', 'so-section', `audio--tone-${variant_tone}`, empty && 'audio--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['audio__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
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
		{#if src || has(title) || has(artist) || has(transcript)}
			<figure class={['audio__card', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : has(heading) ? heading : has(artist) ? artist : text().audioLabel}></audio>
				{/if}
				{#if has(transcript) || download}
					<div class="audio__extras">
						{#if has(transcript)}
							<details class="audio__transcript" open={openTranscript}>
								<summary class={['audio__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="audio__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.audio {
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
		--audio-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.audio__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.audio__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.audio__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.audio__lead {
		max-width: 34rem;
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
		opacity: 0.8;
	}

	/* The recording as a ruled row: a heavy rule opens it, the title in display type, the artist in the label face. */
	.audio__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		color: inherit;
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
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
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: var(--so-color-on-inverse);
	}
	/* The browser's own player, as wide as the row: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
	}
	.audio__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.audio__transcript {
		flex: 1 1 18rem;
		min-width: 0;
	}
	/* The theme hides the browser's own marker: a plus turns to a cross when the transcript is open. */
	.audio__summary {
		display: flex;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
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
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		min-height: 44px;
	}

	/* From desktop the heading sits in a rail at the start and the recording steps in beside it. */
	@media (min-width: 1024px) {
		.audio__inner {
			display: grid;
			--audio-columns: max(2, var(--so-grid-columns));
			--audio-rail: round(max(1, min(var(--audio-columns) - 1, var(--audio-columns) * var(--audio-split) / 12)), 1);
			grid-template-columns: repeat(var(--audio-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: min(var(--so-grid-gutter), 85% / var(--audio-columns));
		}
		.audio__intro {
			grid-column: 1 / span var(--audio-rail);
			/* Keep a clear track before the recording where the introduction has room. */
			--audio-inset: clamp(0, var(--audio-rail) - 3, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--audio-inset) / var(--audio-rail));
		}
		.audio__card {
			grid-column: calc(var(--audio-rail) + 1) / -1;
		}
		.audio__card:where(:only-child) {
			grid-column: calc(round(var(--audio-columns) / 4, 1) + 1) / -1;
		}
	}
	:global(:where(html:not([data-so-editing]))) .audio--empty {
		display: none !important;
	}
</style>
