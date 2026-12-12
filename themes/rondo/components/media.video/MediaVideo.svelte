<script>
	/**
	 * Video: one video under an optional heading, a YouTube or Vimeo video or an MP4 or WebM video file, poster first: it
	 * stands on a solid field, stepped in from the edge, with a large square play control labelled with the video's
	 * title at its foot.
	 *
	 * The player (../runtime/VideoPlayer.svelte) shows a hosted video's Play button, naming the video and its host over
	 * the poster, and loads the host's player only when a visitor presses it; a video file plays in the browser's own
	 * player, with controls or as a muted loop (playback). An empty or unsupported video shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';

	let {
		eyebrow = '',
		heading = 'A look inside the studio',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = null,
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

<section class={['video', 'so-section', `video--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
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
			</div>
		{/if}
		<div class="video__stage">
			<div class="video__stage">
			<VideoPlayer {url} {title} {poster} {playback} class={so_o?.player} />
		</div>
		</div>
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.video__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The marker: a square and a mono label. */
	.video__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.video__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__eyebrow::before {
		background: var(--so-color-accent);
	}
	.video__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.video__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in beneath it, to the far side. */
	@media (min-width: 1024px) {
		.video__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
		}
		.video__eyebrow,
		.video__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.video__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 6 / 12, 1) + 1) / -1;
		}
	}

	/* The player stands on a solid field it steps off, like a print laid on a coloured board. */
	.video__stage {
		position: relative;
		min-width: 0;
		isolation: isolate;
	}
	.video__stage::before {
		content: '';
		position: absolute;
		inset-block: var(--so-space-lg) calc(var(--so-space-lg) * -1);
		inset-inline: calc(var(--so-space-lg) * -1) var(--so-space-lg);
		z-index: -1;
		background: var(--so-color-brand);
	}
	:where(.video--tone-inverse) .video__stage::before {
		background: var(--so-color-accent);
	}

	/* The runtime's play control, drawn square and set at the foot of the poster: a lime square, the label in the marker
	   face and the video's title in display type. These rules outweigh the runtime's own scoped ones. */
	/* design-lint-allow selector-weight: the runtime's player styles itself with a scoped class; Rondo draws its play control over them */
	.video__stage :global(.so-video__play) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		text-align: start;
	}
	/* design-lint-allow selector-weight: outweighs the runtime's circle */
	.video__stage :global(.so-video__icon) {
		width: 5rem;
		height: 5rem;
		margin-block-end: var(--so-space-xs);
		padding: var(--so-space-sm);
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	/* design-lint-allow selector-weight: outweighs the runtime's label */
	.video__stage :global(.so-video__label),
	.video__stage :global(.so-video__note) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* design-lint-allow selector-weight: outweighs the runtime's title */
	.video__stage :global(.so-video__title) {
		max-width: 20ch;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	/* design-lint-allow selector-weight: outweighs the runtime's round pause button */
	.video__stage :global(.so-video__toggle) {
		border-radius: 0;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: outweighs the runtime's hover */
		.video__stage :global(.so-video__play:hover .so-video__icon) {
			background: var(--so-color-surface);
		}
	}

	@media (min-width: 1024px) {
		.video__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.video__intro {
			grid-column: 1 / -1;
		}
		.video__stage {
			grid-column: 2 / -1;
		}
		.video__stage:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
