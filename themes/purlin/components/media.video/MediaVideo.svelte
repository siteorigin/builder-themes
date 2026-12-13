<script>
	/** A video and an optional poster. Let the site player decide which addresses it can play. */
	import { parseVideoUrl } from '../runtime/video.js';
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
		variant_layout = 'stacked',
		so_editing,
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
{#if parseVideoUrl(url) || so_editing}
<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, `video--layout-${variant_layout}`, so_o?.root, className]}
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
		<VideoPlayer {url} title={has(title) ? title : heading} {poster} {playback} class={['video__player', so_o?.player]} />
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
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.video--tone-inverse) {
		--video-rule: color-mix(in srgb, currentColor 26%, transparent);
		--video-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--video-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.video__inner {
		--video-split: 4;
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
	.video__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.video__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--video-quiet); text-wrap: pretty; }

	/* The runtime draws the player in its own 16:9 frame; here it only sits in the section, in a reading-friendly width. */
	:where(.video__inner) > :global(.video__player) { max-width: 64rem; }
	@media (forced-colors: active) { .video__eyebrow::before { background: Highlight; } }
	@container (min-width: 56rem) {
		:where(.video--layout-split) .video__inner:where(:has(.video__intro)) {
			--tracks: max(2, var(--so-grid-columns));
			--rail: round(max(1, min(var(--tracks) - 1, var(--tracks) * var(--video-split) / 12)), 1);
			grid-template-columns: repeat(var(--tracks), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.video--layout-split) .video__intro { grid-column: 1 / span var(--rail); }
		:where(.video--layout-split .video__intro) + :global(*) { grid-column: calc(var(--rail) + 1) / -1; }
	}
	:where(.video) :global(.so-video__icon) { border-radius: var(--so-radius-sm); }
</style>
