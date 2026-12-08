<script>
	/**
	 * Broadsheet's video, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail, and the
	 * player sits as a square-cornered plate in the wide column beside it, its top level with the kicker, with the video's
	 * title (and its running time, when the author gives one) as its caption under it in the label face: the one place
	 * the title shows, which stays after the video plays. Inside the frame, Play names the video only for screen readers.
	 * Below desktop the heading group stands over the figure; with no heading group the figure takes the whole width.
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`), which waits to be played for a visitor who asks for reduced motion. Published, or in
	 * Preview, with no video the figure goes and the heading group keeps one column; Edit keeps the player's note.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = 'A year on the lower Wye',
		headingLevel = 'h2',
		lead = 'Ruth Ainsley filmed the volunteers who rebuild the riverbanks by hand while she wrote the lead essay of the winter issue. They tell it in their own words.',
		title = 'Laying willow at Brockweir, a six-minute film by Ruth Ainsley',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, so_editing && 'video--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="video__inner">
		{#if hasHead}
			<div class="video__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="video__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class="video__heading">{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="video__lead">{lead}</p>{/if}
			</div>
		{/if}
		<figure class="video__figure">
			<VideoPlayer {url} {title} {poster} {playback} class="video__player" />
			{#if has(title)}<figcaption data-so-text={so_text?.('title')} class="video__caption">{title}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.video:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.video:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the figure,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its figure's own (REVIEW.md D1). */
	.video__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__head {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.video__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		color: var(--so-color-accent);
	}
	.video__heading {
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
	.video__lead {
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

	/* The figure: the player as a square-cornered plate, and the player's own words in the label face. */
	.video__figure {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* On the ink ground the player's own dark frame would melt into the section: a hairline of the paper colour mixed
	   into the ink keeps the plate's edge, past 3:1 against the band. */
	:where(.video--tone-inverse .video__figure) :global(.video__player) {
		box-sizing: border-box;
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 44%, var(--so-color-inverse));
	}
	/*
	 * The caption under the plate carries the film's title and running time, so the frame's own copy only plays it and
	 * says where it loads from: the title inside the Play button is kept for screen readers, which still name the button
	 * by it, and hidden from sight.
	 */
	:where(.video__figure) :global(.so-video__title) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	/*
	 * Play fills the frame, which clips: its ring is drawn inside the frame's edge, 2px of the paper colour over a band of
	 * ink, so it reads over the empty frame and over any poster. The runtime's own ring weighs more than one class, so
	 * this one holds with !important. In forced colours the ring takes the system's focus colour.
	 */
	/* Broadsheet has no motion: the ring is there the moment Play takes focus, not after a frame of the browser's own. */
	:where(.video__figure) :global(.so-video__play) {
		transition-property: none;
	}
	:where(.video__figure) :global(.so-video__play:where(:focus-visible)) {
		outline: 2px solid var(--so-color-on-inverse) !important;
		outline-offset: -4px !important;
		box-shadow: inset 0 0 0 6px var(--so-color-inverse);
	}
	@media (forced-colors: active) {
		:where(.video__figure) :global(.so-video__play:where(:focus-visible)) {
			outline-color: Highlight !important;
		}
	}
	/* A caption takes its figure's width, at the small size (REVIEW.md D4). */
	.video__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.video--tone-inverse) .video__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From desktop, the spread: the heading group in a start rail of two parts, the figure across three, tops level, so a
	   long headline keeps a few lines. */
	@media (min-width: 1024px) {
		.video__inner:where(:has(> .video__head)) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			column-gap: var(--so-space-2xl);
		}
	}

	/* Published, or in Preview, with no video to play: the figure goes and the heading group keeps one column. */
	.video__figure:where(:not(.video--editing *)):where(:not(:has(:global(.so-video:not([data-so-editor-only]))))) {
		display: none;
	}
	@media (min-width: 1024px) {
		.video__inner:where(:not(.video--editing *)):where(:not(:has(:global(.so-video:not([data-so-editor-only]))))) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
