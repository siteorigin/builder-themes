<script>
	/**
	 * Video, a widescreen table card: an introduction, then the site's runtime player set in a paper mat
	 * (the same 1px-edged margin as Cruet's pictures).
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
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
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// The address arrives as a video value ({ url }) or as plain text; with none, the player draws nothing and no mat is set.
	const playable = $derived(has(typeof url === 'string' ? url : url?.url));
</script>

<!-- With no address to play there is nothing to show a visitor, so the section is left out (kept in the editor). -->
{#if playable || so_editing}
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
			<div class={['video__mat', !playable && 'video__mat--bare', so_o?.mat]}>
				<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
			</div>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.video__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.video__intro {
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

	/* The mat. The player rounds its own corners to the large radius: here it is the mat's small one, and nested inside it. */
	.video__mat {
		--so-radius-lg: var(--so-radius-sm);
		min-inline-size: 0;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.video--tone-inverse) .video__mat {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	/* Widescreen unless its shape is set, and taller when a long title needs it: clipping rather than hiding what runs
	   over keeps the height its words ask for. */
	/* design-lint-allow selector-weight: outweighs the runtime player's own minimum height */
	:where(.video__mat) :global(.so-video.so-video.so-video.so-video) {
		aspect-ratio: 16 / 9;
		min-block-size: auto;
		overflow: clip;
	}
	/* What holds the frame open keeps the player's own shape. */
	/* design-lint-allow selector-weight: matches the runtime player's weight */
	:where(.video__mat) :global(.so-video.so-video.so-video)::before {
		aspect-ratio: inherit;
	}
	/* Nothing to play: the player draws nothing, so there is no empty mat or gap either. */
	.video__mat--bare {
		padding: 0;
		background: none;
		border: 0;
	}
	/* An address the player or frame cannot use draws nothing as well: an empty mat is never shown. */
	.video__mat:where(:empty) {
		display: none;
	}
</style>
