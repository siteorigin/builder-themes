<script>
	/**
	 * Video: the heading group, then one video at the container's width, its corners 2px and a hairline under it. On
	 * a linen ground it sits as it is; nothing frames it but the line.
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
		<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.video) {
		--video-rule: var(--so-color-border);
		--video-edge: var(--so-color-text);
		--video-mark: var(--so-color-brand);
		--video-soft: var(--so-color-muted);
	}
	.video {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		--video-rule: color-mix(in srgb, currentColor 20%, transparent);
		--video-edge: currentColor;
		--video-mark: var(--so-color-accent);
		--video-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.video__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.video__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.video__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--video-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.video__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	:where(.video__inner) :global(.video__player) {
		width: 100%;
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
</style>
