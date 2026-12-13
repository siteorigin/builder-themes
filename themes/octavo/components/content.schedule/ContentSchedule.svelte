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
	 * YYYY-MM-DD. Calendar days are read in UTC so the date never moves with a visitor’s time zone.
	 */
	import { has, isDate } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Appearances',
		headingLevel = 'h2',
		lead = 'Readings, talks and signings, listed as they are confirmed.',
		items,
		showYear = true,
		showWeekday = false,
		hidePast = false,
		emptyText = '',
		upcomingLabel = 'Upcoming',
		pastLabel = 'Past',
		soldOutLabel = 'Sold out',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'rows',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => ((typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	const language = visitorLanguage();
	const poster = $derived(variant_layout === 'poster');

	function format(options) {
		const parts = { ...options, timeZone: 'UTC', calendar: 'gregory' };
		try {
			return new Intl.DateTimeFormat(language(), parts);
		} catch {
			return new Intl.DateTimeFormat('en', parts);
		}
	}

	const month = $derived(format({ month: 'short' }));
	const day = $derived(format({ day: 'numeric' }));
	const weekday = $derived(format({ weekday: poster ? 'long' : 'short' }));
	const year = $derived(format({ year: 'numeric' }));
	const full = $derived(format({ month: 'long', day: 'numeric' }));

	function stamp(item) {
		const date = words(item?.date).slice(0, 10);
		if (!isDate(date)) return null;
		const at = new Date(date + 'T00:00:00Z');
		return {
			date,
			month: month.format(at),
			day: day.format(at),
			weekday: showWeekday ? weekday.format(at) : '',
			year: showYear ? year.format(at) : '',
			line: poster ? full.format(at) : ''
		};
	}

	/**
	 * An estimate by letter count sets the date for print and first paint. A long month in
	 * a wide face may need less type. Once the face has loaded, cap the size by its actual
	 * advance in ems. The container still sets the size as the page grows or narrows.
	 */
	function estimate(line) {
		// For Latin names the width of a digit in the page’s own face is a closer guide.
		if (/^[\p{Script=Latin}\p{Number}\p{Punctuation}\s]+$/u.test(line)) return undefined;
		const wide = /[\p{Script=Han}\p{Script=Hangul}]/u;
		return [...line].reduce((ems, letter) => ems + (wide.test(letter) ? 1.08 : 0.65), 0);
	}

	function fitDate(node, line) {
		const measure = () => {
			if (!node.isConnected) return;
			const pen = document.createElement('canvas').getContext('2d');
			if (!pen) return;
			const style = getComputedStyle(node);
			pen.font = style.fontWeight + ' 100px ' + style.fontFamily;
			const tracking = (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize);
			// Combining marks are not separate tracked characters.
			const spaced = /\p{Mark}/u.test(line) ? 0 : [...line].length;
			const width = pen.measureText(line).width / 100 + tracking * spaced;
			if (width > 0) node.style.setProperty('--schedule-width', String(width * 1.03));
		};
		document.fonts.ready.then(measure);
		document.fonts.addEventListener('loadingdone', measure);
		return {
			update(next) {
				line = next;
				measure();
			},
			destroy() {
				document.fonts.removeEventListener('loadingdone', measure);
			}
		};
	}

	/** The words of an item's status, or '' for none. They are structural text: a row never says it by colour alone. */
	const statusOf = (item) => ({ upcoming: words(upcomingLabel), past: words(pastLabel), 'sold-out': words(soldOutLabel) })[item?.status] ?? '';
	const worded = (item) => has(words(item?.time)) || has(words(item?.title)) || has(words(item?.details)) || has(words(item?.place)) || isDate(words(item?.date).slice(0, 10));
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!worded(item) || (hidePast && item.status === 'past')) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#if hasIntro || days.length || has(emptyText) || action || so_editing}
	<section
		class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['schedule__inner', hasIntro && (days.length || has(emptyText) || action) && !poster && 'schedule__inner--rail', so_o?.container]}>
			{#if hasIntro}
				<div class={['schedule__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['schedule__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if days.length || has(emptyText) || action}
				<div class={['schedule__body', so_o?.body]}>
					{#if !days.length && has(emptyText)}
						<p data-so-text={so_text?.('emptyText')} class={['schedule__empty', so_o?.empty]}>{emptyText}</p>
					{/if}
					{#each days as day (day.id)}
						<div class={['schedule__day', so_o?.dayGroup]}>
							{#if has(day.label)}
								<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
							{/if}
							<ol class="schedule__items" role="list">
								{#each day.items as item (item.id)}
									{@const when = stamp(item)}
									{@const status = statusOf(item)}
									{@const linked = has(words(item.linkLabel)) && (has(item.link) || so_editing)}
									<li class={['schedule__item', item.status === 'past' && 'schedule__item--past', item.status === 'sold-out' && 'schedule__item--sold-out', so_o?.item]}>
										{#if when && poster}
											<!-- Its letters set its size, so a long month and a short one both run the page's width. -->
											{@const line = when.line}
											<p class={['schedule__date', so_o?.date]} style:--schedule-letters={[...line].length} style:--schedule-estimate={estimate(line)}>
												<time datetime={when.date}>
													<span class="schedule__long-date" use:fitDate={line}>{line}</span>
													{#if showWeekday || showYear}
														<span class="schedule__context">{[when.weekday, when.year].filter(Boolean).join(' · ')}</span>
													{/if}
												</time>
											</p>
										{:else if when}
											<p class={['schedule__date', so_o?.date]}>
												<time class="schedule__stamp" datetime={when.date}>
													<span class="schedule__month">{when.month}</span>
													<span class="schedule__day-number">{when.day}</span>
													{#if showYear}<span class="schedule__year">{when.year}</span>{/if}
													{#if showWeekday}<span class="schedule__weekday">{when.weekday}</span>{/if}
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
													{#if has(words(item.place))}<span data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</span>{/if}
													{#if when && has(words(item.time))}<span class={['schedule__time', 'schedule__time--meta', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></span>{/if}
												</p>
											{/if}
											{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.itemDetails]}>{item.details}</p>{/if}
										</div>
										{#if has(status) || linked}
											<div class="schedule__aside">
												{#if has(status)}<p class={['schedule__status', so_o?.status]}>{status}</p>{/if}
												{#if linked}
													<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['schedule__link', so_o?.link]}>{item.linkLabel}</SoLink>
												{/if}
											</div>
										{/if}
									</li>
								{/each}
							</ol>
						</div>
					{/each}
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.schedule {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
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
	.schedule__weekday,
	.schedule__year {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__month,
	:where(.schedule--tone-inverse) .schedule__weekday,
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
		gap: var(--so-space-sm) var(--so-space-lg);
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
		max-inline-size: 100%;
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
			grid-template-columns: 5.5rem minmax(0, 1fr) fit-content(33%);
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
		gap: var(--so-space-lg);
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
		font-family: var(--so-text-display-family);
		font-weight: var(--so-text-display-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.schedule__date:where(.schedule--layout-poster.schedule--tone-inverse .schedule__date) {
		color: var(--so-color-on-inverse);
	}
	.schedule__long-date {
		display: block;
		--schedule-unit: 0.65;
		--schedule-latin: calc(var(--schedule-letters) * var(--schedule-unit));
		--schedule-line: min(100cqi, var(--so-container-content));
		font-family: var(--so-text-display-family);
		font-size: clamp(
			var(--so-text-h3-size),
			min(
				var(--schedule-line) * var(--schedule-date) / 100 / (var(--schedule-letters) * 0.515),
				var(--schedule-line) / var(--schedule-width, var(--schedule-estimate, var(--schedule-latin)))
			),
			38cqi
		);
		line-height: 0.98;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums;
		text-wrap: balance;
	}
	@supports (width: calc(1px / 1px * 1px)) {
		.schedule__long-date {
			--schedule-unit: clamp(0.48, 1ch / 1em, 0.65);
		}
	}
	.schedule__context {
		display: block;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.schedule--layout-poster) .schedule__item:where(:not(:first-child)) {
		border-block-start: 1px solid currentColor;
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-lg);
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
