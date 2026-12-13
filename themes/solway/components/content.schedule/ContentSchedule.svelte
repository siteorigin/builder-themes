<script>
	/**
	 * The timetable: an eyebrow, a heading and supporting copy, then sessions grouped under their day, each with a time,
	 * a title, details, a place, level and format as plain words, and an optional link. Three layouts read the same markup,
	 * day by day, each day a heading over a list of sessions in the author's order, and a fourth turns it round:
	 *   week: from desktop each day is a column of session cards (as many columns as there are days, up to seven); with
	 *         room for two (a tablet) the days run two across in rows, and on a phone they stack as a day-by-day list.
	 *         Never a table, so nothing scrolls sideways.
	 *   list: each day a heading in a start rail beside its rows, a time column and the session beside it.
	 *   board: a departures board. Each session is a line across the page, led by its starting time in the largest type,
	 *          the class beside it, then who and where, then its level and link; the days head their lines. On a phone
	 *          the time keeps its size and its place at the start, the rest stacked beside it.
	 *   classes: the same sessions read the other way, by class. Each title is named once and large, and its times hang
	 *          beside it, each under its own weekday, so someone who knows what they want sees every day they could come.
	 *          The level the owner marks leads. On a phone the times stack under the class.
	 * It shows only what the owner wrote: no live capacity, and a note under the timetable says where to book.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. An item that names a day and nothing else is a day with no sessions, which shows the Empty day words.
	 * A clock time in an item's time ("10:30–11:15", "6 pm") is a <time> element with its datetime, so it is read as a
	 * time and not as words. A timetable with no day and no session to show is left out of the page; the editor's Edit
	 * (so_editing) keeps every item, to be filled.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Class timetable',
		headingLevel = 'h2',
		lead = 'Classes repeat every week. Find a day and a time that suits you.',
		items,
		markedLevel = '',
		filterBy = 'none',
		allLabel = '',
		alignWeek = true,
		emptyLabel = 'No sessions',
		note = 'Contact the studio to check availability and reserve a place.',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		variant_tone = 'default',
		variant_layout = 'week',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none; with no
	 * section heading the days take its level themselves.
	 */
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	// Match digits in a copy. The visitor sees the original words, punctuation and numerals.
	const CLOCK = /(?<![\d:.])(\d{1,2})(?:[:.](\d{2}))?(?:[ \t  ]*([ap]\.?m\.?|[صم])(?!\p{L}))?(?![\d:])/giu;
	const between = /^[ \t  ]*(?:[–—−-]|to)[ \t  ]*$/iu;
	const digits = (text) => text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
	const two = (n) => String(n).padStart(2, '0');

	/** In “6:00–7:00 pm” the first time is 18:00. In “11:30–1 pm” it is 11:30. For a shared
	 * suffix, choose the nearest time on the correct side of the other end, across noon if needed. */
	function pieces(text) {
		const times = [];
		for (const match of digits(text).matchAll(CLOCK)) {
			let hour = Number(match[1]);
			const minute = Number(match[2] ?? 0);
			const half = match[3];
			if (minute > 59 || hour > 23 || (half && (hour < 1 || hour > 12))) continue;
			if (half) hour = hour % 12 + (/^[pم]/i.test(half) ? 12 : 0);
			times.push({ start: match.index, end: match.index + match[0].length, clock: hour * 60 + minute, half, precise: !!match[2] });
		}

		const out = [];
		let at = 0;
		for (const [i, time] of times.entries()) {
			let clock = time.clock;
			if (!time.half) {
				const next = times[i + 1];
				const prev = times[i - 1];
				if (clock >= 60 && clock < 13 * 60 && next?.half && between.test(text.slice(time.end, next.start))) {
					clock = (next.clock - (next.clock - clock + 1440) % 720 + 1440) % 1440;
				} else if (clock >= 60 && clock < 13 * 60 && prev?.half && between.test(text.slice(prev.end, time.start))) {
					clock = (prev.clock + (clock - prev.clock + 1440) % 720) % 1440;
				} else if (!time.precise) continue;
			}
			if (time.start > at) out.push({ text: text.slice(at, time.start) });
			out.push({ text: text.slice(time.start, time.end), datetime: two(Math.floor(clock / 60)) + ':' + two(clock % 60) });
			at = time.end;
		}
		if (at < text.length) out.push({ text: text.slice(at) });
		return out;
	}
	const hasWords = (item) => ['time', 'title', 'details', 'place', 'level', 'format'].some((key) => has(words(item?.[key])));
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item that names a day and
	 * nothing else opens that day with no sessions, a day marked closed; an item with neither shows nothing, except in
	 * Edit, where every item stays so an empty one can be filled.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			const label = words(item?.day);
			const shown = so_editing || hasWords(item);
			if (!shown && !label) continue;
			const last = runs.at(-1);
			const run = last && last.key === label.toLowerCase() ? last : runs[runs.push({ id: item.id, key: label.toLowerCase(), label, items: [] }) - 1];
			if (shown) run.items.push(item);
		}
		return runs;
	});
	// Keep the full timetable in the document for print. The active filter, like a page list's,
	// follows the browser history entry. A new visit or a removed option shows the whole week.
	const text = visitorText();
	let chosen = $state(null);
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	const sessions = $derived(days.flatMap((day) => day.items));
	const filters = $derived(filterBy === 'none' ? [] : filterCategories(sessions, filterBy));
	const filtering = $derived(filters.length > 1);
	const active = $derived(filtering && filters.some((filter) => filter.key === chosen) ? chosen : null);
	const matches = (item) => active === null || filterKey(item[filterBy]) === active;
	const count = $derived(sessions.filter(matches).length);
	const showsDay = (day) => active === null || day.items.some(matches);
	const columns = $derived(Math.min(Math.max(days.filter(showsDay).length, 1), 7));
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ field: filterBy, value: chosen }),
			restore: (saved) => {
				chosen = saved.field === filterBy && typeof saved.value === 'string' ? saved.value : null;
			}
		});
	}
	/** A session at the level the owner singles out (Beginner, say) sits on a tint and has its level in a filled label. */
	const marked = (item) => has(words(markedLevel)) && words(item.level).toLowerCase() === words(markedLevel).toLowerCase();
	const links = (item) => has(words(item.linkLabel)) && has(item.link);
	/** The days that hold a session, in the order they first come: the columns the classes layout hangs its times in. */
	const weekdays = $derived([...new Set(days.filter((day) => day.items.length).map((day) => day.key))]);
	/** The sessions gathered under their class, in the order the classes first come, the marked level's before the rest. */
	const classes = $derived.by(() => {
		const groups = new Map();
		for (const day of days) {
			for (const item of day.items) {
				// A beginner session and an advanced session can share a name. Keep their details distinct.
				const key = JSON.stringify([item.title, item.level, item.format].map((value) => words(value).toLowerCase()));
				if (!groups.has(key)) groups.set(key, { id: item.id, first: item, sessions: [], sharedLink: links(item) });
				const group = groups.get(key);
				if (item.linkLabel !== group.first.linkLabel || JSON.stringify(item.link) !== JSON.stringify(group.first.link)) group.sharedLink = false;
				group.sessions.push({ item, day: day.label, column: weekdays.indexOf(day.key) });
			}
		}
		return [...groups.values()].sort((a, b) => Number(marked(b.first)) - Number(marked(a.first)));
	});
	const tags = (item) => [words(item.level), words(item.format)].filter(Boolean);
	const aligned = $derived(alignWeek && weekdays.length <= 7 && active === null);
