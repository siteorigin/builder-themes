<script>
	/**
	 * Broadsheet's audio is a listening sidebar, not a box: the player across the column under a hairline (the
	 * theme's 44 px Play square, the time played, a hairline to drag and the length, on one line, REVIEW.md D54), then the recording's title in the headline face with the line under it
	 * (who reads it, its running time) set together as its caption, then the transcript behind a small-caps disclosure
	 * and an optional download link. On the page's own ground there is no edge or padding; the card and dark tones paint
	 * a ground and hold it inside.
	 *
	 * The player fetches only the recording's length until a visitor presses Play (preload="metadata"). Until the page's
	 * script runs, or without it, the browser's own player plays it. A recording from
	 * the library is a file of the site, found under its base path, and only it can be downloaded under its own file
	 * name; an https:// address plays from where it is. With nothing to play, no player shows.
	 */
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { visitorLanguage, visitorText } from '../runtime/visitor-text.js';

	let {
		title = 'The Last Ferry, read aloud',
		artist = 'The lead essay of Issue 13, read by its author. 41 minutes.',
		audio = null,
		transcript = [],
		transcriptLabel = 'Transcript',
		openTranscript = false,
		showSpeed = false,
		speedLabel = 'Playback speed',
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
	const name = $derived(has(title) ? title : has(artist) ? artist : text().audioLabel);
	// The theme's own controls take over from the browser's once the page's script runs (REVIEW.md D54); the audio
	// element stays the one that plays.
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
	const download = $derived(showDownload && playable && /^\/(?!\/)/.test(raw) && has(audio?.download) ? { href: raw, download: audio.download } : null);
</script>

<div hidden={!src && !has(title) && !has(artist) && !has(transcript)} class={['audio-block', `audio-block--tone-${variant_tone}`, !playable && pending && 'audio-block--pending', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['audio-block__listen', so_o?.player]}>
		{#if playable}
			<audio id={uid} class="audio-block__player" controls={!ready} preload="metadata" {src} aria-label={name} onerror={(event) => fail(event.currentTarget)} {@attach checkPlayer} bind:playbackRate={speed} bind:paused bind:currentTime={time} bind:duration={length}></audio>
			{#if ready}
				<div class="audio-block__controls">
					<button type="button" class="audio-block__play" aria-label={name} aria-pressed={!paused} aria-controls={uid} onclick={() => (paused = !paused)}>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							{#if paused}<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />{:else}<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor" />{/if}
						</svg>
					</button>
					<span class="audio-block__time" aria-hidden="true">{clock(time)}</span>
					<input class="audio-block__seek" type="range" min="0" max={known ? length : 0} step="any" bind:value={time} disabled={!known} aria-controls={uid} aria-label={name} aria-valuetext={`${clock(time)} / ${clock(length)}`} style:--audio-played={`${played}%`} />
					<span class="audio-block__time" aria-hidden="true">{clock(length)}</span>
				</div>
				{#if showSpeed}
					<label class="audio-block__rate">
						<span data-so-text={so_text?.('speedLabel')}>{has(speedLabel) ? speedLabel : 'Playback speed'}</span>
						<select class="audio-block__speed" bind:value={speed} aria-controls={uid} dir="ltr">
							{#each [0.75, 1, 1.25, 1.5, 2] as rate (rate)}
								<option value={rate}>{rate}×</option>
							{/each}
						</select>
					</label>
				{/if}
			{/if}
		{/if}
	</div>
	{#if has(title) || has(artist)}
		<div class="audio-block__caption">
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['audio-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(artist)}<p data-so-text={so_text?.('artist')} class={['audio-block__artist', so_o?.artist]}>{artist}</p>{/if}
		</div>
	{/if}
	<!-- With nothing to play, the recording is named first and the line that says so follows it. -->
	{#if !playable && pending}
		<p class="audio-block__pending" tabindex="-1" bind:this={pendingLine}>{pending}</p>
	{/if}
	{#if has(transcript)}
		<details open={openTranscript} class="audio-block__transcript">
			<summary data-so-text={so_text?.('transcriptLabel')} class={['audio-block__summary', so_o?.transcriptLabel]} bind:this={summary}>{has(transcriptLabel) ? transcriptLabel : 'Transcript'}</summary>
			<SoRichText data-so-text={so_text?.('transcript')} value={transcript} class={['audio-block__transcript-text', so_o?.transcript]} />
		</details>
	{/if}
	<p class="so-visually-hidden" role="status">{announced}</p>
	{#if download}
		<SoLink data-so-text={so_text?.('downloadLabel')} link={download} class={['audio-block__download', so_o?.download]}>{has(downloadLabel) ? downloadLabel : 'Download'}</SoLink>
	{/if}
</div>

<style>
	/* The parts down the column, each as wide as its own cap allows; a taller minimum height centres them. */
	.audio-block:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: start;
		width: 100%;
		margin: 0;
		/* Plain paints nothing: the sidebar takes the column's own ground and ink, and its byline a quieter share of
		   that ink (about 7:1 on the page’s paper and on a soft ground); on a dark or brand section, its ink at full strength. */
		--audio-quiet: var(--so-surface-ink, color-mix(in srgb, currentColor 76%, transparent));
	}
	.audio-block:where(.audio-block--tone-default) {
		--so-surface-ink: inherit;
	}
	.audio-block:where(.audio-block--tone-card) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--audio-quiet: var(--so-color-muted);
	}
	/* The browser draws its own player and disclosure parts for a dark page. */
	.audio-block:where(.audio-block--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
		--audio-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* At the top, under a hairline in a quieter share of the ink, as a paper's sidebar opens: the player. With
	   nothing to play, the recording's title opens it and the line that says so follows. */
	.audio-block__listen {
		container: listening / inline-size;
		width: 100%;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	/* With a line in the player's place, the group (and its rule) keeps to a reading measure; a player takes the column. */
	.audio-block__listen:where(.audio-block--pending *) {
		max-inline-size: var(--so-container-reading);
	}
	/* Under the player, the recording's title and its credit and running time, set together as its caption. */
	.audio-block__caption {
		max-inline-size: 100%;
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xs);
		margin-block-start: var(--so-space-sm);
	}
	.audio-block__title {
		max-width: 30em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The credit is the player's caption: it takes the player's width, as a caption takes its figure's (REVIEW.md D4). */
	.audio-block__artist {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--audio-quiet);
		text-wrap: pretty;
	}
	/* No recording: a plain line in small print under the caption, in the quiet ink. */
	.audio-block__pending {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		color: var(--audio-quiet);
		text-wrap: pretty;
	}

	/* The player across the column, square to match the page. */
	.audio-block__player {
		display: block;
		width: 100%;
		min-height: 44px;
		border-radius: 0;
	}

	/*
	 * The theme's own controls, as on the audio section (REVIEW.md D54): the 44 px Play square, the time played, a
	 * hairline to drag along and the length, on one line through the square's middle.
	 */
	.audio-block__controls {
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--so-space-sm);
		width: 100%;
		--audio-mark: var(--so-color-text);
		--audio-mark-on: var(--so-color-background);
		--audio-mark-hover: var(--so-color-brand);
		--audio-mark-hover-on: var(--so-color-on-brand);
	}
	.audio-block__controls:where(.audio-block--tone-inverse *) {
		/* The red focus ring falls under 3:1 on the dark ground, so Play and Seek ring in the ground's own ink there. */
		--audio-focus: var(--so-color-on-inverse);
		--audio-mark: var(--so-color-on-inverse);
		--audio-mark-on: var(--so-color-inverse);
		--audio-mark-hover: var(--so-color-accent);
		--audio-mark-hover-on: var(--so-color-inverse);
	}
	.audio-block__play {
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
	.audio-block__play :global(svg) {
		width: 18px;
		height: 18px;
	}
	@media (hover: hover) {
		.audio-block__play:where(:hover) {
			background-color: var(--audio-mark-hover);
			color: var(--audio-mark-hover-on);
		}
	}
	.audio-block__play:where(:focus-visible) {
		outline: 2px solid var(--audio-focus, var(--so-color-focus));
		outline-offset: 2px;
	}
	.audio-block__time {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--audio-quiet);
	}
	/* The hairline: what has played in the ink, the rest a fifth of it, and a small square to hold and drag. */
	.audio-block__seek {
		appearance: none;
		width: 100%;
		min-width: 0;
		height: 44px;
		margin: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.audio-block__seek:where(:disabled) {
		cursor: default;
	}
	.audio-block__seek::-webkit-slider-runnable-track {
		height: 2px;
		background: linear-gradient(var(--audio-direction, to right), currentColor var(--audio-played, 0%), color-mix(in srgb, currentColor 20%, transparent) var(--audio-played, 0%));
	}
	.audio-block__seek::-moz-range-track {
		height: 2px;
		background: linear-gradient(var(--audio-direction, to right), currentColor var(--audio-played, 0%), color-mix(in srgb, currentColor 20%, transparent) var(--audio-played, 0%));
	}
	.audio-block__seek::-webkit-slider-thumb {
		appearance: none;
		width: 10px;
		height: 10px;
		margin-block-start: calc((2px - 10px) / 2);
		border: 0;
		border-radius: 0;
		background: currentColor;
	}
	.audio-block__seek::-moz-range-thumb {
		width: 10px;
		height: 10px;
		border: 0;
		border-radius: 0;
		background: currentColor;
	}
	.audio-block__seek:where(:focus-visible) {
		outline: 2px solid var(--audio-focus, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (forced-colors: active) {
		.audio-block__play {
			border: 1px solid CanvasText;
		}
	}

	/* The transcript: a small-caps line that opens it, with a plus that turns to a minus. */
	.audio-block__transcript {
		width: 100%;
	}
	.audio-block__transcript:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	/* As wide as its words, so the target and its focus ring end where the label does; the ring sits inside the line's
	   44px, clear of the column edge. */
	.audio-block__summary {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		width: fit-content;
		max-inline-size: 100%;
		min-block-size: 44px;
		padding-inline-end: var(--so-space-2xs);
		list-style: none;
		cursor: pointer;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.audio-block__summary:where(:focus-visible) {
		outline-offset: -2px;
	}
	.audio-block__summary::-webkit-details-marker {
		display: none;
	}
	.audio-block__summary::before {
		content: '+';
		inline-size: 1ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1;
		font-weight: var(--so-text-body-weight);
	}
	.audio-block__summary:where(details[open] > *)::before {
		content: '\2212';
	}
	@media (hover: hover) {
		.audio-block__summary:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	:where(.audio-block__transcript) :global(.audio-block__transcript-text) {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* The download link stands alone: at least 24px tall, and 44px on a touch screen. */
	:where(.audio-block) > :global(.audio-block__download) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	.audio-block__time {
		direction: ltr;
		unicode-bidi: isolate;
		overflow-wrap: anywhere;
	}
	.audio-block__seek:where(:dir(rtl)) {
		--audio-direction: to left;
	}
	/* Keep both clocks and the full drag target when space runs short. */
	@container listening (width < 22rem) {
		.audio-block__controls {
			grid-template-columns: 44px repeat(2, minmax(0, 1fr));
			column-gap: min(var(--so-space-sm), 4cqi);
		}
		.audio-block__play {
			grid-row: 1 / 3;
		}
		.audio-block__seek {
			grid-column: 2 / -1;
			grid-row: 1;
		}
		.audio-block__time:where(:last-child) {
			justify-self: end;
		}
	}
	.audio-block__rate {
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
	.audio-block__speed {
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
	.audio-block__speed :global(option) {
		background-color: Canvas;
		color: CanvasText;
	}
	@media print {
		.audio-block__controls,
		.audio-block__rate {
			display: none;
		}
	}
</style>
