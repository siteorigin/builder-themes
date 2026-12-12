<script>
	/**
	 * Video, plain: an eyebrow, a heading and supporting copy, then one video in the site's runtime player. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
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

<!-- Published with no video, the section leaves nothing behind; the editor keeps it to fill. -->
{#if has(url) || so_text}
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
		<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's video: the heading at the start edge and the runtime's player in its 16:9 frame beneath, never wider than 64rem.
	 */
	:where(.video--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.video--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.video--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.video) {
		--video-rule: var(--so-color-border);
		--video-quiet: var(--so-color-muted);
		--video-field: var(--so-color-surface);
	}
	.video {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.video--tone-inverse) {
		--video-rule: color-mix(in srgb, currentColor 26%, transparent);
		--video-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--video-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.video__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.video__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.video__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.video__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.video__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.video__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--video-quiet); text-wrap: pretty; }

	/* The runtime draws the player in its own 16:9 frame; here it only sits in the section, in a reading-friendly width. */
	:where(.video__inner) > :global(.video__player) { max-width: 64rem; }
	@media (forced-colors: active) { .video__eyebrow::before { background: Highlight; } }
</style>
