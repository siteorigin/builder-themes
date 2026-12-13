<script>
	/**
	 * The strong move: the ruled screening. The intro sits in a start rail and the video hangs from one strong rule in
	 * the wide column, in the runtime's widescreen frame with a caption line beneath it. The player's own look (its
	 * Play button naming the video and its host, the muted loop's toggle) is the runtime's; the frame takes the theme's
	 * radius and sits on the rule. The host's player loads only when a visitor presses Play.
	 */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import SoLink from '../runtime/Link.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = 'Meet the firm',
		heading = 'How Northline works with a client',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,

		actionLabel = '',
		actionLink = null,
		so_editing = false,
		variant_layout = 'rail',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const player = $derived(so_editing || !!parseVideoUrl(url));
	const hasMedia = $derived(player || has(transcript));
</script>

{#if hasMedia || hasIntro || so_editing}
<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, variant_layout === 'rail' && hasIntro && hasMedia && 'video--rail', so_o?.root, className]}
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
				{#if action}
					<SoLink link={actionLink} appearance="link" class={['video__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if hasMedia}
			<div class={['video__main', so_o?.media]}>
				{#if player}
					<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
					{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</p>{/if}
				{/if}
				{#if has(transcript)}
					<details class="video__transcript" open={transcriptOpen || !player}>
						<summary class={['video__summary', so_o?.transcriptLabel]}>
							<SoIcon name="plus" class="video__toggle-icon" />
							<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
						</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.video {
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.video__inner {
		--video-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__intro {
		container: video-rail / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.video__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.video__heading {
		text-wrap: balance;
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.video__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: inherit;
	}

	:where(.video__intro) :global(.video__action) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		max-width: 100%;
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}

	/* The media hangs from one strong rule. */
	.video__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	.video__caption {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__caption {
		color: inherit;
	}

	@container video-rail (width < 17rem) {
		.video__heading {
			font-size: min(var(--so-text-h2-size), max(var(--so-text-h3-size), 13cqi));
		}
	}
	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		:where(.video--rail) .video__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--video-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.video--rail) .video__heading {
			max-width: none;
		}
		:where(.video--rail) .video__main {
			grid-column: 2;
		}
	}

	/* A transcript can be read without opening a player. */
	.video__transcript {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.video__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}
	:where(.video__summary) :global(.video__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs);
	}
	@media (hover: hover) {
		.video__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
