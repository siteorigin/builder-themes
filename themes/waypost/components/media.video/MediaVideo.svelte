<script>
	import { parseVideoUrl } from '../runtime/video.js';
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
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
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_layout = 'stack',
		variant_tone = 'default',
		slot_notes = undefined,
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const ready = $derived(parseVideoUrl(url));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || slot_notes);
	// Keep a page title and independently authored notes even if the source has been removed.
	const standing = $derived(ready || so_editing || slot_notes || (has(heading) && headingLevel === 'h1'));
</script>

{#if standing}
	<section
		class={['video', 'so-section', `video--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['video__inner', variant_layout === 'beside' && hasIntro && (ready || so_editing) && 'video__inner--beside', so_o?.container]}>
			{#if hasIntro}
				<div class={['video__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if slot_notes}
						<div class={['video__notes', so_o?.notes]}>
							{@render slot_notes()}
						</div>
					{/if}
				</div>
			{/if}
			{#if ready || so_editing}
				<div class="video__film">
					<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
					{#if has(transcript)}
						<details open={openTranscript} class="video__transcript">
							<summary class={['video__summary', so_o?.transcriptLabel]}>
								<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
								<span class="video__mark" aria-hidden="true"></span>
							</summary>
							<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
						</details>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--video-muted: var(--so-color-muted);
		--video-accent: var(--so-color-brand);
		--video-rule: var(--so-color-border);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--video-muted: var(--so-color-muted);
		--video-accent: var(--so-color-brand);
		--video-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--video-muted: var(--so-color-on-inverse);
		--video-accent: var(--so-color-accent);
		--video-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.video {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
	}
	.video__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.video__notes {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
	}
	@container (min-width: 48rem) {
		.video__inner:where(.video__inner--beside) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:where(.video__inner--beside) .video__intro {
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid currentColor;
		}
	}
	.video__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--video-accent);
	}
	.video__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.video__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--video-muted);
	}

	/* The player is a square-cornered frame on the page with no shadow; its ratio and controls are the runtime's. */
	:where(.video__film) :global(.video__player) {
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	.video__film {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}

	.video__transcript {
		width: 100%;
		border-block-start: 1px solid var(--video-rule);
	}
	.video__summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 44px;
		cursor: pointer;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		color: var(--video-accent);
	}
	.video__summary::-webkit-details-marker {
		display: none;
	}
	.video__mark {
		position: relative;
		flex: none;
		width: 1em;
		height: 2px;
		background: currentColor;
	}
	:where(.video__transcript:not([open])) .video__mark::after {
		content: '';
		position: absolute;
		inset: 0;
		background: currentColor;
		transform: rotate(90deg);
	}
	@media (hover: hover) {
		.video__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--video-muted);
	}
	@media print {
		.video__transcript::details-content {
			content-visibility: visible;
		}
		.video__mark {
			display: none;
		}
	}
</style>
