<script>
	/** The site player handles posters, hosted players, file playback and reduced motion.
	 * Keep a transcript readable even if the owner takes the recording down.
	 */
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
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
	const playable = $derived(!!parseVideoUrl(url));
	const name = $derived(has(title) ? title : has(heading) ? heading : has(caption) ? caption : '');
	const notes = $derived(has(notesLabel) && has(notesLink));
	const shown = $derived(playable || has(transcript) || so_editing);
	const label = $derived(has(transcriptLabel) ? transcriptLabel : 'Transcript');
	const empty = $derived(!hasIntro && !shown);
</script>

<section
	class={['video', !empty && 'so-section', `video--tone-${variant_tone}`, `video--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown}
			<div class={['video__card', so_o?.media]}>
				{#if playable || so_editing}
					<figure class="video__film">
						<VideoPlayer {url} title={name} {poster} {playback} class={['video__player', so_o?.player]} />
						{#if has(caption)}
							<figcaption data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</figcaption>
						{/if}
					</figure>
				{/if}
				{#if has(transcript)}
					{#snippet copy()}
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__text', so_o?.transcript]} />
					{/snippet}
					{#if variant_transcript === 'text' || !playable}
						<div class="video__transcript">
							<p data-so-text={so_text?.('transcriptLabel')} class={['video__label', so_o?.transcriptLabel]}>{label}</p>
							{@render copy()}
						</div>
					{:else}
						<details class="video__transcript" open={variant_transcript === 'open'}>
							<summary data-so-text={so_text?.('transcriptLabel')} class={['video__label', so_o?.transcriptLabel]}>{label}</summary>
							{@render copy()}
						</details>
					{/if}
				{/if}
				{#if notes}
					<div class="video__links">
						{#if notes}
							<SoLink data-so-text={so_text?.('notesLabel')} link={notesLink} appearance="text" class={['video__link', so_o?.notes]}>{notesLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
		:where(.video) {
		--video-mark: var(--so-color-brand);
		--video-quiet: var(--so-color-muted);
		--video-rule: var(--so-color-border);
	}
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.video--tone-sheet) {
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
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--video-mark: var(--so-color-accent);
		--video-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--video-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		container: video / inline-size;
	}
	.video__inner {
		--video-split: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.video__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.video__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.video__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.video__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	@container video (min-width: 56rem) {
		:where(.video--layout-beside) .video__inner:where(:has(.video__intro + .video__card)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--video-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
	}
	:where(.video--layout-reading) .video__inner {
		max-width: var(--so-container-reading);
	}
	.video__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.video:where([hidden]) {
		display: none;
	}
	.video__film {
		display: grid;
		gap: var(--so-space-sm);
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	:where(.video__card) :global(.video__player) {
		border-radius: var(--so-radius-sm);
	}
	.video__caption {
		max-width: var(--so-container-reading);
		white-space: pre-line;
		color: var(--video-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.video__transcript {
		border-block: 1px solid var(--video-rule);
	}
	.video__label {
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
	:where(summary).video__label::-webkit-details-marker {
		display: none;
	}
	:where(summary).video__label {
		list-style: none;
		cursor: pointer;
		padding-inline-end: var(--so-space-xl);
	}
	:where(summary:focus-visible).video__label {
		color: var(--video-mark);
	}
	@media (hover: hover) {
		:where(summary:hover).video__label {
			color: var(--video-mark);
		}
	}
	:where(summary).video__label::before,
	:where(summary).video__label::after {
		content: '';
		position: absolute;
		inset-inline-end: var(--so-space-xs);
		width: 0.9em;
		height: 2px;
		background-color: var(--video-mark);
	}
	:where(summary).video__label::after {
		transform: rotate(90deg);
	}
	:where([open] > summary).video__label::after {
		content: none;
	}
	:where(.video__transcript) :global(.video__text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
	}
	.video__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.video__links) :global(.video__link) {
		min-height: 44px;
		max-width: 100%;
	}
	@media print {
		.video__transcript::details-content {
			content-visibility: visible;
		}
		.video__label::before,
		.video__label::after {
			content: none;
		}
	}
</style>
