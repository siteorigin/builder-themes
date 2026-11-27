<script>
	/**
	 * Video: one YouTube or Vimeo video under an optional heading. Foundation theme code component.
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a Play button that names the video and its host, and loads
	 * the host's player only when a visitor presses it. An empty or unsupported address shows no player.
	 */
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let { eyebrow = '', heading = '', lead = '', title = '', url = '', variant = 'default', class: className = '' } = $props();
	const text = (v) => (typeof v === 'string' ? v : '');
	const headingText = $derived(text(heading).trim());
</script>

<section class={['so-video-section', 'so-video-section--' + variant, className]}>
	<div class="so-video-section__inner">
		{#if eyebrow || headingText || lead}
			<div class="so-video-section__intro">
				{#if eyebrow}<p class="so-video-section__eyebrow">{eyebrow}</p>{/if}
				{#if headingText}<h2 class="so-video-section__heading">{heading}</h2>{/if}
				{#if lead}<p class="so-video-section__lead">{lead}</p>{/if}
			</div>
		{/if}
		<VideoPlayer url={text(url)} title={text(title)} />
	</div>
</section>

<style>
	.so-video-section {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.so-video-section--muted {
		background: var(--so-color-surface-alt);
	}
	.so-video-section--inverse {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-video-section__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	.so-video-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 760px;
	}
	.so-video-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		line-height: var(--so-text-eyebrow-line-height);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.so-video-section--inverse .so-video-section__eyebrow {
		color: var(--so-color-accent);
	}
	.so-video-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
	}
	.so-video-section__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	.so-video-section--inverse .so-video-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
</style>
