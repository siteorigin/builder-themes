<script>
	/** A product in motion. The Builder handles provider consent, playback and reduced motion. */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		caption = '',
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		variant_shape = 'wide',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const source = $derived(parseVideoUrl(url));
	// Hosted players can name their provider. Give an unnamed file a label too.
	const name = $derived(has(title) ? title : has(caption) ? caption : source?.provider === 'file' ? text().videoPlay : '');
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && readable(value.spans ?? value.items ?? value.text);
	const hasTranscript = $derived(readable(transcript));
	const empty = $derived(!source && !hasTranscript);
</script>

<div class={['so-video-block', `so-video-block--tone-${variant_tone}`, `so-video-block--shape-${variant_shape}`, empty && 'so-video-block--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<figure class={['so-video-block__figure', !source && 'so-video-block__figure--empty']}>
		<VideoPlayer {url} title={name} {poster} {playback} class={['so-video-block__player', so_o?.player]} />
		{#if source && has(caption)}
			<figcaption data-so-text={so_text?.('caption')} class={['so-video-block__caption', so_o?.caption]}>{caption}</figcaption>
		{/if}
	</figure>
	{#if hasTranscript}
		<details class="so-video-block__transcript" open={openTranscript}>
			<summary class={['so-video-block__summary', so_o?.transcriptLabel]}>
				<SoIcon name="plus" class="so-video-block__toggle-icon" />
				<span class="so-video-block__label" data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
			</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['so-video-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
</div>

<style>
	/* Plain has no background of its own: its caption takes the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-video-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-video-block:where(.so-video-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-video-block:where(.so-video-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The player's shape is its own box's, so the Player part sets it: what the player holds its frame open with follows. The
	   ratio is the box's inside any border, as the player draws it. */
	:where(.so-video-block) :global(.so-video-block__player) {
		/* A scroll container would squash the Play label to the preferred ratio. Keep the
		   full title and host visible at 200% text size, even in a very wide custom frame. */
		overflow: clip !important;
		min-height: auto !important;
		aspect-ratio: auto 16 / 9;
	}
	:where(.so-video-block) :global(.so-video-block__player::before) {
		aspect-ratio: inherit !important;
	}
	.so-video-block:where(.so-video-block--tone-campaign) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.so-video-block__figure {
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin: 0;
		gap: inherit;
	}
	.so-video-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.86;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-video-block--empty,
	:global(:where(html:not([data-so-editing]))) .so-video-block__figure--empty {
		display: none !important;
	}
	:where(.so-video-block--shape-square) :global(.so-video-block__player) {
		aspect-ratio: auto 1;
	}
	:where(.so-video-block--shape-portrait) :global(.so-video-block__player) {
		aspect-ratio: auto 9 / 16;
	}
	.so-video-block__transcript {
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	.so-video-block__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
	}
	:where(.so-video-block__summary) :global(.so-video-block__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.so-video-block__transcript) :global(.so-video-block__transcript-text) {
		padding-block-start: var(--so-space-xs);
	}
</style>
