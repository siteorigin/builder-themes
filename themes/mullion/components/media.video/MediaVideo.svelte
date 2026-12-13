<script>
	/** A film and its caption. The runtime player waits for a visitor to press Play before contacting a video host. */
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
		transcriptOpen = false,
		variant_tone = 'default',
		variant_align = 'start',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
</script>

<section
	class={['video', 'so-section', `video--tone-${variant_tone}`, `video--align-${variant_align}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['video__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['video__intro', split && 'video__intro--split', has(eyebrow) && 'video__intro--eyebrow', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['video__mount', so_o?.mount]}>
			<VideoPlayer {url} {title} {poster} {playback} class={['video__player', so_o?.player]} />
			{#if has(transcript)}
				<details class="video__transcript" open={transcriptOpen}>
					<summary data-so-text={so_text?.('transcriptLabel')} class={['video__summary', so_o?.transcriptLabel]}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
					<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['video__transcript-text', so_o?.transcript]} />
				</details>
			{/if}
		</div>
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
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
		container-type: inline-size;
		min-width: 0;
		max-width: 100%;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.video__inner {
		--frame-columns: 9;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.video__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.video--tone-inverse) .video__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.video__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.video__heading {
		max-width: 22ch;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.video__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.video--tone-inverse) .video__eyebrow,
	:where(.video--tone-inverse) .video__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The frame, and the material below it, share a measure. */
	.video__mount {
		display: flex;
		flex-direction: column;
		align-self: start;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
	}
	:where(.video--align-center) .video__mount {
		align-self: center;
	}
	:where(.video--align-end) .video__mount {
		align-self: end;
	}
	:where(.video__mount) :global(.video__player) {
		max-width: 100%;
	}
	.video__mount:where(:not(:has(> :global(*)))),
	.video:where(:not(:has(.video__intro, .video__mount > :global(*)))) {
		display: none;
	}

	@container (min-width: 58rem) {
		.video__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.video__eyebrow,
		.video__heading {
			grid-column: 1 / span 5;
		}
		.video__lead {
			grid-column: 1 / span 6;
		}
		:where(.video__intro--split) .video__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.video__intro--eyebrow) .video__lead {
			grid-row: 1 / span 2;
		}
		.video__mount {
			width: calc((100% + var(--so-grid-gutter)) * var(--frame-columns) / 12 - var(--so-grid-gutter));
		}
	}
	.video__transcript {
		min-width: 0;
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.video--tone-inverse) .video__transcript {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.video__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		list-style: none;
	}
	.video__summary::-webkit-details-marker {
		display: none;
	}
	.video__summary::after {
		content: '+';
		content: '+' / '';
		margin-inline-start: auto;
	}
	:where(.video__transcript[open]) .video__summary::after {
		content: '−';
		content: '−' / '';
	}
	@media (hover: hover) {
		.video__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.video__transcript) :global(.video__transcript-text) {
		padding-block: var(--so-space-xs);
		max-width: 62ch;
	}
</style>
