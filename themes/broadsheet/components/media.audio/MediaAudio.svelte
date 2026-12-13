<script>
	/**
	 * Broadsheet's audio player, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail,
	 * and the recording sits in the wide column beside it, its top level with the kicker: the recording's title in the
	 * serif, the byline (who reads it, and its running time, when the author gives them) in small caps under it, then the
	 * browser's own player across the column, and under that the transcript to open and the download link, in the label
	 * face. Below desktop the heading group stands over the recording; with only one of them, it takes the whole width.
	 *
	 * The player loads only the recording's length until a visitor presses Play (preload="metadata"). Once the page's
	 * script runs, the theme's own controls stand in for the browser's (REVIEW.md D54): a 44 px Play square, the time
	 * played, a hairline to drag and the length, on one line; before that, the browser's player plays it. A library recording is a file of the site, under its base path; an https://
	 * address plays from where it is; with nothing to play, no player shows. The transcript is a native disclosure, and
	 * only a library recording can be downloaded.
	 */
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { visitorLanguage, visitorText } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'The opening of the lead essay, in its writer’s voice',
		headingLevel = 'h2',
		lead = 'Every essay in the winter issue is read aloud by the person who wrote it. Open the transcript below for the first minutes of Ruth Ainsley reading the lead essay.',
		title = 'What the river keeps',
		artist = 'Ruth Ainsley, opening transcript',
		audio = null,
		chapters = [],
		transcript = [
			{ type: 'p', spans: [{ text: 'The river at Brockweir is lowest in October, and that is when the bank party goes down to it. There are eleven of them this year, and a dog.' }] },
			{ type: 'p', spans: [{ text: 'They work from the footbridge downstream, a few yards a morning, laying willow along the bank where the spring floods took the soil away.' }] }
		],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showSpeed = false,
		speedLabel = 'Playback speed',
		showDownload = false,
		downloadLabel = 'Download',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead));
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	// A recording that fails to load is left out the same way, for that source alone: a new source gets a new try.
	let failed = $state('');
	const playable = $derived(Boolean(src) && failed !== src);
	// What the status line says: empty until a recording fails while the page is open, then why it is gone.
	let announced = $state('');
	let summary = $state();
	let pendingLine = $state();
	async function fail(player) {
		const held = player.parentElement?.contains(document.activeElement);
		failed = src;
		announced = pending;
		// The player goes with its focus, so focus moves on to the transcript, or else to the line that says why.
		if (held) {
			await tick();
			(summary ?? pendingLine)?.focus();
		}
	}
	function checkPlayer(player) {
		// An error that came before the page's script started is on the element already: handled the same way.
		if (player.error) fail(player);
	}
	$effect.pre(() => {
		// A new source gets a new try, and the line no longer speaks of the last one.
		if (failed && failed !== src) {
			failed = '';
			announced = '';
		}
	});
	// With nothing to play, a line in the player's place says so in the page's language, and points to the transcript when
	// there is one.
	const language = visitorLanguage();
	const PENDING = {
		en: ['The recording isn’t available yet.', 'Read the transcript below.'],
		ar: ['التسجيل غير متاح بعد.', 'اقرأ النص أدناه.'],
		he: ['ההקלטה עדיין אינה זמינה.', 'אפשר לקרוא את התמליל למטה.'],
		es: ['La grabación aún no está disponible.', 'Lee la transcripción a continuación.'],
		fr: ['L’enregistrement n’est pas encore disponible.', 'Lisez la transcription ci-dessous.'],
		de: ['Die Aufnahme ist noch nicht verfügbar.', 'Lesen Sie das Transkript unten.'],
		pt: ['A gravação ainda não está disponível.', 'Leia a transcrição abaixo.'],
		it: ['La registrazione non è ancora disponibile.', 'Leggi la trascrizione qui sotto.'],
		nl: ['De opname is nog niet beschikbaar.', 'Lees de transcriptie hieronder.'],
		ja: ['録音はまだ公開されていません。', '下の書き起こしをお読みください。'],
		zh: ['录音尚未提供。', '请阅读下方的文字稿。'],
		'zh-hant': ['錄音尚未提供。', '請閱讀下方的逐字稿。'],
		ko: ['녹음은 아직 제공되지 않습니다.', '아래 녹취록을 읽어 주세요.']
	};
	function pendingText(code) {
		code = String(code ?? 'en').toLowerCase();
		if (Object.hasOwn(PENDING, code)) return PENDING[code];
		if (/^zh-(hant|tw|hk|mo)/.test(code)) return PENDING['zh-hant'];
		const base = code.split('-')[0];
		return Object.hasOwn(PENDING, base) ? PENDING[base] : PENDING.en;
	}
	const pending = $derived.by(() => {
		if (playable) return '';
		const [none, read] = pendingText(language?.());
		return has(transcript) ? none + ' ' + read : none;
	});

	const uid = $props.id();
	const text = visitorText();
	let speed = $state(1);
	// Only a library recording has a file name to save it under; the link downloads it rather than opening it.
	const download = $derived(showDownload && playable && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
	const hasRecording = $derived(has(title) || has(artist) || !!src || programme.length > 0);
	const hasBody = $derived(hasRecording || has(transcript) || !!download);
	const playerName = $derived(has(title) ? title : has(heading) ? heading : has(artist) ? artist : text().audioLabel);
	// The theme's own controls take over from the browser's once the page's script runs (REVIEW.md D54); until then, or
	// without it, the browser's player plays the recording. The audio element stays the one that plays.
	let ready = $state(false);
	let paused = $state(true);
	let time = $state(0);
	let length = $state(0);
	onMount(() => {
		ready = true;
	});
	// A time as a clock reads it: 7:28, or 1:02:05 past the hour.
	function clock(seconds) {
		const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
		const h = Math.floor(s / 3600);
		const m = Math.floor((s % 3600) / 60);
		const r = String(s % 60).padStart(2, '0');
		return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
	}
	const known = $derived(Number.isFinite(length) && length > 0);
	const played = $derived(known ? Math.min(100, (time / length) * 100) : 0);

	// A mistyped or out-of-range cue is still a line in the programme. Only real times become controls.
	function seconds(value) {
		const stamp = value?.trim();
		if (!/^(?:\d{1,3}:)?[0-5]?\d:[0-5]\d$/.test(stamp)) return null;
		return stamp.split(':').reduce((total, unit) => total * 60 + Number(unit), 0);
	}
	const programme = $derived((chapters ?? []).filter((cue) => has(cue.label)).map((cue) => ({
		...cue, at: seconds(cue.start)
	})));
	const current = $derived.by(() => {
		let active;
		for (const cue of programme) {
			if (cue.at !== null && cue.at <= time && cue.at < length && (!active || cue.at > active.at)) active = cue;
		}
		return active;
	});
	function playFrom(at) {
		time = at;
		paused = false;
	}
</script>

<section
	hidden={!hasHead && !hasBody}
	class={['audio', 'so-section', `audio--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['audio__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['audio__head', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['audio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['audio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['audio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasBody}
			<div class={['audio__body', so_o?.body]}>
				{#if hasRecording}
					<figure class={['audio__recording', so_o?.player]}>
						{#if has(title) || has(artist)}
							<figcaption class="audio__caption">
								{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio__title', so_o?.title]}>{title}</p>{/if}
								{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio__artist', so_o?.artist]}>{artist}</p>{/if}
							</figcaption>
						{/if}
						{#if playable}
							<audio id={uid} class="audio__player" controls={!ready} preload="metadata" {src} aria-label={playerName} onerror={(event) => fail(event.currentTarget)} {@attach checkPlayer} bind:playbackRate={speed} bind:paused bind:currentTime={time} bind:duration={length}></audio>
							{#if ready}
								<div class="audio__controls">
									<button type="button" class="audio__play" aria-label={playerName} aria-pressed={!paused} aria-controls={uid} onclick={() => (paused = !paused)}>
										<svg viewBox="0 0 24 24" aria-hidden="true">
											{#if paused}<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />{:else}<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor" />{/if}
										</svg>
									</button>
									<span class="audio__time" aria-hidden="true">{clock(time)}</span>
									<input class="audio__seek" type="range" min="0" max={known ? length : 0} step="any" bind:value={time} disabled={!known} aria-controls={uid} aria-label={playerName} aria-valuetext={`${clock(time)} / ${clock(length)}`} style:--audio-played={`${played}%`} />
									<span class="audio__time" aria-hidden="true">{clock(length)}</span>
								</div>
								{#if showSpeed}
									<label class="audio__rate">
										<span data-so-text={so_text?.('speedLabel')}>{has(speedLabel) ? speedLabel : 'Playback speed'}</span>
										<select class="audio__speed" bind:value={speed} aria-controls={uid} dir="ltr">
											{#each [0.75, 1, 1.25, 1.5, 2] as rate (rate)}
												<option value={rate}>{rate}×</option>
											{/each}
										</select>
									</label>
								{/if}
							{/if}
						{:else}
							<p class="audio__pending" tabindex="-1" bind:this={pendingLine}>{pending}</p>
						{/if}
						{#if programme.length}
							<ol class={['audio__programme', so_o?.programme]} role="list">
								{#each chapters as cue (cue.id)}
									{@const at = seconds(cue.start)}
									{#if has(cue.label)}
										<li class={['audio__line', so_o?.chapter, so_oi?.[cue.id]?.chapter]}>
											{#snippet entry()}
												{#if has(cue.start)}<bdi dir="ltr" data-so-text={so_text?.('chapters.start', cue.id)} class="audio__clock">{cue.start}</bdi>{/if}
												<span data-so-text={so_text?.('chapters.label', cue.id)}>{cue.label}</span>
											{/snippet}
											{#if ready && playable && known && at !== null && at < length}
												<button type="button" class="audio__chapter" aria-controls={uid} aria-current={cue.id === current?.id ? 'time' : undefined} onclick={() => playFrom(at)}>{@render entry()}</button>
											{:else}
												<div class="audio__chapter">{@render entry()}</div>
											{/if}
										</li>
									{/if}
								{/each}
							</ol>
						{/if}
					</figure>
					<p class="so-visually-hidden" role="status">{announced}</p>
				{/if}
				{#if has(transcript) || download}
					<div class={['audio__extras', so_o?.extras]}>
						{#if has(transcript)}
							<details open={openTranscript} class="audio__transcript">
								<summary bind:this={summary} class={['audio__summary', so_o?.transcriptLabel]}><SoIcon name="plus" class="audio__toggle-icon" /><span data-so-text={so_text?.('transcriptLabel')}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</span></summary>
								<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio__transcript-text', so_o?.transcript]} />
							</details>
						{/if}
						{#if download}
							<SoLink link={download} class={['audio__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{has(downloadLabel) ? downloadLabel : 'Download'}</span></SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.audio {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.audio:where(.audio--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.audio:where(.audio--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the recording,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its recording's own (REVIEW.md D1). */
	.audio__inner {
		--audio-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.audio__head,
	.audio__body {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.audio__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.audio__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The recording: its title in the serif and its byline in small caps, then the player across the column. */
	.audio__recording {
		container: listening / inline-size;
		min-width: 0;
		margin: 0;
	}
	.audio__title {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The byline is a label in tracked capitals in its title's ink, the ground's primary ink, which it inherits, so the
	   name reads with the title rather than as small print (REVIEW.md D7). */
	.audio__artist {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* The browser's own player, as wide as the column: its controls fit a phone's width. */
	.audio__player {
		display: block;
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
	}
	.audio__player:where(:first-child) {
		margin-block-start: 0;
	}
	/* On the ink ground the browser draws its own controls dark, so they sit in the section rather than on a pale bar. */
	:where(.audio--tone-inverse) .audio__player {
		color-scheme: dark;
	}

	/*
	 * The theme's own controls, on one line through the middle of the Play square (REVIEW.md D54): the square, the time
	 * played, a hairline to drag along and the recording's length. The square is the video's mark (D53) at the size a
	 * Play takes beside a progress line, 44 px, a finger's reach; the hairline's own target is as tall.
	 */
	.audio__controls {
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--so-space-sm);
		margin-block-start: var(--so-space-md);
		--audio-mark: var(--so-color-text);
		--audio-mark-on: var(--so-color-background);
		--audio-mark-hover: var(--so-color-brand);
		--audio-mark-hover-on: var(--so-color-on-brand);
	}
	.audio__controls:where(:first-child) {
		margin-block-start: 0;
	}
	.audio__controls:where(.audio--tone-inverse *) {
		/* The red focus ring falls under 3:1 on the dark ground, so Play and Seek ring in the ground's own ink there. */
		--audio-focus: var(--so-color-on-inverse);
		--audio-mark: var(--so-color-on-inverse);
		--audio-mark-on: var(--so-color-inverse);
		--audio-mark-hover: var(--so-color-accent);
		--audio-mark-hover-on: var(--so-color-inverse);
	}
	.audio__play {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 44px;
		height: 44px;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background-color: var(--audio-mark);
		color: var(--audio-mark-on);
		cursor: pointer;
	}
	.audio__play :global(svg) {
		width: 18px;
		height: 18px;
	}
	@media (hover: hover) {
		.audio__play:where(:hover) {
			background-color: var(--audio-mark-hover);
			color: var(--audio-mark-hover-on);
		}
	}
	.audio__play:where(:focus-visible) {
		outline: 2px solid var(--audio-focus, var(--so-color-focus));
		outline-offset: 2px;
	}
	.audio__time {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--audio-quiet, var(--so-color-muted));
	}
	.audio__time:where(.audio--tone-inverse *) {
		--audio-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The hairline: what has played in the ink, the rest a fifth of it, and a small square to hold and drag. */
	.audio__seek {
		appearance: none;
		width: 100%;
		min-width: 0;
		height: 44px;
		margin: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.audio__seek:where(:disabled) {
		cursor: default;
	}
	.audio__seek::-webkit-slider-runnable-track {
		height: 2px;
		background: linear-gradient(var(--audio-direction, to right), currentColor var(--audio-played, 0%), color-mix(in srgb, currentColor 20%, transparent) var(--audio-played, 0%));
	}
	.audio__seek::-moz-range-track {
		height: 2px;
		background: linear-gradient(var(--audio-direction, to right), currentColor var(--audio-played, 0%), color-mix(in srgb, currentColor 20%, transparent) var(--audio-played, 0%));
	}
	.audio__seek::-webkit-slider-thumb {
		appearance: none;
		width: 10px;
		height: 10px;
		margin-block-start: calc((2px - 10px) / 2);
		border: 0;
		border-radius: 0;
		background: currentColor;
	}
	.audio__seek::-moz-range-thumb {
		width: 10px;
		height: 10px;
		border: 0;
		border-radius: 0;
		background: currentColor;
	}
	.audio__seek:where(:focus-visible) {
		outline: 2px solid var(--audio-focus, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (forced-colors: active) {
		.audio__play {
			border: 1px solid CanvasText;
		}
	}

	/* Under the player, in the label face: the transcript to open, and the download link at the row's end. */
	.audio__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		column-gap: var(--so-space-xl);
		margin-block-start: var(--so-space-sm);
	}
	.audio__extras:where(:first-child) {
		margin-block-start: 0;
	}
	.audio__transcript {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.audio__summary {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		min-inline-size: 44px;
		/* An action, not a byline: the caption face in sentence case, at the button's weight. */
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	:where(.audio__summary) :global(.audio__toggle-icon) {
		flex: none;
		width: 1.25em;
		height: 1.25em;
	}
	@media (hover: hover) {
		.audio__summary:where(:hover) {
			color: var(--so-color-brand);
		}
		:where(.audio--tone-inverse) .audio__summary:where(:hover) {
			color: var(--so-color-accent);
		}
	}
	/* The transcript reads as running text, on the reading measure. */
	:where(.audio__transcript) :global(.audio__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.audio__extras) :global(.audio__download) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* Keep the transcript on a reading measure inside its share, even with no player. */
	@media (min-width: 1024px) {
		.audio__inner:where(:has(> .audio__head):has(> .audio__body)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--audio-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.audio__extras {
			max-width: var(--so-container-reading);
		}
	}

	.audio__programme {
		padding: 0;
		margin: var(--so-space-md) 0 0;
		list-style: none;
	}
	.audio__line {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		border-block-start: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	}
	.audio__chapter {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-sm);
		inline-size: 100%;
		min-block-size: 44px;
		border: 0;
		padding: var(--so-space-xs) 0;
		background: none;
		color: inherit;
		text-align: start;
		overflow-wrap: anywhere;
		font: inherit;
		letter-spacing: inherit;
	}
	:where(.audio__chapter) > span {
		flex: 1 1 min(12ch, 100%);
	}
	.audio__chapter:where(button) {
		cursor: pointer;
	}
	.audio__chapter:where([aria-current]) {
		text-decoration: underline;
		text-underline-offset: 0.18em;
		box-shadow: inset 0 2px 0;
	}
	@media (hover: hover) {
		.audio__chapter:where(button:hover) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	.audio__clock {
		min-inline-size: min(6ch, 100%);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.audio__pending {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
	}
	.audio__summary {
		max-inline-size: 100%;
		list-style: none;
		cursor: pointer;
	}
	.audio__summary::-webkit-details-marker {
		display: none;
	}
	:where(.audio__transcript[open]) :global(.audio__toggle-icon) {
		transform: rotate(45deg);
	}
	.audio__lead:where(:first-child),
	.audio__artist:where(:first-child) {
		margin-block-start: 0;
	}
	.audio__eyebrow:where(:only-child) {
		margin-block-end: 0;
	}

	.audio__time {
		direction: ltr;
		unicode-bidi: isolate;
		overflow-wrap: anywhere;
	}
	.audio__seek:where(:dir(rtl)) {
		--audio-direction: to left;
	}
	/* Keep both clocks and the full drag target when space runs short. */
	@container listening (width < 22rem) {
		.audio__controls {
			grid-template-columns: 44px repeat(2, minmax(0, 1fr));
			column-gap: min(var(--so-space-sm), 4cqi);
		}
		.audio__play {
			grid-row: 1 / 3;
		}
		.audio__seek {
			grid-column: 2 / -1;
			grid-row: 1;
		}
		.audio__time:where(:last-child) {
			justify-self: end;
		}
	}
	.audio__rate {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.audio__speed {
		min-block-size: 44px;
		max-inline-size: 100%;
		border: 1px solid currentColor;
		border-radius: 0;
		padding-inline: var(--so-space-xs);
		font: inherit;
		font-variant-numeric: tabular-nums;
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.audio__speed :global(option) {
		background-color: Canvas;
		color: CanvasText;
	}
	@media print {
		.audio__controls,
		.audio__rate {
			display: none;
		}
	}
</style>
