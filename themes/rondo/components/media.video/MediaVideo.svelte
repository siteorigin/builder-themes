<script>
	/**
	 * Video: one video under an optional heading, a YouTube or Vimeo video or an MP4 or WebM video file, poster first: it
	 * stands on a solid field, stepped in from the edge, with a large square play control labelled with the video's
	 * title at its foot.
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a hosted video's Play button, naming the video and its host over
	 * the poster, and loads the host's player only when a visitor presses it; a video file plays in the browser's own
	 * player, with controls or as a muted loop. A transcript can stand alone if the film is unavailable.
	 */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = 'A look inside the studio',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = null,
		playback = 'controls',
		caption = '',
		showStep = true,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!hasIntro && !parseVideoUrl(url) && !has(transcript));
</script>

<section class={['video', 'so-section', `video--tone-${variant_tone}`, empty && 'video--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="video__reel">
			<div class={['video__stage', showStep && 'video__stage--stepped']}>
				<VideoPlayer {url} title={has(title) ? title : heading} {poster} {playback} class={so_o?.player} />
			</div>
			{#if has(caption) && parseVideoUrl(url)}<p class={['video__caption', so_o?.caption]} data-so-text={so_text?.('caption')}>{caption}</p>{/if}
			{#if has(transcript)}
				<details class="video__transcript" open={openTranscript}>
					<summary class={['video__summary', so_o?.transcriptLabel]}>
						<SoIcon name="plus" class="video__toggle-icon" />
						<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
					</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
		</div>
	</div>
</section>

<style>
	.video {
		min-width: 0;
		max-width: 100%;
		overflow-x: clip;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.video:where(.video--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.video:where(.video--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.video__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.video__eyebrow {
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
	.video__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.video__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in beneath it, to the far side. */
	@media (min-width: 1024px) {
		.video__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-sm);
		}
		.video__eyebrow,
		.video__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.video__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 6 / 12, 1) + 1) / -1;
		}
	}

	.video__reel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		gap: var(--so-space-sm);
	}
	:global(:where(html:not([data-so-editing]))) .video__reel:where(:not(:has(:global(.so-video), .video__transcript, .video__caption))) {
		display: none;
	}
	.video__stage {
		position: relative;
		min-width: 0;
		isolation: isolate;
	}
	.video__stage:where(:empty) {
		display: none;
	}
	/* One field, behind the film only. Its lower step clears the credit and transcript. */
	.video__stage--stepped {
		padding-block-end: min(5vw, var(--so-space-lg));
	}
	.video__stage--stepped::before {
		content: '';
		position: absolute;
		inset-block: var(--so-space-lg) 0;
		inset-inline: -100vi var(--so-space-lg);
		z-index: -1;
		background: var(--so-color-brand);
		pointer-events: none;
	}
	:where(.video--tone-inverse) .video__stage--stepped::before {
		background: var(--so-color-accent);
	}
	.video__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
		overflow-wrap: anywhere;
	}
	.video__transcript {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		min-inline-size: 0;
	}
	.video__summary {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		gap: var(--so-space-xs);
		overflow-wrap: anywhere;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.video__summary) :global(.video__toggle-icon) {
		flex: none;
		inline-size: 1em;
		block-size: 1em;
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-xs);
		overflow-wrap: anywhere;
	}
	/* The same square play mark on a hosted film and its no-script link. Keeping the poster
	   a little darker also holds the host name legible over a white frame on hover. */
	.video__stage :global(img:where(.so-video__poster)) {
		opacity: 0.76;
	}
	.video__stage :global(button:where(.so-video__play)),
	.video__stage :global(a:where(.so-video__play)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		text-align: start;
	}
	.video__stage :global(svg:where(.so-video__icon)) {
		width: 5rem;
		height: 5rem;
		padding: var(--so-space-sm);
		margin-block-end: var(--so-space-xs);
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.video__stage :global(span:where(.so-video__label, .so-video__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		opacity: 1;
	}
	.video__stage :global(span:where(.so-video__title)) {
		max-width: min(100%, 24ch);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.video__stage :global(button:where(.so-video__toggle)) {
		border-radius: 0;
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the player sets the hovered icon background on two scoped classes */
		.video__stage :global(.so-video__play:hover .so-video__icon) {
			background: var(--so-color-on-inverse);
			color: var(--so-color-inverse);
		}
	}

	@media (min-width: 1024px) {
		.video__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
		}
		.video__intro {
			grid-column: 1 / -1;
		}
		.video__reel {
			grid-column: min(2, var(--so-grid-columns)) / -1;
		}
		.video__reel:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	:global(:where(html:not([data-so-editing]))) .video--empty {
		display: none !important;
	}
</style>
