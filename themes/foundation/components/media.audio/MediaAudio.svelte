<script>
	/**
	 * Audio player: one recording under an optional heading, in the browser's own player, with its title, an artist
	 * or subtitle, an optional transcript to open and an optional download link.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"), and its keyboard
	 * controls are the browser's own. A library recording is a file of the site, under its base path; an https://
	 * address plays from where it is. With nothing to play, no player shows (Project health says so).
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Listen',
		headingLevel = 'h2',
		lead = '',
		title = 'Episode 12: Building with light',
		artist = 'The Studio Podcast',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	/** Until the recording or its words are set the section shows in the editor only: a heading over nothing is no use to a visitor. */
	const shown = $derived(Boolean(src || has(transcript) || so_text));
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

{#if shown}
	<section class={['audio', 'so-section', `audio--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['audio__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['audio__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
						{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h1>
						{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h3>
						{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h4>
						{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h5>
						{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h6>
						{:else}<h2 data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</h2>
						{/if}
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<figure class={['audio__card', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio class={['audio__player', so_o?.player]} controls preload="metadata" {src} aria-label={has(title) ? title : undefined}></audio>
				{/if}
				{#if has(transcript) || download}
					<div class={['audio__extras', so_o?.extras]}>
						{#if has(transcript)}
							<details class="audio__transcript">
								<summary class={['audio__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="audio__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</figure>
		</div>
	</section>
{/if}

<style>
	.audio {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.audio:where(.audio--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.audio:where(.audio--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		max-width: 760px;
		margin-inline: auto;
	}

	.audio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.audio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.audio--tone-inverse) .audio__eyebrow {
		color: var(--so-color-accent);
	}
	.audio__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.audio__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* The recording on a card of its own, so it reads as one thing on any background. */
	.audio__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.audio--tone-inverse) .audio__card {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-on-inverse) 8%, transparent);
		color: var(--so-color-on-inverse);
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.audio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	.audio__artist {
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.audio--tone-inverse) .audio__artist {
		color: inherit;
		opacity: 0.78;
	}
	/* The browser's own player, as wide as the card: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
	}
	.audio__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	.audio__transcript {
		flex: 1 1 18rem;
		min-width: 0;
	}
	/* The theme hides the browser's own marker: a plus turns to a cross when the transcript is open. */
	.audio__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}
	:where(.audio__summary) :global(.audio__toggle-icon) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.audio__transcript) :global(.audio__transcript-text) {
		padding-block-start: var(--so-space-xs);
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
