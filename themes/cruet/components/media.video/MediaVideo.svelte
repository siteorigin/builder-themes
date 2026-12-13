<script>
	/**
	 * Video, a film on a table card: an introduction, then the site's runtime player set in a paper mat
	 * (the same 1px-edged margin as Cruet's pictures).
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { visitorText } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
	import { parseVideoUrl } from '../runtime/video.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = 'Behind the counter',
		heading = 'A morning in the kitchen',
		headingLevel = 'h2',
		lead = 'Watch the first bake of the day, from the dough bench to the cooling rack. It takes about two minutes.',
		title = 'The first bake of the day',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		variant_tone = 'default',
		variant_layout = 'stacked',
		variant_shape = 'wide',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const text = visitorText();
	const video = $derived(parseVideoUrl(url));
	// A host supplies its own fallback title. A file needs a name even without a heading.
	const name = $derived(has(title) ? title : has(heading) ? heading : video?.provider === 'file' ? text().videoPlay : '');
</script>

<!-- An unfinished film keeps its page title, but leaves no empty frame. -->
{#if video || so_editing || (headingLevel === 'h1' && has(heading))}
	<section
		class={['video', 'so-section', `video--layout-${variant_layout}`, `video--tone-${variant_tone}`, `video--shape-${variant_shape}`, so_o?.root, className]}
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
			{#if video || so_editing}
				<div class={['video__media', so_o?.media]}>
					<div class={['video__mat', so_o?.mat]}>
						<VideoPlayer {url} title={name} {poster} {playback} class={['video__player', so_o?.player]} />
					</div>
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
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
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.video__inner {
		--video-split: 4;
		inline-size: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.video__intro {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.video__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.video__heading {
		text-wrap: balance;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.video__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		text-wrap: balance;
	}
	:where(.video--tone-inverse) .video__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	.video__media {
		min-inline-size: 0;
	}
	/* In a narrow mat the player's corners take the small radius. */
	.video__mat {
		--so-radius-lg: var(--so-radius-sm);
		min-inline-size: 0;
		inline-size: 100%;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.video--tone-inverse) .video__mat {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	/* The host needs room for its controls. A long title can make the frame taller still. */
	/* design-lint-allow selector-weight: outweighs the runtime player's own minimum height */
	:where(.video__mat) :global(.so-video.so-video.so-video.so-video) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		aspect-ratio: var(--film-shape, 16 / 9);
		min-block-size: auto;
		overflow: clip;
	}
	/* What holds the frame open keeps the player's own shape. */
	/* design-lint-allow selector-weight: matches the runtime player's weight */
	:where(.video__mat) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}

	/* Tall films keep a readable height, including in a wide column. The player still accepts a custom crop. */
	:where(.video--shape-cinema) .video__mat {
		--film-shape: 21 / 9;
	}
	:where(.video--shape-square) .video__mat {
		--film-shape: 1;
		max-inline-size: min(100%, 40rem);
	}
	:where(.video--shape-portrait) .video__mat {
		--film-shape: 9 / 16;
		max-inline-size: min(100%, 26rem);
	}
	/* A bright poster still leaves enough contrast for the title and the name of the host on hover. */
	:where(.video__mat) :global(.so-video__poster) {
		opacity: 0.62;
	}
	/* design-lint-allow selector-weight: match the player's note */
	:where(.video__mat) :global(.so-video__note.so-video__note) {
		opacity: 1;
	}
	/* design-lint-allow selector-weight: match the player's play icon */
	:where(.video__mat) :global(.so-video__icon.so-video__icon.so-video__icon) {
		border-radius: var(--so-radius-sm);
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		background: color-mix(in srgb, currentColor 10%, transparent);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		color: var(--so-color-accent);
	}
	/* Without an introduction or its companion, the one remaining part keeps the whole row. */
	@media (min-width: 960px) {
		:where(.video--layout-beside) .video__inner:where(:has(.video__intro + .video__media)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--video-split) / 12) minmax(0, 1fr);
			align-items: start;
		}
	}
</style>
