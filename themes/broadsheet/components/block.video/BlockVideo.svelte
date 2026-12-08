<script>
	/**
	 * Broadsheet's video is a captioned figure: the player across the column, square-cornered, and under it the caption
	 * line in the label face, small and quiet, as every picture in the theme has. On the page's own ground there is no
	 * edge or padding; the card and dark tones paint a ground and hold the figure inside it.
	 *
	 * The site's runtime VideoPlayer does the playing: a YouTube or Vimeo video waits behind a Play button on its poster
	 * and loads the host's player only once a visitor presses it, and an MP4 or WebM file plays in the browser's own
	 * player, with controls or as a muted loop. With no video, or one it cannot play, nothing shows to visitors; the
	 * editor keeps the empty frame and its note so a video can be added.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		title = 'Night crossing on the Eastside ferry',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = 'Filmed on the last night crossing of the Eastside ferry, for the lead essay of Issue 13.',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's ground included; Edit keeps the frame and its
	// note, so the author has something to fill.
	const empty = $derived(!parseVideoUrl(url));
</script>

<figure class={['video-block', `video-block--tone-${variant_tone}`, empty && `video-block--empty`, so_editing && 'video-block--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<VideoPlayer {url} {title} {poster} {playback} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class="video-block__caption">{caption}</figcaption>{/if}
</figure>

<style>
	.video-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		min-width: 0;
		margin: 0;
		container-type: inline-size;
		/* Plain paints nothing: the figure takes the column's own ground and ink, and its caption a quieter share of
		   that ink (about 7:1 on the page’s paper and on a soft ground); on a dark or brand section, its ink at full strength. */
		--video-quiet: var(--so-surface-ink, color-mix(in srgb, currentColor 76%, transparent));
	}
	.video-block:where(.video-block--tone-default) {
		--so-surface-ink: inherit;
	}
	.video-block:where(.video-block--tone-card) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--video-quiet: var(--so-color-muted);
	}
	.video-block:where(.video-block--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
		--video-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The caption line under the frame: the label face, small and quiet, on a measure of its own. */
	.video-block__caption {
		max-inline-size: min(50ch, var(--so-container-reading));
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--video-quiet);
		text-wrap: pretty;
	}

	/* The cover before the player loads: its words set as a group on the frame's start edge, a space in from it, under
	   the play glyph. The play label in the button face, the video's name as a subheading, the host's notice in small
	   print. The whole frame stays the one target. */
	/* design-lint-allow selector-weight: the runtime VideoPlayer lays out its cover at its own class and scope (two classes, and it loads after the block's styles); Video's one part is its root, so nothing a placement styles is outweighed */
	:where(.video-block) :global(.so-video__play.so-video__play.so-video__play) {
		align-items: flex-start;
		justify-content: flex-end;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		text-align: start;
	}
	/* design-lint-allow selector-weight: the runtime VideoPlayer sizes its play glyph at its own class and scope (two classes); Video's one part is its root */
	:where(.video-block) :global(.so-video__icon.so-video__icon.so-video__icon) {
		margin-block-end: var(--so-space-xs);
	}
	/* design-lint-allow selector-weight: the runtime VideoPlayer sets its play label's weight at its own class and scope (two classes); Video's one part is its root */
	:where(.video-block) :global(.so-video__label.so-video__label.so-video__label) {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	/* design-lint-allow selector-weight: the runtime VideoPlayer sets its title's measure at its own class and scope (two classes); Video's one part is its root */
	:where(.video-block) :global(.so-video__title.so-video__title.so-video__title) {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* design-lint-allow selector-weight: the runtime VideoPlayer sets its notice's size and opacity at its own class and scope (two classes); Video's one part is its root */
	:where(.video-block) :global(.so-video__note.so-video__note.so-video__note) {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		opacity: 1;
		color: color-mix(in srgb, currentColor 80%, transparent);
	}

	/* The cover in focus, the link before the page runs and the button after: a light ring a step inside its edge, over
	   the dark ground; over a poster it is backed by a dark one, so it shows on light footage too. */
	/* design-lint-allow selector-weight: the runtime VideoPlayer draws its cover's focus ring at its own class, scope and state (three); this one must outweigh it on every host */
	:where(.video-block) :global(.so-video__play.so-video__play.so-video__play:focus-visible) {
		outline: 2px solid var(--so-color-on-inverse);
		outline-offset: -4px;
	}
	/* design-lint-allow selector-weight: the runtime VideoPlayer draws its cover's focus ring at its own class, scope and state (three); this one must outweigh it on every host */
	:where(.video-block) :global(:where(.so-video--poster) > .so-video__play.so-video__play.so-video__play:focus-visible) {
		box-shadow: inset 0 0 0 8px var(--so-color-inverse);
	}

	/* In a wide column the glyph stands beside the words, the pair centred down the frame, on its start edge a step in
	   from it over a poster. The title is as wide as its words up to a 20em measure, and without a poster the pair is
	   centred as it stands. */
	@container (width >= 36rem) {
		/* design-lint-allow selector-weight: the runtime VideoPlayer lays out its cover at its own class and scope (two classes, and it loads after the block's styles); Video's one part is its root, so nothing a placement styles is outweighed */
		:where(.video-block) :global(.so-video__play.so-video__play.so-video__play) {
			display: grid;
			grid-template-columns: auto minmax(0, max-content);
			align-content: center;
			justify-content: start;
			justify-items: start;
			column-gap: var(--so-space-md);
		}
		/* Without a poster there is nothing to keep clear, so the glyph and its words sit as one group in the middle of
		   the cover, the words still on their own start edge. */
		/* design-lint-allow selector-weight: the runtime VideoPlayer lays out its cover at its own class and scope (two classes, and it loads after the block's styles); Video's one part is its root, so nothing a placement styles is outweighed */
		:where(.video-block) :global(:where(.so-video:not(.so-video--poster)) > .so-video__play.so-video__play.so-video__play) {
			justify-content: center;
		}
		/* design-lint-allow selector-weight: the runtime VideoPlayer lays out its cover at its own class and scope (two classes, and it loads after the block's styles); Video's one part is its root, so nothing a placement styles is outweighed */
		/* The glyph stands level with the title's first line, a small step down for its optical centre, so a title that
		   runs to more lines grows under it rather than moving it down; the group as a whole stays centred. */
		:where(.video-block) :global(.so-video__icon.so-video__icon.so-video__icon) {
			grid-row: 2 / span 2;
			align-self: start;
			margin-block: var(--so-space-2xs) 0;
		}
		:where(.video-block) :global(:where(.so-video__play) > :not(svg)) {
			grid-column: 2;
		}
		/* A wide cover sets the video's name at a section title's size. */
		/* design-lint-allow selector-weight: the runtime VideoPlayer sets its title's measure at its own class and scope (two classes); Video's one part is its root */
		:where(.video-block) :global(.so-video__title.so-video__title.so-video__title) {
			/* A definite measure, so it also caps what the title asks of the grid's column: a long title wraps inside it
			   rather than widening the group. */
			max-inline-size: 20em;
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
		/* Centred without a poster, the title keeps a shorter measure, so its wrapped lines fill more of the group's
		   column and the group sits where it looks centred. */
		/* design-lint-allow selector-weight: the runtime VideoPlayer sets its title's measure at its own class and scope (two classes); Video's one part is its root */
		:where(.video-block) :global(:where(.so-video:not(.so-video--poster)) .so-video__title.so-video__title.so-video__title) {
			max-inline-size: min(16em, 32rem, var(--so-container-reading));
		}
	}

	/* Nothing to show: nothing at all to visitors, where the editor keeps the frame and its note for the author.
	   Important, since a placement's own layout would otherwise bring the frame back. */
	.video-block:where(.video-block--empty:not(.video-block--editing)) {
		display: none !important;
	}
</style>
