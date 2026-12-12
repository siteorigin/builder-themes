<script>
	/**
	 * The strong move: the ruled screening. The intro sits in a start rail and the video hangs from one strong rule in
	 * the wide column, in the runtime's widescreen frame with a caption line beneath it. The player's own look (its
	 * Play button naming the video and its host, the muted loop's toggle) is the runtime's; the frame takes the theme's
	 * radius and sits on the rule. The host's player loads only when a visitor presses Play.
	 */
	import { has } from '../runtime/util.js';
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

<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, !hasIntro && 'video--bare', so_o?.root, className]}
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
		<div class={['video__main', so_o?.media]}>
			<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
			{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['video__caption', so_o?.caption]}>{caption}</p>{/if}
		</div>
	</div>
</section>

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
	.video__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.video--tone-inverse) .video__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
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

	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		.video__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--video-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.video--bare) .video__inner {
			display: flex;
		}
		.video__heading {
			max-width: none;
		}
		.video__main {
			grid-column: 2;
		}
	}
</style>
