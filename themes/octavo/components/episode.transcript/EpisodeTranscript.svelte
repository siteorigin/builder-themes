<script>
	/**
	 * The recording sits beside its transcript. Each change of speaker has its own line.
	 * Times start as text, including in print and without scripts. Only an actual recording
	 * of known length turns the times it can reach into buttons.
	 */
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow,
		heading,
		headingLevel = 'h2',
		lead,
		audio,
		turns,
		showChapters = false,
		chapterLabel = 'In this conversation',
		showSpeakers = true,
		showTimes = true,
		highlight = true,
		showRules = true,
		pinPlayer = true,
		playLabel = 'Play from',
		playerLabel = 'Episode recording',
		unavailableLabel = 'This recording could not be loaded.',
		variant_layout = 'rail',
		variant_names = 'margin',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const raw = $derived(typeof audio?.src === 'string' ? audio.src : '');
	const src = $derived(/^\/(?!\/)/.test(raw) ? resolve(raw) : /^https:\/\//i.test(raw) ? raw : '');
	const lines = $derived(Array.isArray(turns) ? turns.filter((turn) => has(turn?.words)) : []);
	const chapters = $derived(showChapters ? lines.filter((turn) => has(turn.chapter)) : []);
	const navigation = $derived(chapters.length > 1);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead) || !!src || navigation);
	const chapterLevel = $derived(`h${Math.min(6, Number(headingLevel.slice(1)) + (has(heading) ? 1 : 0))}`);

	function chapterId(turn) {
		return uid + '-part-' + (chapters.indexOf(turn) + 1);
	}

	/** Minutes may run past an hour. With hours present the minute field stops at 59. */
	function seconds(time) {
		const value = String(time ?? '').trim();
		if (!/^(?:\d+:[0-5]\d|\d+:[0-5]\d:[0-5]\d)$/.test(value)) return null;
		return value.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
	}

	let player = $state();
	let duration = $state();
	let playhead = $state(null);
	let failed = $state(false);
	const enabled = $derived(!so_editing && !failed && !!src && player && Number.isFinite(duration) && duration > 0);
	const timed = $derived(showTimes ? lines.map((turn) => ({ id: turn.id, at: seconds(turn.timecode) })) : []);

	// Keep the latest time at or before the playhead. A missing time never steals the mark.
	const current = $derived.by(() => {
		if (!highlight || !enabled || playhead === null) return null;
		let last = null;
		for (const cue of timed) {
			if (cue.at !== null && cue.at <= playhead && cue.at < duration && (!last || cue.at > last.at)) last = cue;
		}
		return last?.id;
	});

	// The first request may finish before hydration. Changing the asset starts a new timeline.
	$effect(() => {
		const recording = player;
		failed = !!recording?.error;
		playhead = null;
	});

	function track(event) {
		const recording = event.currentTarget;
		playhead = recording.ended ? null : recording.currentTime;
	}

	async function playFrom(at) {
		if (!enabled || at === null || at >= duration) return;
		const recording = player;
		try {
			recording.currentTime = at;
			await recording.play();
		} catch {
			// A pause or another selection can interrupt play. Keep the native controls available.
			if (player === recording && recording.error) failed = true;
		}
	}
</script>

