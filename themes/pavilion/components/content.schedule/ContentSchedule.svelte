<script>
	/**
	 * Schedule: the agenda. Each day is one ruled panel under its heading; each row is a time rail (tabular numerals,
	 * with the length under the time and the place under that), then the session: a label
	 * (a track or a kind of session), the title (the link to its page when it has one), who leads it and its details.
	 * On a phone a row reads in that order as one column: there is never a multi-track matrix. A day's heading is
	 * free text, so it carries no date chip.
	 *
	 * Days side by side sets the days' panels next to each other where each keeps room for its rail (a two-day event at
	 * a glance), one after another otherwise. Each run of items that name the same day is listed under it, in the
	 * author's order; items that name none run under no heading. A list connected to dated entries can fill the day and
	 * the time from one date-and-time field: an item whose day and time are the same words ("March 18, 2027 at 9:30
	 * AM") runs under the date and shows the time of day, so the date is read once, in the heading, and a session moved
	 * to another day moves under that day.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Programme',
		heading = 'Schedule',
		headingLevel = 'h2',
		lead = 'Doors open half an hour before the first session. Rooms are step-free and signed from the entrance.',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'list',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none; with no
	 * heading shown, the days take the heading's level themselves. */
	const dayHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** Each session's title sits one level below its day's heading (Heading 6 at most); a run with no day takes the
	 * days' own level, so the titles are found by heading as the days are. */
	const sessionHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(dayHeading)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/**
	 * Words that only join a date to its time ("at", "um", "à", "a las", "kl.", "в", "في", "lúc"), dropped where the
	 * two meet. One not listed stays with the date, which groups the same; only its heading reads a word longer.
	 */
	const JOINING =
		'at|um|à|a|a las|a la|a les|alle|alle ore|ore|om|às|kl\\.?|klo|kello|kell|o|ob|op|u|v|w|la|pada|pukul|nang|στις|г\\.|г\\. в|в|р\\. о|о|у|во|ag|am|në|روجی|रोजी|ರಂದು|នៅ\u200bម៉ោង|នៅម៉ោង|في|ساعت|ଠାରେ|کو|בשעה|को|এ|அன்று|เวลา|lúc';
	const JOIN_END = new RegExp(`[\\s,]+(?:${JOINING})[\\s,]*$`, 'iu');
	const JOIN_START = new RegExp(`^[\\s,]*(?:${JOINING})\\s+`, 'iu');
	/** A morning or afternoon mark some languages write before the time ("오전 9:30"), which belongs to the time. */
	const PERIOD_BEFORE = /[\s,]*(?:오전|오후|午前|午後|上午|下午|sáng|chiều|পূৰ্বাহ্ন|অপৰাহ্ন)\s*$/u;
	/**
	 * A date and time written out as one, as a list connected to dated entries gives it in the site's language
	 * ("March 18, 2027 at 9:30 AM", "18 de marzo de 2027 a las 9:30", "2027년 3월 18일 오전 9:30", "lúc 09:30 18 tháng 3,
	 * 2027"), as its two parts: the time of day (from its first figures, with a morning or afternoon mark on either
	 * side) and the date (every other word, less those that join the two). Null when the words hold no time of day
	 * beside a date.
	 */
	const dateAndTime = (text) => {
		const clock = /\p{Nd}{1,2}(?:[:.]| ?h ?)\p{Nd}{2}/u.exec(text);
		if (!clock) return null;
		let before = text.slice(0, clock.index);
		const after = text.slice(clock.index + clock[0].length);
		let time, date;
		if (/\p{Nd}/u.test(before)) {
			// The date first: the time runs from its figures to the end, taking a mark written before it.
			const period = PERIOD_BEFORE.exec(before);
			if (period) before = before.slice(0, period.index);
			time = (period ? period[0].replace(/^[\s,]+/u, '') : '') + clock[0] + after;
			date = before;
		} else if (/\p{Nd}/u.test(after)) {
			// The time first: its figures and an AM or PM after them, then the date.
			const mark = /^\s*[AaPp]\.?\s?[Mm]\.?(?=[\s,]|$)/u.exec(after)?.[0] ?? '';
			time = before.replace(JOIN_START, '') + clock[0] + mark;
			date = after.slice(mark.length).replace(JOIN_START, '');
		} else return null;
		for (let i = 0; i < 3; i++) date = date.replace(JOIN_END, '');
		date = date.replace(/^[\s,]+|[\s,(/:]+$/gu, '');
		time = time.replace(JOIN_START, '').trim();
		if (time.endsWith(')') && !time.includes('(')) time = time.slice(0, -1);
		return has(date) && has(time) ? { date, time } : null;
	};
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (![item?.time, item?.title, item?.details, item?.place, item?.label, item?.people].some((v) => has(words(v)))) continue;
			const day = words(item.day);
			const time = words(item.time);
			// One date-and-time in both: the date is the day, the time of day the time.
			const both = has(day) && day === time ? dateAndTime(time) : null;
			const label = both ? both.date : day;
			const row = { item, time: both ? both.time : time };
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(row);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [row] });
		}
		return runs;
	});
	/** A schedule with nothing in it is left off the published page; the editor still shows it, to be filled. */
	/** The action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(hasIntro || has(days) || hasAction || !!so_editing);
</script>

{#if shown}
<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="schedule__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || hasAction}
			<div class="schedule__body">
				{#if has(days)}
					<div class={['schedule__days', days.length > 1 && 'schedule__days--several']}>
						{#each days as day (day.id)}
							<div class={['schedule__day', so_o?.panel]}>
								{#if has(day.label)}
									<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
								{/if}
								<ol class="schedule__items" role="list">
									{#each day.items as { item, time } (item.id)}
										<li class={['schedule__item', so_o?.item]}>
											<!-- The rail: when it starts and how long it runs, then where; the session beside it. -->
											{#if has(time) || has(words(item.length)) || has(words(item.place))}
												<div class="schedule__when">
													{#if has(time) || has(words(item.length))}
														<p class={['schedule__time', so_o?.time]}>
															<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
															{#if has(time)}<bdi data-so-text={so_text?.('items.time', item.id)}>{time}</bdi>{/if}
															{#if has(time) && has(words(item.length))}<span class="so-visually-hidden">, </span>{/if}
															{#if has(words(item.length))}<span data-so-text={so_text?.('items.length', item.id)} class={['schedule__length', so_o?.length]}>{item.length}</span>{/if}
														</p>
													{/if}
													{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
												</div>
											{/if}
											{#if [item.label, item.title, item.people, item.details].some((v) => has(words(v)))}
												<div class="schedule__session">
													{#if has(words(item.label))}<p data-so-text={so_text?.('items.label', item.id)} class={['schedule__label', so_o?.label]}>{item.label}</p>{/if}
													{#if has(words(item.title))}
														<svelte:element this={has(day.label) ? sessionHeading : dayHeading} class={['schedule__title', so_o?.title]}>
															{#if has(item.link)}
																<SoLink link={item.link} appearance="plain" class="schedule__link"><span data-so-text={so_text?.('items.title', item.id)} class="schedule__link-text">{item.title}</span></SoLink>
															{:else}
																<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
															{/if}
														</svelte:element>
													{/if}
													{#if has(words(item.people))}<p data-so-text={so_text?.('items.people', item.id)} class={['schedule__people', so_o?.people]}>{item.people}</p>{/if}
													{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
												</div>
											{/if}
										</li>
									{/each}
								</ol>
							</div>
						{/each}
					</div>
				{/if}
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.schedule--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.schedule) {
		--schedule-rule: var(--so-color-border);
		--schedule-panel: var(--so-color-surface);
		--schedule-quiet: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) {
		--schedule-rule: color-mix(in srgb, currentColor 16%, transparent);
		--schedule-panel: color-mix(in srgb, currentColor 6%, transparent);
		--schedule-quiet: currentColor;
	}
	.schedule {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.schedule__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The eyebrow close over the heading, the lead a step further, at the measure of the theme's other section intros. */
	.schedule__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44em;
	}
	.schedule__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.schedule--tone-inverse) .schedule__eyebrow {
		color: var(--so-color-accent);
	}
	.schedule__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.schedule__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.schedule__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	.schedule__body {
		display: grid;
		gap: var(--so-space-lg);
		justify-items: start;
	}
	.schedule__days {
		display: grid;
		gap: var(--so-space-lg);
		width: 100%;
		align-items: start;
	}
	/* Each day is a ruled panel: its heading as the header row, then one row per session. Measured by its own width,
	   so a narrow panel lays its rows out as a phone does. */
	.schedule__day {
		container: schedule-day / inline-size;
		width: 100%;
		overflow: hidden;
		border: 1px solid var(--schedule-rule);
		border-radius: var(--so-radius-md);
		background: var(--schedule-panel);
	}
	.schedule__day-heading {
		padding: var(--so-space-md) var(--so-space-md);
		border-block-end: 1px solid var(--schedule-rule);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
	}
	.schedule__items {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A phone, or a narrow panel: one column in reading order. The rail is one line (the time, its length, and the place
	   after a hairline), then the label, title, people and details. */
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding: var(--so-space-md);
	}
	/* The session's lines keep together at the top when the rail beside it runs taller. */
	.schedule__session {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.schedule__item:where(:not(:first-child)) {
		border-block-start: 1px solid var(--schedule-rule);
	}
	.schedule__when {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: calc(2 * var(--so-space-sm));
		row-gap: var(--so-space-2xs);
		min-width: 0;
		/* Clips the place's hairline when the place wraps under the time (below). */
		overflow: clip;
	}
	.schedule__time {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.schedule__length {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		color: var(--schedule-quiet);
	}
	.schedule__label {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.schedule--tone-inverse) .schedule__label {
		color: var(--so-color-accent);
	}
	.schedule__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
		/* The details' measure, so a long title wraps where its description does rather than running the panel's width. */
		max-width: 32em;
	}
	/* A linked title is one block the width of the session, at least a fingertip tall (WCAG 2.5.8; the house asks 44 px),
	   its words underlined at rest so a touch screen shows which sessions open a page. The focus ring is the theme's. */
	:where(.schedule__title) :global(a.schedule__link) {
		--schedule-reach: max(0px, (44px - 1lh) / 2);
		display: block;
		padding-block: var(--schedule-reach);
		margin-block: calc(-1 * var(--schedule-reach));
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* Focused, the ring is drawn round the title's words rather than the whole tap area, so it clears both the words
	   and the track and speakers beside them. */
	:where(.schedule__title) :global(a.schedule__link:where(:focus-visible)) {
		outline: none;
	}
	/* Inline, so the link's underline reaches it and a wrapped title's ring follows its lines. */
	.schedule__link-text {
		border-radius: 2px;
	}
	.schedule__link-text:where(:global(a.schedule__link:focus-visible) > *) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.schedule__title) :global(a.schedule__link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	.schedule__people,
	.schedule__place,
	.schedule__details {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.schedule__people {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.schedule__place,
	.schedule__details {
		color: var(--schedule-quiet);
	}
	/* On one line with the time, the place follows a short hairline rather than a character standing in for one. The
	   hairline sits in the gap before the place, so when the place wraps under the time it falls outside the rail's
	   start edge and is clipped there, leaving no rule beside a line of its own. */
	.schedule__place:where(:not(:first-child)) {
		position: relative;
	}
	.schedule__place:where(:not(:first-child))::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(-1 * var(--so-space-sm) - 0.5px);
		border-inline-start: 1px solid var(--schedule-rule);
	}
	.schedule__details {
		max-width: 38em;
		margin-block-start: var(--so-space-2xs);
	}

	/* Room for a rail: the time, its length and the place down the start edge, where the eye runs to compare times;
	   the session beside it. */
	@container schedule-day (min-width: 30rem) {
		.schedule__item {
			grid-template-columns: 7.5rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-content: start;
			padding-inline: var(--so-space-lg);
		}
		.schedule__day-heading {
			padding-inline: var(--so-space-lg);
		}
		.schedule__when {
			grid-column: 1;
			flex-direction: column;
			align-items: start;
			align-self: start;
		}
		.schedule__time {
			flex-direction: column;
			align-items: start;
		}
		.schedule__place:where(:not(:first-child))::before {
			content: none;
		}
		.schedule__session {
			grid-column: 2;
			grid-row: 1;
		}
		.schedule__label {
			margin-block-start: 0;
		}
	}
	/* A wide panel (one day under another, on a desktop): a wider rail, the place still under the time, beside the
	   session it belongs to rather than out at the panel's far edge. */
	@container schedule-day (min-width: 48rem) {
		.schedule__item {
			grid-template-columns: 8.5rem minmax(0, 1fr);
		}
	}

	/* Days side by side: next to each other wherever each panel keeps room for its rail, one under another otherwise. */
	.schedule__days:where(.schedule--layout-days .schedule__days--several) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 32rem), 1fr));
	}

	/*
	 * A day's heading is a full header bar in the brand colour, its sessions ruled under it. Days side by side are one
	 * joined board, cell against cell, with a single outline.
	 */
	.schedule__day {
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	.schedule__day-heading {
		border-block-end: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		font-size: calc(1.15 * var(--so-text-h3-size));
	}
	.schedule__title {
		font-size: calc(1.1 * var(--so-text-body-size));
	}
	.schedule__days:where(.schedule--layout-days .schedule__days--several) {
		gap: 1px;
		overflow: hidden;
		border: 1px solid var(--schedule-rule);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--schedule-rule);
		align-items: stretch;
	}
	.schedule__day:where(.schedule--layout-days .schedule__days--several *) {
		border: 0;
		border-radius: 0;
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.schedule:where(.schedule--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.schedule__intro:where(.schedule--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.schedule__eyebrow:where(.schedule--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.schedule__heading:where(.schedule--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.schedule__lead:where(.schedule--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.schedule--tone-opening) :global(:is(.schedule__action)) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	@media (min-width: 768px) {
		.schedule:where(.schedule--tone-opening) {
			padding-block-start: var(--so-space-2xl);
		}
	}
</style>