</script>

{#snippet clock(item)}
	<bdi dir="ltr" data-so-text={so_text?.('items.time', item.id)}>{#each pieces(words(item.time)) as part, i (i)}{#if part.datetime}<time datetime={part.datetime}>{part.text}</time>{:else}{part.text}{/if}{/each}</bdi>
{/snippet}

{#snippet sessionLink(item, includeTime = true)}
	<SoLink link={item.link} appearance="text" class={['schedule__link', so_o?.link]}>
		<span data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</span>
		<span class="so-visually-hidden">{[item.title, includeTime && item.day, includeTime && item.time].filter(Boolean).join(' · ')}</span>
	</SoLink>
{/snippet}

<!-- A timetable with no day or session to show is left out of the page, introduction and all; in Edit it stays to be
     filled. A day marked closed is something to show. -->
{#if days.length || so_editing}
<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="schedule__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
				<!-- On a phone the classes run on for more than a screen, so the way to ask is here, not at their end. -->
				{#if variant_layout === 'classes' && hasAction}<div class="schedule__phone"><SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={so_o?.action}>{actionLabel}</SoLink></div>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class={['schedule__filters', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
				{#if filters.length <= 8}
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>
						{has(allLabel) ? allLabel : text().filterAll}
					</button>
					{#each filters as filter (filter.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === filter.key} disabled={!ready} onclick={() => (chosen = filter.key)}>{filter.label}</button>
					{/each}
				{:else}
					<select aria-label={text().filterLabel} class="schedule__select" value={active ?? ''} disabled={!ready} onchange={(event) => (chosen = event.currentTarget.value || null)}>
						<option value="">{has(allLabel) ? allLabel : text().filterAll}</option>
						{#each filters as filter (filter.key)}<option value={filter.key}>{filter.label}</option>{/each}
					</select>
				{/if}
				<p class="so-visually-hidden" role="status">{fill(count === 1 ? text().filterOne : text().filterMany, { count })}</p>
			</div>
		{/if}
		{#if variant_layout === 'classes' && classes.length}
			<div class={['schedule__days', so_o?.days]} style:--schedule-days={Math.max(weekdays.length, 1)}>
				{#each classes as group (group.id)}
					<div class={['schedule__class', !group.sessions.some(({ item }) => matches(item)) && 'so-state-off']}>
						<div class="schedule__class-name">
							{#if has(words(group.first.title))}
								<svelte:element this={dayHeading} data-so-text={so_text?.('items.title', group.id)} class={['schedule__class-title', so_o?.title]}>{group.first.title}</svelte:element>
							{/if}
							{#if tags(group.first).length}
								<ul class="schedule__tags" role="list">
									{#if has(words(group.first.level))}<li data-so-text={so_text?.('items.level', group.id)} class={['schedule__tag', marked(group.first) && 'schedule__tag--marked', so_o?.tag]}>{words(group.first.level)}</li>{/if}
									{#if has(words(group.first.format))}<li data-so-text={so_text?.('items.format', group.id)} class={['schedule__tag', so_o?.tag]}>{words(group.first.format)}</li>{/if}
								</ul>
							{/if}
							{#if group.sharedLink}
								{@render sessionLink(group.first, false)}
							{/if}
						</div>
						<ol class={['schedule__slots', aligned && 'schedule__slots--aligned']} role="list">
							{#each group.sessions as { item, day, column } (item.id)}
								<li class={['schedule__slot', !matches(item) && 'so-state-off', marked(item) && 'schedule__slot--marked', so_o?.slot]} style:--schedule-column={column + 1}>
									{#if has(day)}<p data-so-text={so_text?.('items.day', item.id)} class={['schedule__slot-day', so_o?.day]}>{day}</p>{/if}
									{#if has(words(item.time))}<p class={['schedule__slot-time', so_o?.time]}>{@render clock(item)}</p>{/if}
									{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__slot-details', so_o?.details]}>{item.details}</p>{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__slot-details', so_o?.details]}>{item.place}</p>{/if}
									{#if !group.sharedLink && links(item)}{@render sessionLink(item)}{/if}
								</li>
							{/each}
						</ol>
					</div>
				{/each}
			</div>
		{:else if days.length}
			<div class={['schedule__days', so_o?.days]} style:--schedule-days={columns}>
				{#each days as day (day.id)}
					<div class={['schedule__day', !showsDay(day) && 'so-state-off']}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} data-so-text={so_text?.('items.day', day.id)} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						{#if day.items.length}
							<ol class={['schedule__items', variant_layout === 'board' && so_o?.boardSessions]} role="list">
								{#each day.items as item (item.id)}
									<li class={['schedule__item', !matches(item) && 'so-state-off', marked(item) && 'schedule__item--marked', so_o?.item, so_oi?.[item.id]?.item]}>
										<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
										{#if has(words(item.time))}
											<p class={['schedule__time', so_o?.time]}>{@render clock(item)}</p>
										{/if}
										<div class="schedule__body">
											{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
											{#if has(words(item.details)) || has(words(item.place))}
												<!-- Who and where run on as one line, the dot between them held to the place's first word. -->
												<div class={['schedule__meta', so_o?.meta]}>{#if has(words(item.details))}<span data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</span>{/if}{#if has(words(item.place))}<span data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</span>{/if}</div>
											{/if}
											{#if tags(item).length}
												<ul class="schedule__tags" role="list">
													{#if has(words(item.level))}<li data-so-text={so_text?.('items.level', item.id)} class={['schedule__tag', marked(item) && 'schedule__tag--marked', so_o?.tag]}>{words(item.level)}</li>{/if}
													{#if has(words(item.format))}<li data-so-text={so_text?.('items.format', item.id)} class={['schedule__tag', so_o?.tag]}>{words(item.format)}</li>{/if}
												</ul>
											{/if}
											{#if links(item)}
												{@render sessionLink(item)}
											{/if}
										</div>
									</li>
								{/each}
							</ol>
						{:else if has(words(emptyLabel))}
							<p data-so-text={so_text?.('emptyLabel')} class="schedule__empty">{emptyLabel}</p>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
		{#if has(note) || hasAction}
			<div class={['schedule__footer', variant_layout === 'classes' && hasIntro && !has(note) && 'schedule__footer--wide']}>
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['schedule__note', so_o?.note]}>{note}</p>{/if}
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.schedule {
		align-content: center;
		--schedule-quiet: var(--so-color-muted);
		--schedule-rule: var(--so-color-border);
		--schedule-time: var(--so-color-brand);
		padding-block: var(--so-space-section);
	}

	/* Each tone paints its ground; the quiet text, hairline and card ground follow it. */
	.schedule:where(.schedule--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.schedule:where(.schedule--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.schedule:where(.schedule--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--schedule-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--schedule-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--schedule-time: var(--so-color-on-inverse);
	}
	.schedule:where(.schedule--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--schedule-quiet: var(--so-color-on-opening, var(--so-color-text));
		--schedule-time: var(--so-color-opening-label, var(--so-color-brand));
		--schedule-rule: color-mix(in srgb, currentColor 24%, transparent);
	}

	/* The inner box is a size container, so the week's days go two across when the timetable has the room. */
	.schedule__inner {
		container: schedule / inline-size;
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.schedule__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.schedule__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.schedule__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.schedule__lead {
		max-width: 27em;
		color: var(--schedule-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The days: stacked, one under another, each a heading over its sessions. */
	.schedule__filters {
		display: flex;
		flex-wrap: wrap;
		margin-block-end: var(--so-space-xl);
	}
	:where(.schedule__filters) :global(.so-filter__pill) {
		min-height: 44px;
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
	}
	.schedule__select {
		max-inline-size: 100%;
		min-height: 44px;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		font: inherit;
		color: var(--so-color-text);
		background: var(--so-color-surface);
	}
	:where(.schedule__filters) :is(button, select):where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, currentColor);
		outline-offset: 3px;
	}
	:where(:global(:root:not(.so-js))) .schedule__filters {
		display: none;
	}
	@media print {
		.schedule__filters {
			display: none;
		}
		.schedule__item, .schedule__slot {
			break-inside: avoid;
		}
	}

	.schedule__days {
		--schedule-class-split: 3;
		display: grid;
		gap: var(--so-space-xl);
	}
	.schedule__day {
		display: grid;
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.schedule__day-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.schedule__empty {
		padding-block: var(--so-space-md);
		border-block: 1px dashed var(--schedule-rule);
		color: var(--schedule-quiet);
		font-size: var(--so-text-small-size);
	}

	/* A session as a row: its time and title on one line, then who leads it and where as one line, then its level and
	   format, then its link. The words box joins the row's grid (display: contents), so everything after the title
	   takes the row's whole width. */
	.schedule__items {
		border-block-start: 1px solid var(--schedule-rule);
	}
	.schedule__item {
		display: grid;
		grid-template-columns: fit-content(45%) minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--schedule-rule);
	}
	/* The time at the small size, so the class name beside it leads the row. */
	.schedule__time {
		color: var(--schedule-time);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: tabular-nums;
	}
	.schedule__body {
		display: contents;
	}
	.schedule__title {
		grid-column: 1 / -1;
		font-weight: var(--so-text-button-weight);
	}
	:where(.schedule__time + .schedule__body) > .schedule__title {
		grid-column: 2;
	}
	/* Who and where run on as one line ("With Marisol Dean · Studio 1"), wrapping as words do. */
	.schedule__meta {
		grid-column: 1 / -1;
		max-width: 27em;
		color: var(--schedule-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.schedule__details,
	.schedule__place {
		display: inline;
	}
	.schedule__place:where(.schedule__details + *)::before {
		content: '\00B7';
		margin-inline: var(--so-space-xs);
	}
	.schedule__tags {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
	}
	.schedule__tag:where(:not(:last-child))::after {
		content: '\00B7';
		margin-inline: var(--so-space-xs);
	}
	/* Level and format as plain words run together ("Beginner · Mat"), not boxes: quieter than the class name, and
	   never wrapping one box under another. */
	.schedule__tag {
		color: var(--schedule-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The level singled out: the words say it, the tint finds it at a glance. */
	.schedule__item--marked {
		padding-inline: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--schedule-time) 11%, transparent);
	}
	.schedule__tag--marked {
		color: inherit;
		font-weight: var(--so-text-button-weight);
	}
	/* A whole target for each session, clear of the level and the next row. */
	:global(.schedule__link) {
		grid-column: 1 / -1;
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.schedule__time, .schedule__slot-time {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	:where(.schedule__time, .schedule__slot-time) time {
		unicode-bidi: isolate;
	}

	.schedule__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
	}
	.schedule__note {
		max-width: 27em;
		color: var(--schedule-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* A tablet and up: the list's rows take a time column, and each day's heading sits in a rail beside its rows. */
	@container schedule (width >= 42rem) {
		:where(.schedule--layout-list .schedule__items) .schedule__item {
			grid-template-columns: 9rem minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		/* The time has a column of its own, so the session's words stack in the column beside it. */
		:where(.schedule--layout-list) .schedule__body {
			display: grid;
			align-content: start;
			gap: var(--so-space-xs);
			min-width: 0;
		}
		:where(.schedule--layout-list .schedule__body) > .schedule__title,
		:where(.schedule--layout-list .schedule__body) > .schedule__meta,
		:where(.schedule--layout-list .schedule__body) > .schedule__tags,
		:where(.schedule--layout-list .schedule__body) > :global(.schedule__link) {
			grid-column: auto;
		}
	}
	/* The board: each session a line across the page, its starting time the largest thing on it. The time's column is
	   the same width on every line, so the starts read down the page as one list of figures. */
	.schedule__intro:where(.schedule--layout-board *) {
		gap: var(--so-space-sm);
		max-width: 52rem;
	}
	.schedule__heading:where(.schedule--layout-board *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.schedule__day-heading:where(.schedule--layout-board *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.schedule__items:where(.schedule--layout-board *) {
		display: grid;
		gap: var(--so-space-xs);
		border-block-start: 2px solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	.schedule__item:where(.schedule--layout-board *) {
		grid-template-columns: clamp(6rem, 34cqi, 10.5rem) minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		padding: var(--so-space-md) var(--so-space-sm);
		border-block-end: 0;
		border-radius: var(--so-radius-sm);
	}
	.schedule__item:where(.schedule--layout-board .schedule__item:not(.schedule__item--marked) + .schedule__item:not(.schedule__item--marked)) {
		border-block-start: 1px solid var(--schedule-rule);
		border-radius: 0;
	}
	.schedule__time:where(.schedule--layout-board *) {
		container-type: inline-size;
	}
	/* The start in the heading face and large; "–8:30 am" goes on under it at the small size. */
	.schedule__time:where(.schedule--layout-board *) time:where(:first-child) {
		display: block;
		/* "10:00 am" wraps between its words, never inside the figures. */
		overflow-wrap: anywhere;
		font-family: var(--so-text-h1-family);
		font-size: min(29cqi, var(--so-text-h1-size));
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.schedule--layout-board) .schedule__body {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.schedule__title:where(.schedule--layout-board *) {
		grid-column: auto;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	:is(.schedule__meta, .schedule__tag):where(.schedule--layout-board *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* Who and where on a line each: the column is narrow on a phone and on a wide screen alike. */
	.schedule__meta:where(.schedule--layout-board *) {
		display: grid;
	}
	.schedule__place:where(.schedule--layout-board *)::before {
		content: none;
	}
	/* With no time the words take the whole line. */
	.schedule__body:where(.schedule--layout-board .schedule__body:only-child) {
		grid-column: 1 / -1;
	}

	/* By class: the name is the largest thing on the page, its times the week laid out beside it. */
	.schedule__intro:where(.schedule--layout-classes *) {
		max-width: 46rem;
	}
	.schedule__heading:where(h1.schedule__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.schedule__days:where(.schedule--layout-classes *) {
		row-gap: var(--so-space-2xl);
	}
	.schedule__class {
		display: grid;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.schedule__class-name {
		display: grid;
		gap: var(--so-space-xs);
		justify-items: start;
		min-width: 0;
	}
	.schedule__class-title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
	}
	.schedule__slots {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 9rem), 1fr));
		gap: var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.schedule__slot {
		--so-surface-ink: currentColor;
		--so-surface-ink-hover: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: currentColor;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
		background: var(--schedule-slot, var(--so-color-card, var(--so-color-surface)));
		/* The day and the time are fitted to the slot, so "Wednesday" stays whole in a narrow column. */
		container-type: inline-size;
		overflow-wrap: anywhere;
	}
	.schedule__slot--marked:where(.schedule__slot) {
		--schedule-slot: var(--so-color-brand);
		--schedule-quiet: var(--so-color-on-brand);
		color: var(--so-color-on-brand);
	}
	.schedule__slot:where(.schedule--tone-inverse *) {
		--schedule-slot: color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
	}
	.schedule__slot--marked:where(.schedule--tone-inverse *) {
		--schedule-slot: var(--so-color-on-inverse);
		--schedule-quiet: var(--so-color-inverse);
		color: var(--so-color-inverse);
	}
	:where(.schedule--tone-opening) .schedule__slot {
		--schedule-slot: color-mix(in srgb, currentColor 9%, transparent);
	}
	:where(.schedule--tone-opening) .schedule__slot--marked {
		--schedule-slot: var(--so-color-on-opening, var(--so-color-text));
		--schedule-quiet: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-opening, var(--so-color-surface-alt));
	}
	.schedule__slot-day {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.schedule__slot-time {
		font-weight: var(--so-text-button-weight);
	}
	.schedule__slot-details {
		color: var(--schedule-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* The week with room for two (a tablet, or a wide placement below desktop): the days two across, in rows, so Monday
	   and Tuesday sit side by side and the week reads on as text does, and a later day is a short scroll away. From
	   desktop the week's seven columns below take over. */
	@container schedule (min-width: 40rem) {
		:where(.schedule--layout-week) .schedule__days:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(min(2, var(--schedule-days)), minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			align-items: start;
		}
	}
	@container schedule (width >= 60rem) {
		:where(.schedule--layout-list) .schedule__day {
			grid-template-columns: minmax(0, 3fr) minmax(0, 9fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
		:where(.schedule--layout-list) .schedule__day-heading {
			padding-block-start: var(--so-space-md);
		}
		:where(.schedule--layout-list) .schedule__empty {
			margin-block-start: 0;
		}

		/* The board has room for the whole line: the day in the first columns, then time, class, who and where, level. */
		:where(.schedule--layout-board) .schedule__day {
			grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.schedule__day:where(.schedule--layout-board .schedule__day:not(:has(> .schedule__day-heading))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.schedule__day-heading:where(.schedule--layout-board *) {
			padding-block-start: var(--so-space-md);
			font-size: var(--so-text-h3-size);
		}
		.schedule__item:where(.schedule--layout-board *) {
			grid-template-columns: 12.5rem minmax(0, 1fr);
			align-items: center;
			padding: var(--so-space-md);
		}
		.schedule__time:where(.schedule--layout-board *) time:where(:first-child) {
			font-size: min(30cqi, var(--so-text-display-size));
		}
		.schedule__body:where(.schedule--layout-board *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr) fit-content(28%);
			align-content: center;
			align-items: center;
			row-gap: 0;
			column-gap: var(--so-space-md);
		}
		.schedule__title:where(.schedule--layout-board *) {
			grid-column: 1;
			grid-row: 1 / 3;
			font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2);
			line-height: var(--so-text-h2-line-height);
		}
		.schedule__meta:where(.schedule--layout-board *) {
			grid-column: 2;
			grid-row: 1;
		}
		.schedule__tags:where(.schedule--layout-board *) {
			grid-column: 2;
			grid-row: 2;
		}
		:where(.schedule--layout-board) :global(.schedule__link) {
			grid-column: 3;
			grid-row: 1 / 3;
		}

		/* By class: the name in the first columns, then a column for each day of the week that has a class. */
		.schedule__class {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--schedule-class-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
		.schedule__slots:where(.schedule__slots--aligned) {
			grid-template-columns: repeat(var(--schedule-days), minmax(0, 1fr));
			grid-auto-flow: row dense;
			column-gap: var(--so-space-xs);
		}
		:where(.schedule__slots--aligned) .schedule__slot {
			grid-column: var(--schedule-column);
			padding: var(--so-space-sm) var(--so-space-xs);
		}
		.schedule__slot-day {
			font-size: clamp(var(--so-text-small-size), 18cqi, var(--so-text-h3-size));
		}
		.schedule__slot-time {
			font-size: clamp(var(--so-text-small-size), 14cqi, var(--so-text-body-size));
		}

		/* The week: one column for each day, its sessions under the day's name. */
		:where(.schedule--layout-week) .schedule__days {
			grid-template-columns: repeat(var(--schedule-days, 7), minmax(0, 1fr));
			column-gap: var(--so-space-md);
			align-items: start;
		}
		/* Each day a column of hairline-ruled sessions under its name, as a printed timetable sets them: no boxes. */
		:where(.schedule--layout-week) .schedule__items {
			display: grid;
			gap: 0;
			border-block-start: 0;
		}
		/* A narrow column: the time over the title, and who and where on lines of their own. */
		:where(.schedule--layout-week) .schedule__item {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-xs);
			padding-block: var(--so-space-sm);
			padding-inline: 0;
			border-block-end: 1px solid var(--schedule-rule);
		}
		.schedule__item:where(.schedule--layout-week .schedule__item--marked) {
			margin-block: var(--so-space-xs);
			padding: var(--so-space-sm);
			border-block-end-color: transparent;
		}
		:where(.schedule--layout-week) .schedule__body {
			display: grid;
			align-content: start;
			gap: var(--so-space-xs);
			min-width: 0;
		}
		:where(.schedule--layout-week .schedule__body) > .schedule__title {
			grid-column: auto;
		}
		:where(.schedule--layout-week) .schedule__meta {
			display: grid;
			gap: var(--so-space-xs);
		}
		.schedule__place:where(.schedule--layout-week *)::before {
			content: none;
		}
		:where(.schedule--layout-week) .schedule__day-heading {
			padding-block-end: var(--so-space-xs);
			border-block-end: 2px solid var(--schedule-time);
		}
	}
	:where(.schedule--layout-list) .schedule__day:where(:not(:has(.schedule__day-heading))),
	:where(.schedule--layout-list) .schedule__item:where(:not(:has(.schedule__time))) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.schedule__class:not(:has(.schedule__class-name > *))) .schedule__slots {
		grid-column: 1 / -1;
	}
	.schedule__class-name:where(:not(:has(> *))) {
		display: none;
	}
	@container schedule (width < 23rem) {
		.schedule__item:where(.schedule--layout-board *) {
			padding-inline: var(--so-space-xs);
			column-gap: var(--so-space-sm);
		}
		:global(.schedule__action) {
			width: 100%;
		}
	}
	.schedule__phone {
		margin-block-start: var(--so-space-sm);
	}
	@container schedule (width >= 42rem) {
		:where(.schedule--layout-list) .schedule__day:where(:not(:has(.schedule__day-heading))),
	:where(.schedule--layout-list) .schedule__item:where(:not(:has(.schedule__time))) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.schedule__class:not(:has(.schedule__class-name > *))) .schedule__slots {
		grid-column: 1 / -1;
	}
	.schedule__class-name:where(:not(:has(> *))) {
		display: none;
	}
	@container schedule (width < 23rem) {
		.schedule__item:where(.schedule--layout-board *) {
			padding-inline: var(--so-space-xs);
			column-gap: var(--so-space-sm);
		}
		:global(.schedule__action) {
			width: 100%;
		}
	}
	.schedule__phone {
			display: none;
		}
	}
	@container schedule (width < 42rem) {
		.schedule__footer:where(.schedule__footer--wide) {
			display: none;
		}
	}
</style>