{#if intro || lines.length || so_editing}
	<section
		class={[
			'transcript', 'so-section', `transcript--layout-${variant_layout}`, `transcript--names-${variant_names}`, `transcript--tone-${variant_tone}`,
			showRules && 'transcript--ruled', intro && lines.length && 'transcript--paired',
			pinPlayer && (src || navigation) && 'transcript--pinned', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['transcript__inner', so_o?.container]}>
			{#if intro}
				<header class={['transcript__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['transcript__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} id={uid + '-title'} data-so-text={so_text?.('heading')} class={['transcript__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['transcript__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if src}
						{#key src}
							<audio
								class={['transcript__player', so_o?.player]}
								controls preload="metadata" {src}
								bind:this={player} bind:duration
								aria-labelledby={has(heading) ? uid + '-title' : undefined}
								aria-label={!has(heading) ? has(playerLabel) ? playerLabel : 'Episode recording' : undefined}
								ontimeupdate={track} onseeked={track} onplaying={track} onended={track}
								onerror={() => (failed = true)} onloadedmetadata={() => (failed = false)}
							></audio>
						{/key}
						{#if failed && has(unavailableLabel)}
							<p role="status" data-so-text={so_text?.('unavailableLabel')} class={['transcript__warning', so_o?.warning]}>{unavailableLabel}</p>
						{/if}
					{/if}
					{#if navigation}
						<nav class="transcript__chapters" aria-labelledby={has(chapterLabel) ? uid + '-chapters' : undefined} aria-label={!has(chapterLabel) ? 'Chapters' : undefined}>
							{#if has(chapterLabel)}
								<p id={uid + '-chapters'} data-so-text={so_text?.('chapterLabel')} class={['transcript__chapters-label', so_o?.chapterLabel]}>{chapterLabel}</p>
							{/if}
							{#each chapters as chapter, index (chapter.id)}
								<SoLink link={{ href: '#' + chapterId(chapter) }} appearance="plain" class={['transcript__chapter-link', so_o?.chapterLink]}>
									<span class="transcript__ordinal" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
									<span class="transcript__chapter-name">{chapter.chapter}</span>
								</SoLink>
							{/each}
						</nav>
					{/if}
				</header>
			{/if}
			{#if lines.length}
				<ol class={['transcript__list', so_o?.list]} role="list">
					{#each turns as turn (turn.id)}
						{#if has(turn?.words)}
							{@const speaker = showSpeakers && has(turn.speaker)}
							{@const timestamp = showTimes && has(turn.timecode)}
							{@const at = seconds(turn.timecode)}
							<li class={['transcript__turn', so_o?.turn, so_oi?.[turn.id]?.turn]} aria-current={turn.id === current ? 'time' : undefined}>
								{#if has(turn.chapter)}
									<svelte:element this={chapterLevel} id={navigation ? chapterId(turn) : undefined} tabindex={navigation ? -1 : undefined} data-so-text={so_text?.('turns.chapter', turn.id)} class={['transcript__chapter', so_o?.chapter, so_oi?.[turn.id]?.chapter]}>{turn.chapter}</svelte:element>
								{/if}
								<div class="transcript__line">
									{#if speaker || timestamp}
										<div class="transcript__label">
											{#if speaker}
												<span data-so-text={so_text?.('turns.speaker', turn.id)} class={['transcript__speaker', so_o?.speaker, so_oi?.[turn.id]?.speaker]}>{turn.speaker}</span>
											{/if}
											{#if timestamp}
												<span class={['transcript__time', so_o?.timecode, so_oi?.[turn.id]?.timecode]}>
													{#if enabled && at !== null && at < duration}
														<button type="button" class="transcript__seek" onclick={() => playFrom(at)}>
															<span class="so-visually-hidden">{has(playLabel) ? playLabel : 'Play from'} </span>
															<bdi dir="ltr">{turn.timecode}</bdi>
														</button>
													{:else}
														<bdi dir="ltr" data-so-text={so_text?.('turns.timecode', turn.id)}>{turn.timecode}</bdi>
													{/if}
												</span>
											{/if}
										</div>
									{/if}
									<div class={['transcript__words', so_o?.words, so_oi?.[turn.id]?.words]}>
										<SoRichText data-so-text={so_text?.('turns.words', turn.id)} value={turn.words} />
									</div>
								</div>
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.transcript {
		container: transcript / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--transcript-ink: var(--so-color-brand);
		--transcript-quiet: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.transcript:where(.transcript--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.transcript:where(.transcript--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--transcript-ink: var(--so-color-accent);
		--transcript-quiet: var(--so-color-on-inverse);
	}

	.transcript__inner {
		--transcript-share: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.transcript--layout-reading) .transcript__inner,
	:where(.transcript:not(.transcript--paired)) .transcript__inner {
		max-inline-size: var(--so-container-reading);
	}
	.transcript__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-sm);
	}
	.transcript__chapters-label,
	.transcript__eyebrow,
	.transcript__speaker {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--transcript-ink);
	}
	.transcript__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
	}
	.transcript__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-inline-size: 32em;
	}
	.transcript__chapters {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin-block-start: var(--so-space-md);
	}
	.transcript__chapters-label {
		margin-block-end: var(--so-space-xs);
	}
	:where(.transcript__chapters) :global(.transcript__chapter-link) {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		min-block-size: 44px;
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.transcript__ordinal {
		flex: none;
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--transcript-ink);
		font-variant-numeric: tabular-nums;
	}
	.transcript__player {
		display: block;
		inline-size: 100%;
		min-inline-size: 0;
		margin-block-start: var(--so-space-sm);
	}
	.transcript__warning,
	.transcript__time {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.transcript__time {
		color: var(--transcript-quiet);
		font-variant-numeric: tabular-nums;
	}

	/* A single rule marks the current turn, leaving the reader where they are. */
	.transcript__list {
		--transcript-name: 25;
		display: grid;
		container: dialogue / inline-size;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid currentColor;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.transcript__turn {
		position: relative;
		padding-block: var(--so-space-sm);
	}
	:where(.transcript--ruled) .transcript__turn:where(:not(:first-child)) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	.transcript__turn:where([aria-current='time'])::before {
		content: '';
		position: absolute;
		inset-block: var(--so-space-xs);
		inset-inline-start: calc(-1 * var(--so-space-sm));
		border-inline-start: 4px solid var(--transcript-ink);
	}
	.transcript__chapter {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
		text-wrap: balance;
		margin-block-end: var(--so-space-md);
	}
	:where(.transcript__turn:not(:first-child)) .transcript__chapter {
		margin-block-start: var(--so-space-lg);
	}
	.transcript__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xs);
	}
	.transcript__label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--so-space-md);
	}
	.transcript__seek {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		max-inline-size: 100%;
		background: none;
		border: 0;
		padding: 0;
		color: inherit;
		font: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	@media (hover: hover) {
		.transcript__seek:where(:hover) {
			color: var(--transcript-ink);
			text-decoration-thickness: 2px;
		}
	}
	.transcript__words {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-inline-size: var(--so-container-reading);
	}

	/* Let the speakers move into the margin only when the transcript itself has room. */
	@container dialogue (min-width: 32rem) {
		:where(.transcript--names-margin .transcript__list:has(.transcript__label)) .transcript__line {
			grid-template-columns: calc(var(--transcript-name) * 1%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		:where(.transcript--names-margin .transcript__list:has(.transcript__label)) .transcript__words {
			grid-column: 2;
		}
		:where(.transcript--names-margin) .transcript__label {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			padding-block-start: var(--so-space-xs);
		}
		:where(.transcript--names-margin) .transcript__seek {
			justify-content: start;
		}
	}
	@container transcript (min-width: 56rem) {
		:where(.transcript--layout-rail.transcript--paired) .transcript__inner {
			--transcript-cols: max(2, var(--so-grid-columns));
			--transcript-span: round(clamp(1, var(--transcript-cols) * var(--transcript-share) / 12, var(--transcript-cols) - 1), 1);
			grid-template-columns: repeat(var(--transcript-cols), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.transcript--layout-rail.transcript--paired) .transcript__intro {
			grid-column: 1 / span var(--transcript-span);
		}
		:where(.transcript--layout-rail.transcript--paired) .transcript__list {
			grid-column: calc(var(--transcript-span) + 1) / -1;
		}
		/* A long chapter list needs to scroll with the conversation. */
		@media screen and (min-height: 40rem) {
			:where(.transcript--layout-rail.transcript--pinned) .transcript__intro:where(:not(:has(:global(a:nth-of-type(6))))) {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
	@media print {
		.transcript__chapters,
		.transcript__player,
		.transcript__turn::before {
			display: none;
		}
		.transcript__intro {
			position: static;
		}
		.transcript__seek {
			min-block-size: 0;
			text-decoration: none;
		}
		.transcript__label,
		.transcript__chapter {
			break-after: avoid;
		}
	}
</style>
