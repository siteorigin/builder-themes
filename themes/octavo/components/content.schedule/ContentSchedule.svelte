<script>
	/**
	 * Schedule, Octavo's way. The move: a dated, ruled list with a fixed date column. Each row sets a date block (a small
	 * uppercase month over a large tabular day, the year under it) in a fixed-width start column, the title with its place
	 * and time beside it, and the row's status (Upcoming, Past or Sold out, always in words) with an optional link at the
	 * end. A past row is quieter than an upcoming one. A row with no date shows its time in the start column instead, so
	 * the same list serves a day's programme: runs of items that name the same day sit under it as a heading. The poster
	 * sets the date as one line as wide as the page, "February 18", and what happens that day under it.
	 *
	 * Used for an author's appearances, a publication's calendar or an event's programme. Dates are written
	 * YYYY-MM-DD; the month is named in the page's language once the page is live (English until then).
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Appearances',
		headingLevel = 'h2',
		lead = 'Readings, talks and signings, listed as they are confirmed.',
		items,
		upcomingLabel = 'Upcoming',
		pastLabel = 'Past',
		soldOutLabel = 'Sold out',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'rows',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** The page's language, once the page is live: server-rendered pages name the month in English until then. */
	let locale = $state('en');
	$effect(() => {
		locale = document.documentElement.lang || 'en';
	});
	const monthName = $derived.by(() => {
		let format;
		try {
			// The day and year beside it are the event's Gregorian ones, so the month is named in that calendar too, in
			// whatever language the page is in.
			format = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC', calendar: 'gregory' });
		} catch {
			format = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
		}
		return (date) => format.format(new Date(Date.UTC(2000, Number(date.slice(5, 7)) - 1, 1)));
	});
	const poster = $derived(variant_layout === 'poster');
	/** The month and day as one line, in the order the page's language writes them. */
	const longDate = (date) => {
		const day = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))));
		const parts = { month: 'long', day: 'numeric', timeZone: 'UTC', calendar: 'gregory' };
		try {
			return new Intl.DateTimeFormat(locale, parts).format(day);
		} catch {
			return new Intl.DateTimeFormat('en', parts).format(day);
		}
	};
	/** An item's date as its parts, or null when it has none (or none a calendar knows). */
	const stamp = (item) => {
		const date = words(item?.date).slice(0, 10);
		return isDate(date) ? { date, month: monthName(date), day: String(Number(date.slice(8, 10))), year: date.slice(0, 4) } : null;
	};
	/** The words of an item's status, or '' for none. They are structural text: a row never says it by colour alone. */
	const statusOf = (item) => ({ upcoming: words(upcomingLabel), past: words(pastLabel), 'sold-out': words(soldOutLabel) })[item?.status] ?? '';
	const worded = (item) => has(words(item?.time)) || has(words(item?.title)) || has(words(item?.details)) || has(words(item?.place)) || !!stamp(item);
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!worded(item)) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});
</script>

