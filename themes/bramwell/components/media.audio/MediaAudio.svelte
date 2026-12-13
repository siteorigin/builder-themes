<script>
	/**
	 * The strong move: the ruled recording. The intro sits in a start rail and the recording hangs from one strong rule
	 * in the wide column as a compact ruled panel: its title and artist, the browser's own player, timed chapters, the transcript
	 * disclosure and the download link, each on a hairline. No card, no pictures.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). A library
	 * recording is a file of the site, under its base path; an https:// address plays from where it is; with nothing to
	 * play, no player shows. The transcript is a native disclosure, and only a library recording can be downloaded.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Listen',
		heading = 'From the practice',
		headingLevel = 'h2',
		lead = '',
		title = 'What to bring to an annual planning meeting',
		artist = 'Northline Advisory',
		audio = null,
		chapters = [],
		so_oi,
		transcript = [],
		transcriptLabel = 'Transcript',
		transcriptOpen = false,
		showDownload = false,
		downloadLabel = 'Download',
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

	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && src && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasMedia = $derived(has(title) || has(artist) || src || has(transcript));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// Chapter links work as media fragments without scripts. With a player
	// on the page, seek in place and keep the visitor at the chapter list.
	let player = $state();
	let elapsed = $state(0);
	let duration = $state();
	function seconds(time) {
		const value = String(time ?? '').trim();
		if (!/^(?:\d{1,2}:)?\d{1,2}:[0-5]\d$/.test(value)) return null;
		const parts = value.split(':').map(Number);
		if (parts.length === 3 && parts[1] > 59) return null;
		return parts.reduce((sum, part) => sum * 60 + part, 0);
	}
	const starts = $derived(chapters.map(item => {
		const at = seconds(item.start);
		return has(item.label) && at !== null && !(duration > 0 && at >= duration) ? at : null;
	}));
	const current = $derived.by(() => {
		let active = -1;
		starts.forEach((at, i) => {
			if (at !== null && at <= elapsed && (active < 0 || at > starts[active])) active = i;
		});
		return active;
	});
	function playFrom(event, at) {
		if (!player || player.error || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		if (so_editing) return;
		player.currentTime = at;
		player.play()?.catch(() => {
			// The browser's own controls are still available if it declines playback.
			if (player?.paused) player.focus();
		});
	}
</script>

{#if hasMedia || hasIntro || so_editing}
<section
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, variant_layout === 'rail' && hasIntro && hasMedia && 'audio--rail', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['audio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasMedia}
			<figure class={['audio__main', 'audio__recording', so_o?.card]}>
				{#if has(title) || has(artist)}
					<figcaption class="audio__caption">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
						{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
					</figcaption>
				{/if}
				{#if src}
					<audio
						bind:this={player}
						bind:duration
						ontimeupdate={(event) => (elapsed = event.currentTarget.currentTime)}
						onemptied={() => (elapsed = 0)}
						class={['audio__player', so_o?.player]}
						controls preload="metadata" {src}
						aria-label={has(title) ? title : has(heading) ? heading : has(artist) ? artist : undefined}
					></audio>
					{#if starts.some(at => at !== null)}
						<ol class={['audio__chapters', so_o?.chapters]}>
							{#each chapters as item, i (item.id)}
								{@const start = starts[i]}
								{#if start !== null}
									<li class={['audio__chapter', so_o?.chapter, so_oi?.[item.id]?.chapter]}>
										<a
											class="audio__jump"
											href={src.split('#')[0] + '#t=' + start}
											aria-current={current === i ? 'time' : undefined}
											onclick={(event) => playFrom(event, start)}
										>
											<span dir="ltr" class={['audio__time', so_o?.time]} data-so-text={so_text?.('chapters.start', item.id)}>{item.start}</span>
											<span class={['audio__topic', so_o?.topic]} data-so-text={so_text?.('chapters.label', item.id)}>{item.label}</span>
										</a>
									</li>
								{/if}
							{/each}
						</ol>
					{/if}
				{/if}
				{#if has(transcript)}
					<details class="audio__transcript" open={transcriptOpen || !src}>
						<summary class={['audio__summary', so_o?.transcriptLabel]}>
						<SoIcon name="plus" class="audio__toggle-icon" />
						<span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span>
					</summary>
						<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
					</details>
				{/if}
				{#if download}
					<div class="audio__extras">
						<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
					</div>
				{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.audio--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.audio {
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.audio__inner {
		--audio-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.audio__intro {
		container: audio-rail / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.audio__eyebrow {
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
	:where(.audio--tone-inverse) .audio__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.audio__heading {
		text-wrap: balance;
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.audio__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.audio--tone-inverse) .audio__lead {
		color: inherit;
	}

	/* The media hangs from one strong rule. */
	.audio__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	/* The recording is one ruled panel: rows on hairlines under the strong rule, no card. */
	.audio__recording {
		margin: 0;
		gap: 0;
	}
	.audio__caption {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-end: var(--so-space-md);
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
	}
	/* The browser's own player, as wide as the panel: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
		margin-block-end: var(--so-space-md);
	}
	.audio__chapters {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.audio__chapter {
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.audio__jump {
		display: grid;
		grid-template-columns: minmax(5rem, 18%) minmax(0, 1fr);
		gap: var(--so-space-md);
		align-items: baseline;
		min-height: 44px;
		padding-block: var(--so-space-md);
		color: inherit;
		text-decoration: none;
	}
	.audio__time {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		font-weight: var(--so-text-button-weight);
		text-align: match-parent;
		overflow-wrap: anywhere;
		color: var(--so-color-brand);
	}
	:where(.audio--tone-inverse) .audio__time {
		color: inherit;
	}
	.audio__topic {
		overflow-wrap: anywhere;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 36%, transparent);
		text-underline-offset: 0.2em;
	}
	:where(.audio__jump[aria-current]) .audio__topic {
		text-decoration-thickness: 0.14em;
		text-decoration-color: currentColor;
	}
	:where(.audio__jump:focus-visible) .audio__topic {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		:where(.audio__jump:hover) .audio__topic {
			text-decoration-color: currentColor;
		}
		.audio__summary:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.audio__transcript,
	.audio__extras {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.audio__summary {
		display: flex;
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
		max-width: 38em;
		padding-block: var(--so-space-xs) var(--so-space-md);
	}
	.audio__extras {
		display: flex;
		align-items: center;
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	@container audio-rail (width < 17rem) {
		.audio__heading {
			font-size: min(var(--so-text-h2-size), max(var(--so-text-h3-size), 13cqi));
		}
	}
	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		:where(.audio--rail) .audio__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--audio-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.audio--rail) .audio__heading {
			max-width: none;
		}
		:where(.audio--rail) .audio__main {
			grid-column: 2;
		}
	}
</style>
