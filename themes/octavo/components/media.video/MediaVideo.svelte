<script>
	/**
	 * Video section.
	 * The move: a magazine pairing, a narrow introduction rail hung from a hairline beside a 16:9 player on
	 * the site grid (stacked on a phone), with no intro the player takes nine columns and stops there.
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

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
		variant_layout = 'rail',
		frameShape = 'wide',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const video = $derived(parseVideoUrl(url));
	const empty = $derived(!video);
	const text = visitorText();
	const accessibleTitle = $derived(video?.provider !== 'file' || has(title) ? title : has(heading) ? heading : has(caption) ? caption : text().videoPlay);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || !empty || so_editing}
	<section
		class={['video', 'so-section', `video--tone-${variant_tone}`, `video--shape-${frameShape}`, `video--layout-${variant_layout}`, so_o?.root, className]}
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
			{#if !empty || so_editing}
				<figure class={['video__main', so_o?.media]}>
					<VideoPlayer {url} title={accessibleTitle} {poster} {playback} class={['video__player', so_o?.player]} />
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.video) {
		--video-muted: var(--so-color-muted);
	}
	/* The section is the container its rail answers to, measured inside the page's gutters, as every headed band's is. */
	.video {
		overflow-wrap: anywhere;
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		--video-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.video__main {
		min-width: 0;
		margin: 0;
	}
	.video__main:where(:empty) {
		display: none;
	}
	.video__inner {
		--video-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words: a kicker over a plain sans heading, under the rail's ink rule, as every headed band's are. */
	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.video__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.video__lead {
		color: var(--video-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The frame is drawn by the runtime's VideoPlayer, so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.video :global(.so-video) {
		aspect-ratio: var(--octavo-video-ratio, 16 / 9);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Reserve the poster with the runtime's grid spacer. Its neighbouring
	   button can then grow taller than the ratio in a narrow column. */
	.video :global(.so-video:has(> .so-video__play)) {
		aspect-ratio: auto;
	}
	.video :global(.so-video)::before {
		aspect-ratio: var(--octavo-video-ratio, 16 / 9);
	}
	.video :global(.so-video__icon) {
		width: 3rem;
		height: 3rem;
		padding: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: 0;
		background: transparent;
	}
	.video :global(.so-video__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video :global(.so-video__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	.video :global(.so-video__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}
	.video :global(.so-video__toggle) {
		border-radius: 0;
	}
	@media (hover: hover) {
		.video :global(.so-video__play:hover .so-video__icon) {
			background: color-mix(in srgb, currentColor 14%, transparent);
		}
	}
	/*
	 * The magazine layout: the introduction in the rail every headed band shares (a quarter of the columns by default), the frame
	 * from the next column line, the seam every band's content starts on.
	 */
	@container (min-width: 56rem) {
		:where(.video--layout-rail) .video__inner:where(:has(> .video__main)) {
			--video-columns: max(2, var(--so-grid-columns));
			--video-rail: round(max(1, min(var(--video-columns) - 1, var(--video-columns) * var(--video-split) / 12)), 1);
			grid-template-columns: repeat(var(--video-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.video--layout-rail) .video__intro:where(:not(:only-child)) {
			grid-column: 1 / span var(--video-rail);
			min-width: 0;
			max-width: none;
			align-self: start;
		}
		:where(.video--layout-rail) .video__main {
			grid-column: calc(var(--video-rail) + 1) / -1;
		}
		:where(.video--layout-rail) .video__main:where(:only-child) {
			grid-column: 1 / span round(var(--video-columns) * 3 / 4, 1);
		}
	}

	:where(.video--layout-stack) .video__inner {
		max-inline-size: var(--so-container-reading);
	}
	.video__caption {
		margin-block-start: var(--so-space-xs);
		max-inline-size: 60ch;
		color: var(--video-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	:where(.video--shape-standard) {
		--octavo-video-ratio: 4 / 3;
	}
	:where(.video--shape-square) {
		--octavo-video-ratio: 1;
	}
	:where(.video--shape-vertical) {
		--octavo-video-ratio: 9 / 16;
	}
	.video:where(.video--shape-vertical) :global(.so-video) {
		max-inline-size: min(100%, 25rem);
	}
	/* A pale poster still needs a dark enough ground under the host notice. */
	.video :global(.so-video.so-video--poster .so-video__play) {
		background: color-mix(in srgb, var(--so-color-inverse) 78%, transparent);
	}
	.video :global(.so-video--poster .so-video__note) {
		color: var(--so-color-on-inverse);
	}

	:where(.video--shape-vertical) .video__main {
		inline-size: min(100%, 25rem);
	}
	:where(.video--shape-vertical) .video__main:where(:only-child) {
		grid-column: 1 / -1;
		justify-self: center;
	}
</style>