<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', hasIntro && !poster && 'schedule__inner--rail', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="schedule__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || has(actionLabel)}
			<div class={['schedule__body', so_o?.body]}>
				{#each days as day (day.id)}
					<div class={['schedule__day', so_o?.dayGroup]}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<ol class="schedule__items" role="list">
							{#each day.items as item (item.id)}
								{@const when = stamp(item)}
								{@const status = statusOf(item)}
								<li class={['schedule__item', item.status === 'past' && 'schedule__item--past', item.status === 'sold-out' && 'schedule__item--sold-out', so_o?.item]}>
									{#if when && poster}
										<!-- Its letters set its size, so a long month and a short one both run the page's width. -->
										{@const line = longDate(when.date)}
										<p class={['schedule__date', so_o?.date]} style={`--schedule-letters: ${line.length}`}>
											<time class="schedule__long-date" datetime={when.date}>{line}</time>
										</p>
									{:else if when}
										<p class={['schedule__date', so_o?.date]}>
											<time class="schedule__stamp" datetime={when.date}>
												<span class="schedule__month">{when.month}</span>
												<span class="schedule__day-number">{when.day}</span>
												<span class="schedule__year">{when.year}</span>
											</time>
										</p>
									{:else if has(words(item.time))}
										<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
										<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>
									{/if}
									<div class="schedule__main">
										{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
										{#if has(words(item.place)) || (when && has(words(item.time)))}
											<p class="schedule__meta">
												{#if has(words(item.place))}<span data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</span>{/if}
												{#if when && has(words(item.time))}<span class={['schedule__time', 'schedule__time--meta', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></span>{/if}
											</p>
										{/if}
										{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.itemDetails]}>{item.details}</p>{/if}
									</div>
									{#if has(status) || has(words(item.linkLabel))}
										<div class="schedule__aside">
											{#if has(status)}<p class={['schedule__status', so_o?.status]}>{status}</p>{/if}
											{#if has(words(item.linkLabel))}
												<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['schedule__link', so_o?.link]}>{item.linkLabel}</SoLink>
											{/if}
										</div>
									{/if}
								</li>
							{/each}
						</ol>
					</div>
				{/each}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.schedule {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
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
	}
	.schedule__inner {
		--schedule-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words under the rail's ink rule, as every headed band's are. Stacked, the rule runs the band's full
	   width and the words keep their measure. */
	.schedule__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	:where(.schedule__intro) > * {
		max-width: 30em;
	}
	.schedule__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.schedule--tone-inverse) .schedule__eyebrow {
		color: var(--so-color-accent);
	}
	.schedule__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.schedule__lead {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}

	.schedule__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.schedule__day {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		align-self: stretch;
	}
	/* A run of days: a small tracked label above its rows. */
	.schedule__day-heading {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__day-heading {
		color: var(--so-color-on-inverse);
	}

	/* Hairlines between the rows and above the first; the strong rule is the rail's. */
	.schedule__items {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.schedule__item {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-sm);
		align-items: start;
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}

	/* The date block: month over day over year, in the fixed start column, set in tabular figures. */
	.schedule__date {
		--schedule-date: 100;
		grid-column: 1;
		margin: 0;
	}
	.schedule__stamp {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		font-variant-numeric: tabular-nums;
	}
	.schedule__month {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	.schedule__day-number {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.schedule__year {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__month,
	:where(.schedule--tone-inverse) .schedule__year {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}
	/* With no date, the time takes the start column. */
	.schedule__time {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	:where(.schedule__item) > .schedule__time {
		grid-column: 1;
	}

	.schedule__main {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	/* A run with no dates or times at all gives up the date column, so its titles start on the list's edge. */
	.schedule__main:where(.schedule__items:not(:has(> .schedule__item > :is(.schedule__date, .schedule__time))) .schedule__main) {
		grid-column: 1 / 3;
	}
	.schedule__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.schedule__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-sm);
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__meta {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}
	.schedule__time--meta {
		font-weight: var(--so-text-small-weight);
	}
	.schedule__details {
		margin: var(--so-space-2xs) 0 0;
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: calc(var(--so-text-body-size) * 0.9);
		line-height: 1.5;
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__details {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}

	/* The status is words, never colour alone; the link follows it. Under the title on a phone, at the end beside it. */
	.schedule__aside {
		grid-column: 2;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		min-width: 0;
	}
	/* With no dates at all, the status and link start on the list's edge under the title, as the title does. */
	.schedule__aside:where(.schedule__items:not(:has(> .schedule__item > :is(.schedule__date, .schedule__time))) .schedule__aside) {
		grid-column: 1 / 3;
	}
	.schedule__status {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.schedule__item--past) .schedule__status,
	:where(.schedule__item--sold-out) .schedule__status {
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse .schedule__item--past) .schedule__status,
	:where(.schedule--tone-inverse .schedule__item--sold-out) .schedule__status {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}
	:where(.schedule__aside) :global(.schedule__link),
	:where(.schedule__inner) :global(.schedule__action) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/* A past row is quieter: its title and day step back to the muted tone. Its words, status and date remain. */
	:where(.schedule__item--past) .schedule__title,
	:where(.schedule__item--past) .schedule__day-number {
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse .schedule__item--past) .schedule__title,
	:where(.schedule--tone-inverse .schedule__item--past) .schedule__day-number {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}

	/* From a tablet-wide section up: the status and link move to the end of the row, in a column of their own. */
	@container (min-width: 36rem) {
		.schedule__item {
			grid-template-columns: 5.5rem minmax(0, 1fr) minmax(7rem, auto);
			column-gap: var(--so-space-lg);
		}
		/* Each row sizes its own end column, so the status and link keep the row's end edge: one line down the list. */
		.schedule__aside {
			grid-column: 3;
			flex-direction: column;
			align-items: flex-end;
			gap: var(--so-space-2xs);
			text-align: end;
		}
	}
	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail (a quarter of the columns by default) and the rows from the next column line, the seam the
	 * story lists, text, questions and forms start on too.
	 */
	@container (min-width: 56rem) {
		.schedule__inner:where(.schedule__inner--rail) {
			--schedule-columns: max(2, var(--so-grid-columns));
			--schedule-rail: round(max(1, min(var(--schedule-columns) - 1, var(--schedule-columns) * var(--schedule-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--schedule-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.schedule__intro {
			grid-column: 1 / span var(--schedule-rail);
		}
		.schedule__body {
			grid-column: calc(var(--schedule-rail) + 1) / -1;
		}
	}

	/* Poster: a line of invitation, the date as wide as the page, and what happens that day in one run under it. */
	.schedule__inner:where(.schedule--layout-poster .schedule__inner) {
		gap: var(--so-space-md);
	}
	.schedule__intro:where(.schedule--layout-poster .schedule__intro) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.schedule__items:where(.schedule--layout-poster .schedule__items) {
		border-block-start: 0;
	}
	.schedule__item:where(.schedule--layout-poster .schedule__item) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block: 0;
		border-block-end: 0;
	}
	.schedule__date:where(.schedule--layout-poster .schedule__date) {
		flex: 1 1 100%;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.schedule__date:where(.schedule--layout-poster.schedule--tone-inverse .schedule__date) {
		color: var(--so-color-on-inverse);
	}
	.schedule__long-date {
		display: block;
		margin-inline-start: -0.04em;
		font-family: var(--so-text-display-family);
		font-size: calc(min(100cqi, var(--so-container-content)) * var(--schedule-date) / 100 / (var(--schedule-letters) * 0.515));
		line-height: 0.98;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.schedule__main:where(.schedule--layout-poster .schedule__main) {
		flex: 1 1 18rem;
	}
	.schedule__title:where(.schedule--layout-poster .schedule__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.schedule__details:where(.schedule--layout-poster .schedule__details) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
</style>
