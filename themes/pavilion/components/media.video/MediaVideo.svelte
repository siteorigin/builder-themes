<script>
	/**
	 * A video: an intro, then one video in the site's runtime player, in a 16:9 frame on 10px corners. The player
	 * shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads the host's
	 * player only when a visitor presses it; a video file plays in the browser's own player, with controls or as a
	 * muted loop (`playback`). An empty or unsupported address shows no player.
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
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
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class="video__frame"><VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} /></div>
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's own frame is drawn by two-class rules (its class and Svelte's scope class), so the one rule that reaches its ::before takes more; it is no part, and the section's own parts are one class. */
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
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
	.video__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* The runtime draws its frames on the large radius; inside this section they take the theme's medium one (10px). */
	.video__inner {
		--so-radius-lg: var(--so-radius-md);
	}
	/* Wide enough to read, never a whole screen tall: the frame stops at 60rem, at the start of the column. */
	:where(.video__inner) :global(.video__player) {
		max-width: 60rem;
	}
	/* The frame's shape is the player's own, and what holds its height takes it from there; a long title still makes it taller. */
	.video__frame {
		width: 100%;
		min-width: 0;
	}
	:where(.video__frame) :global(.so-video) {
		box-sizing: content-box;
		aspect-ratio: 16 / 9;
	}
	:where(.video__frame) :global(.so-video.so-video.so-video.so-video.so-video) {
		min-height: auto;
		overflow: clip;
	}
	:where(.video__frame) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}
</style>
