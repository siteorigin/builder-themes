<script>
	/**
	 * Keep the author's running order and group only adjacent days. A day filter shows all
	 * the runs with that label. Print and script-free pages show the whole agenda.
	 */
	import { has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Live sessions',
		heading = 'Learn Taskline with the team that builds it',
		headingLevel = 'h2',
		lead = 'Short walkthroughs for teams who are new to Taskline. Each one covers a single part of the product.',
		zoneNote = '',
		pinDays = true,
		filterLabel = 'Choose a day',
		allLabel = 'All days',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	/** Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(words(item?.time)) && !has(words(item?.title)) && !has(words(item?.details)) && !has(words(item?.place))) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});

	// Deduplicate the choices only. Grouping the agenda itself by name would reorder sessions.
	const filters = $derived.by(() => {
		const labels = new Map();
		for (const day of days) {
			if (day.key && !labels.has(day.key)) labels.set(day.key, day.label);
		}
		return Array.from(labels, ([key, label]) => ({ key, label }));
	});
	const filterable = $derived(variant_layout === 'filter' && filters.length > 1);
	let chosen = $state('');
	const selected = $derived(filterable && filters.some((day) => day.key === chosen) ? chosen : '');
	const filterName = $derived(has(filterLabel) ? filterLabel : 'Choose a day');
	const everything = $derived(has(allLabel) ? allLabel : 'All days');
	const count = $derived(days.reduce((sum, day) => sum + (!selected || day.key === selected ? day.items.length : 0), 0));
	function remember(filter) {
		return rememberSearch(filter, {
			capture: () => ({ day: chosen }),
			restore: (saved) => { chosen = typeof saved.day === 'string' ? saved.day : ''; }
		});
	}
</script>

<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, pinDays && 'schedule--pinned', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['schedule__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['schedule__title-column', so_o?.titleColumn]}>
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
					</div>
				{/if}
				{#if has(lead)}
					<div class={['schedule__lead-column', so_o?.leadColumn]}>
						<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>
					</div>
				{/if}
			</div>
		{/if}
		{#if has(days) || action || has(zoneNote)}
			<div class={['schedule__body', so_o?.days]}>
				{#if has(zoneNote) || filterable}
					<div class={['schedule__tools', !has(zoneNote) && 'schedule__tools--filter']}>
						{#if has(zoneNote)}<p data-so-text={so_text?.('zoneNote')} class={['schedule__note', so_o?.zoneNote]}>{zoneNote}</p>{/if}
						{#if filterable}
							{#if filters.length > 6}
								<label class="schedule__picker" {@attach remember}>
									{filterName}
									<select class="schedule__select" value={selected} onchange={(event) => (chosen = event.currentTarget.value)}>
										<option value="">{everything}</option>
										{#each filters as day (day.key)}
											<option value={day.key}>{day.label}</option>
										{/each}
									</select>
								</label>
							{:else}
								<div class="schedule__filters" role="group" aria-label={filterName} {@attach remember}>
									<button type="button" class="schedule__filter" aria-pressed={!selected} onclick={() => (chosen = '')}>{everything}</button>
									{#each filters as day (day.key)}
										<button type="button" class="schedule__filter" aria-pressed={selected === day.key} onclick={() => (chosen = day.key)}>{day.label}</button>
									{/each}
								</div>
							{/if}
							<p class="so-visually-hidden" role="status">{fill(count === 1 ? text().filterOne : text().filterMany, { count })}</p>
						{/if}
					</div>
				{/if}
				{#each days as day (day.id)}
					<div class={['schedule__day', selected && selected !== day.key && 'so-state-off', so_o?.dayGroup]}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<ol class="schedule__items" role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
									{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
									{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
									{#if has(words(item.details))}
										<div class="schedule__details-cell">
											<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>
										</div>
									{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
									{#if linked(item)}
										<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['schedule__link', so_o?.sessionLink]}>{item.linkLabel}</SoLink>
									{/if}
								</li>
							{/each}
						</ol>
					</div>
				{/each}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a running order as ruled rows. Each day hangs from a strong rule with its name in a rail at the start; the
	 * rows beside it read time, title and place on shared columns, the time first and set in mono tabular figures.
	 */
	:where(.schedule) {
		--schedule-muted: var(--so-color-muted);
		--schedule-line: var(--so-color-border);
		--schedule-mark: var(--so-color-brand);
		--schedule-rule: var(--so-color-text);
	}
	:where(.schedule--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--schedule-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.schedule--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--schedule-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--schedule-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--schedule-mark: var(--so-color-accent);
		--schedule-rule: var(--so-color-on-inverse);
	}

	.schedule {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.schedule__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.schedule__intro {
		--schedule-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.schedule__title-column,
	.schedule__lead-column {
		display: contents;
	}
	.schedule__eyebrow {
		color: var(--schedule-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.schedule__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.schedule__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--schedule-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.schedule__intro {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--schedule-title-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.schedule__eyebrow {
			grid-column: 1 / -1;
		}
		.schedule__title-column,
		.schedule__lead-column {
			display: flow-root;
			min-width: 0;
		}
		.schedule__title-column {
			grid-column: 1;
		}
		.schedule__lead-column {
			grid-column: 2;
			align-self: end;
		}
		.schedule__lead {
			margin-block-start: 0;
		}
	}

	.schedule__body {
		--schedule-day-split: 3;
		--schedule-spacing: 100;
		--schedule-inset: calc(var(--so-space-md) * var(--schedule-spacing) / 100);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
	}
	.schedule__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.schedule__tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	.schedule__tools:where(:not(:last-child)) {
		margin-block-end: calc(var(--so-space-2xl) * -0.5);
	}
	.schedule__note {
		max-width: min(100%, 44em);
		color: var(--schedule-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.schedule__filters {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		max-width: 100%;
	}
	@media (min-width: 768px) {
		:where(.schedule__note) + .schedule__filters {
			flex-grow: 1;
			justify-content: flex-end;
		}
	}
	.schedule__filter {
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
		padding: var(--so-space-xs) 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: var(--schedule-muted);
		font: inherit;
		font-weight: var(--so-text-h3-weight);
		text-align: start;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.schedule__filter:where([aria-pressed='true']) {
		color: var(--schedule-mark);
		border-block-end-color: currentColor;
	}
	@media (hover: hover) {
		.schedule__filter:where(:hover) { color: inherit; }
	}
	.schedule__picker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		max-width: 100%;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h3-weight);
	}
	.schedule__select {
		min-width: 0;
		min-height: 44px;
		max-width: min(100%, 24em);
		padding-inline: var(--so-space-md);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-md);
		font: inherit;
		color: var(--so-color-text);
		background: var(--so-color-surface);
	}
	:where(:global(:root:not(.so-js))) .schedule__tools--filter,
	:where(:global(:root:not(.so-js))) .schedule__filters,
	:where(:global(:root:not(.so-js))) .schedule__picker {
		display: none;
	}
	@media print {
		.schedule__tools--filter, .schedule__filters, .schedule__picker { display: none; }
		.schedule__item { break-inside: avoid; }
	}
	@media (forced-colors: active) {
		.schedule__filter:where([aria-pressed='true']) { text-decoration: underline; }
	}

	.schedule__day {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--schedule-rule);
	}
	.schedule__day-heading {
		color: var(--schedule-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.schedule__items {
		min-width: 0;
	}
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		padding-block: var(--schedule-inset);
		border-block-start: 1px solid var(--schedule-line);
	}
	.schedule__item:where(:first-child) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.schedule__item) :global(.schedule__link) {
		max-width: 100%;
		min-height: 44px;
		justify-self: start;
		white-space: normal;
		text-align: start;
	}
	.schedule__time {
		color: var(--schedule-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.schedule__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.schedule__details {
		max-width: 34em;
		color: var(--schedule-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.schedule__place {
		color: var(--schedule-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.schedule__body) > :global(.schedule__action) {
		justify-self: start;
	}

	/* Tablet and up: the day's name in a rail, the rows on three columns. */
	@media (min-width: 768px) {
		.schedule__day {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--schedule-day-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.schedule__item {
			grid-template-columns: minmax(0, 1.4fr) minmax(0, 3fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.schedule__time {
			grid-column: 1;
			grid-row: 1;
		}
		.schedule__title {
			grid-column: 2;
			grid-row: 1;
		}
		.schedule__details-cell {
			grid-column: 2;
			grid-row: 2;
		}
		:where(.schedule__item) :global(.schedule__link) {
			grid-column: 2;
		}
		:where(.schedule__day:not(:has(.schedule__place))) .schedule__item {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		}
		.schedule__place {
			grid-column: 3;
			grid-row: 1;
			text-align: end;
		}
	}
	/* Without a day's name the rows take the whole width. */
	@media (min-width: 768px) {
		.schedule__day:where(:not(:has(.schedule__day-heading))) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* From desktop the rail's heading holds its place while a long day scrolls past. */
	@media (min-width: 1024px) and (min-height: 640px) {
		:where(.schedule--pinned) .schedule__day-heading {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			align-self: start;
		}
	}
	/* At narrower day widths move the location below the title. Leave a time range intact. */
	.schedule__items {
		container-type: inline-size;
	}
	@media (min-width: 768px) {
		@container (max-width: 38rem) {
			.schedule__item {
				grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			}
			.schedule__place {
				grid-column: 2;
				grid-row: auto;
				text-align: start;
			}
		}
	}
</style>
