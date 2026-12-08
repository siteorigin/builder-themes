<script>
	/**
	 * Broadsheet's audio player, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail,
	 * and the recording sits in the wide column beside it, its top level with the kicker: the recording's title in the
	 * serif, the byline (who reads it, and its running time, when the author gives them) in small caps under it, then the
	 * browser's own player across the column, and under that the transcript to open and the download link, in the label
	 * face. Below desktop the heading group stands over the recording; with only one of them, it takes the whole width.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"), and its keyboard
	 * controls are the browser's own. A library recording is a file of the site, under its base path; an https://
	 * address plays from where it is; with nothing to play, no player shows. The transcript is a native disclosure, and
	 * only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'The opening of the lead essay, in its writer’s voice',
		headingLevel = 'h2',
		lead = 'Every essay in the winter issue is read aloud by the person who wrote it. Open the transcript below for the first minutes of Ruth Ainsley reading the lead essay.',
		title = 'What the river keeps',
		artist = 'Ruth Ainsley, opening transcript',
		audio = null,
		transcript = [
			{ type: 'p', spans: [{ text: 'The river at Brockweir is lowest in October, and that is when the bank party goes down to it. There are eleven of them this year, and a dog.' }] },
			{ type: 'p', spans: [{ text: 'They work from the footbridge downstream, a few yards a morning, laying willow along the bank where the spring floods took the soil away.' }] }
		],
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

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasRecording = $derived(has(title) || has(artist) || !!src);
	const hasBody = $derived(hasRecording || has(transcript) || !!download);
	// The player is named by the recording's title, else the section's headline; the site's visitor text has no string
	// for a recording, so with neither the name is plain English.
	const playerName = $derived(has(title) ? title : has(heading) ? heading : 'Audio recording');
</script>

<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, src && 'audio--player', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="audio__inner">
		{#if hasHead}
			<div class="audio__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="audio__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class="audio__heading">{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="audio__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if hasBody}
			<div class="audio__body">
				{#if hasRecording}
					<figure class="audio__recording">
						{#if has(title) || has(artist)}
							<figcaption class="audio__caption">
								{#if has(title)}<p data-so-text={so_text?.('title')} class="audio__title">{title}</p>{/if}
								{#if has(artist)}<p data-so-text={so_text?.('artist')} class="audio__artist">{artist}</p>{/if}
							</figcaption>
						{/if}
						{#if src}
							<audio class="audio__player" controls preload="metadata" {src} aria-label={playerName}></audio>
						{/if}
					</figure>
				{/if}
				{#if has(transcript) || download}
					<div class="audio__extras">
						{#if has(transcript)}
							<details class="audio__transcript">
								<summary class="audio__summary"><SoIcon name="plus" class="audio__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class="audio__transcript-text" />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class="audio__download"><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.audio {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.audio:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.audio:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the recording,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its recording's own (REVIEW.md D1). */
	.audio__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.audio__head,
	.audio__body {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.audio__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.audio__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The recording: its title in the serif and its byline in small caps, then the player across the column. */
	.audio__recording {
		min-width: 0;
		margin: 0;
	}
	.audio__title {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The byline is a label in tracked capitals in its title's ink, the ground's primary ink, which it inherits, so the
	   name reads with the title rather than as small print (REVIEW.md D7). */
	.audio__artist {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* The browser's own player, as wide as the column: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
	}
	.audio__player:where(:first-child) {
		margin-block-start: 0;
	}
	/* On the ink ground the browser draws its own controls dark, so they sit in the section rather than on a pale bar. */
	:where(.audio--tone-inverse) .audio__player {
		color-scheme: dark;
	}

	/* Under the player, in the label face: the transcript to open, and the download link at the row's end. */
	.audio__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		column-gap: var(--so-space-xl);
		margin-block-start: var(--so-space-sm);
	}
	.audio__extras:where(:first-child) {
		margin-block-start: 0;
	}
	.audio__transcript {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.audio__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		min-inline-size: 44px;
		/* An action, not a byline: the caption face in sentence case, at the button's weight. */
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	:where(.audio__summary) :global(.audio__toggle-icon) {
		flex: none;
		width: 1.25em;
		height: 1.25em;
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			color: var(--so-color-brand);
		}
		:where(.audio--tone-inverse) .audio__summary:where(:hover) {
			color: var(--so-color-accent);
		}
	}
	/* The transcript reads as running text, on the reading measure. */
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/*
	 * From desktop, the spread: the heading group in a start rail of two parts, the player across three, tops level. With no
	 * recording to play, the column holds only words (the title, byline and transcript), so the two take equal tracks and
	 * the words keep to the reading measure.
	 */
	@media (min-width: 1024px) {
		.audio__inner:where(:has(> .audio__head):has(> .audio__body)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.audio__inner:where(.audio--player *):where(:has(> .audio__head):has(> .audio__body)) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		.audio__body:where(:not(.audio--player *)) {
			max-width: var(--so-container-reading);
		}
	}
</style>
