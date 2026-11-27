<script>
	/**
	 * Video: one YouTube or Vimeo video under an optional heading.
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a Play button that names the video and its host, and loads the
	 * host's player only when a visitor presses it. An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = 'Take a look around',
		lead = '',
		title = '',
		url = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['video', 'so-section', `video--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<div class="video__inner">
		{#if hasIntro}
			<div class="video__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="video__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}<h2 data-so-text={so_text?.('heading')} class="video__heading">{heading}</h2>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="video__lead">{lead}</p>{/if}
			</div>
		{/if}
		<VideoPlayer {url} {title} />
	</div>
</section>

<style>
	.video {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 760px;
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
	}
	.video__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
</style>
