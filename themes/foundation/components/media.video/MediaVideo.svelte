<script>
	/**
	 * Video: one video under an optional heading, a YouTube or Vimeo video or an MP4 or WebM video file.
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a hosted video's Play button, naming the video and its host over
	 * the poster, and loads the host's player only when a visitor presses it; a video file plays in the browser's own
	 * player, with controls or as a muted loop (playback). An empty or unsupported video shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		eyebrow = '',
		heading = 'Take a look around',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = null,
		playback = 'controls',
		inset = false,
		align = 'center',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Follow the player's own test. Keep a place to finish the settings in Edit.
	const source = $derived(parseVideoUrl(url));
	const shown = $derived(Boolean(so_editing || so_text || source));
	// A file has no host to name it. Use the visible text when its title is blank.
	const playerTitle = $derived(source?.provider === 'file' && !has(title) ? heading : title);
</script>

{#if shown}
	<section
		class={[
			'video', 'so-section',
			`video--tone-${variant_tone}`,
			`video--layout-${variant_layout}`,
			`video--align-${align}`,
			inset && 'video--inset',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['video__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['video__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['video__media', so_o?.media]}>
				<VideoPlayer {url} title={playerTitle} {poster} {playback} class={['video__object', so_o?.player]} />
			</div>
		</div>
	</section>
{/if}

<style>
	.video {
		min-width: 0;
		max-width: 100%;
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
		--video-split: 4;
		container: video-wrap / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.video--layout-reading) .video__inner {
		max-width: var(--so-container-reading);
	}
	:where(.video--layout-centered) .video__intro {
		align-items: center;
		text-align: center;
		margin-inline: auto;
	}

	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.video__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.video__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.video__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.video__media {
		min-width: 0;
	}
	:where(.video--inset) .video__media {
		padding: min(var(--so-space-lg), 5%);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	:where(.video__media) :global(.video__object) {
		margin-inline: auto;
	}

	/* Keep the introduction first on phones and when a column or enlarged
	   text leaves too little room for the two sides. */
	@media (min-width: 1024px) {
		:where(.video--layout-split) .video__inner:where(:has(> .video__intro)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--video-split) / 12) minmax(0, 1fr);
		}
		:where(.video--layout-media-first) .video__inner:where(:has(> .video__intro)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-2xl)) * var(--video-split) / 12);
		}
		:where(.video--layout-media-first) .video__media {
			order: -1;
		}
		:where(.video--align-center) .video__intro {
			align-self: center;
		}
		:where(.video--align-end) .video__intro {
			align-self: end;
		}
	}
	@container video-wrap (width < 56rem) {
		.video__intro,
		.video__media {
			grid-column: 1 / -1;
			order: 0;
		}
	}
</style>
