<script>
	/** A product in motion. The Builder handles provider consent, playback and reduced motion. */
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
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
		caption = '',
		linkLabel = '',
		link = null,
		slot_offer = undefined,
		variant_layout = 'full',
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
	const name = $derived(has(title) ? title : has(heading) ? heading : has(caption) ? caption : source?.provider === 'file' ? text().videoPlay : '');
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && readable(value.spans ?? value.items ?? value.text);
	const hasTranscript = $derived(readable(transcript));
	const hasLink = $derived(has(linkLabel) && has(link));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasLink || !!slot_offer);
	const beside = $derived(variant_layout === 'beside' && hasIntro && (!!source || hasTranscript));
	const empty = $derived(!source && !hasTranscript && !hasLink && !slot_offer);
</script>

<section class={['video', 'so-section', `video--tone-${variant_tone}`, `video--shape-${variant_shape}`, empty && 'video--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['video__inner', beside && 'video__inner--beside', variant_layout === 'reading' && 'video__inner--reading', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['video__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
				{#if slot_offer}<div class="video__offer">{@render slot_offer()}</div>{/if}
			</div>
		{/if}
		<div class={['video__media', !source && !hasTranscript && 'video--empty']}>
			<figure class={['video__figure', !source && 'video__figure--empty']}>
				<VideoPlayer {url} title={name} {poster} {playback} class={['video__player', so_o?.player]} />
				{#if source && has(caption)}
					<figcaption data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</figcaption>
				{/if}
			</figure>
			{#if hasTranscript}
				<details class="video__transcript" open={openTranscript}>
					<summary class={['video__summary', so_o?.transcriptLabel]}>
						<SoIcon name="plus" class="video__toggle-icon" />
						<span class="video__label" data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
					</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(:where(html:not([data-so-editing]))) .video--empty,
	:global(:where(html:not([data-so-editing]))) .video__figure:where(.video__figure--empty) {
		display: none !important;
	}
	.video {
		container: video-section / inline-size;
		overflow-wrap: anywhere;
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
		--video-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		align-items: start;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.video__inner:where(.video__inner--reading) {
		max-width: var(--so-container-reading);
	}
	@container video-section (min-width: 52rem) {
		.video__inner {
			gap: var(--so-space-2xl);
		}
		.video__inner:where(.video__inner--beside) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--video-split) / 12) minmax(0, 1fr);
		}
	}
	.video__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.video__offer {
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
	}
	:where(.video__intro) > :global(.video__link) {
		margin-block-start: var(--so-space-xs);
	}
	.video__media {
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	/* A vertical or square clip should fit on a laptop as well as in a phone. */
	:where(.video--shape-portrait) .video__media {
		max-width: 26rem;
	}
	:where(.video--shape-square) .video__media {
		max-width: var(--so-container-reading);
	}
	.video__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.video__figure:where(:has(+ details)) {
		margin-block-end: var(--so-space-xs);
	}
	.video__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		opacity: 0.86;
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
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	/* The player's shape is its own box's, so the Player part sets it: what the player holds its frame open with follows. The
	   ratio is the box's inside any border, as the player draws it. */
	:where(.video__inner) :global(.video__player) {
		/* A scroll container would squash the Play label to the preferred ratio. Keep the
		   full title and host visible at 200% text size, even in a very wide custom frame. */
		overflow: clip !important;
		min-height: auto !important;
		aspect-ratio: auto 16 / 9;
	}
	:where(.video__inner) :global(.video__player::before) {
		aspect-ratio: inherit !important;
	}
	:where(.video--shape-square) :global(.video__player) {
		aspect-ratio: auto 1;
	}
	:where(.video--shape-portrait) :global(.video__player) {
		aspect-ratio: auto 9 / 16;
	}
	.video__transcript {
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	.video__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
	}
	:where(.video__summary) :global(.video__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		padding-block-start: var(--so-space-xs);
	}
</style>
