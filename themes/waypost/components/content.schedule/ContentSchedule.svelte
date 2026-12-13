<script>
	/**
	 * A schedule on a time rail: each day is a heading in a start rail beside its rows, and each row hangs from a
	 * hairline with its time in tabular numerals, the title and details, and the place at the end edge. Rows of the
	 * same day run under one heading in the author's order; a row with no day runs under none. With little room the day
	 * heads the list. A second day can also share its row, or each can introduce a full-width agenda.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A weekend by the river',
		headingLevel = 'h2',
		lead = 'Join us for a river walk on Saturday or try the pottery wheel on Sunday. The rest of the weekend is yours.',
		items,
		actionLabel = '',
		actionLink = null,
		showPlaces = true,
		compact,
		variant_layout = 'rail',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** When the section has no heading the days take its level. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const dayHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const compactRows = $derived(compact ?? (variant_layout === 'agenda'));
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(words(item?.time)) && !has(words(item?.title)) && !has(words(item?.details)) && !(showPlaces && has(words(item?.place)))) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});

	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#if hasIntro || days.length || actionShown || so_editing}
	<section
		class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, compactRows && 'schedule--compact', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['schedule__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['schedule__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['schedule__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if has(days) || actionShown}
				<div class={['schedule__body', days.length % 3 === 0 && 'schedule__body--thirds', so_o?.days]}>
					{#each days as day (day.id)}
						<div class={['schedule__day', !has(day.label) && 'schedule__day--bare', so_o?.dayGroup]}>
							{#if has(day.label)}
								<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
							{/if}
							<ol class="schedule__items" role="list">
								{#each day.items as item (item.id)}
									<li class={['schedule__item', so_o?.item]}>
										<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
										{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
										{#if has(words(item.title))}
											<p class={['schedule__title', so_o?.title]}>
												<SoLink data-so-text={so_text?.('items.title', item.id)} link={item.link} appearance="plain" class="schedule__activity">{item.title}</SoLink>
											</p>
										{/if}
										{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
										{#if showPlaces && has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
									</li>
								{/each}
							</ol>
						</div>
					{/each}
					{#if actionShown}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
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
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--schedule-rule: var(--so-color-border);
		--schedule-muted: var(--so-color-muted);
		--schedule-accent: var(--so-color-brand);
	}
	.schedule:where(.schedule--tone-muted) {
		background: var(--so-color-surface-alt);
		--schedule-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.schedule:where(.schedule--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--schedule-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--schedule-muted: var(--so-color-on-inverse);
		--schedule-accent: var(--so-color-accent);
	}

	.schedule__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: schedule / inline-size;
	}
	.schedule__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.schedule__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--schedule-accent);
	}
	.schedule__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.schedule__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--schedule-muted);
	}

	.schedule__body {
		--schedule-day-split: 4;
		--schedule-time-width: 9;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-2xl);
		min-width: 0;
	}
	/* A day: its heading above its rows on a phone, in a start rail beside them from desktop. */
	.schedule__day {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		align-self: stretch;
	}
	.schedule__day-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.schedule__items {
		container-type: inline-size;
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--schedule-rule);
	}
	/* A row on a phone: the time above, then the title, the details and the place. */
	.schedule__item {
		position: relative;
		min-block-size: 44px;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--schedule-rule);
	}
	.schedule__item:where(.schedule--compact *) {
		padding-block: var(--so-space-xs);
	}
	.schedule__time {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: tabular-nums;
		color: var(--schedule-accent);
	}
	.schedule__title {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.schedule__details {
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--schedule-muted);
	}
	.schedule__place {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--schedule-muted);
	}

	/* A linked activity has only one target. Read the whole row, and
	   follow the title's link from anywhere on the same rule. */
	:where(.schedule__title) :global(.schedule__activity:where([href])) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
		text-underline-offset: 0.2em;
	}
	:where(.schedule__title) :global(.schedule__activity:where([href])::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.schedule__title) :global(.schedule__activity:where(:focus-visible)) {
		outline: none;
	}
	:where(.schedule__title) :global(.schedule__activity:where(:focus-visible)::after) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.schedule__title) :global(.schedule__activity:where([href]:hover)) {
			text-decoration-color: currentColor;
		}
	}

	/* Size the time and place to the list, since it can occupy anything
	   from half of a column layout to the full width of the page. */
	@container (min-width: 26rem) {
		.schedule__item {
			grid-template-columns: minmax(0, min(31%, var(--schedule-time-width) * 1rem)) minmax(0, 1fr);
			grid-template-areas: 'time title' '. details' '. place';
			align-items: baseline;
		}
		.schedule__time {
			grid-area: time;
		}
		.schedule__title {
			grid-area: title;
		}
		.schedule__details {
			grid-area: details;
		}
		.schedule__place {
			grid-area: place;
		}
		.schedule__item:where(.schedule__items:not(:has(.schedule__time)) > *) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'title' 'details' 'place';
		}
	}
	@container (min-width: 42rem) {
		.schedule__item:where(:has(.schedule__place)) {
			grid-template-columns: minmax(0, min(26%, var(--schedule-time-width) * 1rem)) minmax(0, 1fr) minmax(0, 11rem);
			grid-template-areas: 'time title place' '. details place';
		}
		.schedule__item:where(.schedule__items:not(:has(.schedule__time)) > *):where(:has(.schedule__place)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 11rem);
			grid-template-areas: 'title place' 'details place';
		}
		.schedule__place {
			text-align: end;
		}
	}

	.schedule__body:where(.schedule--layout-columns *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter, var(--so-space-lg));
	}
	.schedule__day:where(.schedule--layout-columns *):where(:last-of-type:nth-of-type(odd)),
	:where(.schedule--layout-columns) :global(.schedule__action) {
		grid-column: 1 / -1;
	}
	:where(.schedule--layout-columns) :global(.schedule__action) {
		justify-self: start;
	}
	@container schedule (min-width: 46rem) {
		.schedule__body:where(.schedule--layout-columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.schedule__intro:where(.schedule--layout-columns *):where(:has(.schedule__heading + .schedule__lead)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.schedule__eyebrow:where(.schedule--layout-columns *) {
			grid-column: 1 / -1;
		}
		.schedule__lead:where(.schedule--layout-columns *):where(.schedule__heading + *) {
			align-self: end;
			margin-block-start: 0;
		}
	}
	/* A Friday to Sunday programme fits in one row. Keep a weekend
	   of two days in equal halves even when a button spans the foot. */
	@container schedule (min-width: 65rem) {
		.schedule__body--thirds:where(.schedule--layout-columns *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.schedule__day:where(.schedule--layout-columns .schedule__body--thirds *) {
			grid-column: auto;
		}
	}
	.schedule__body:where(.schedule--layout-agenda *) {
		gap: var(--so-space-lg);
	}
	@media (min-width: 1024px) {
		.schedule__day:where(.schedule--layout-rail *):where(:not(.schedule__day--bare)) {
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-2xl)) * var(--schedule-day-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.schedule__day-heading:where(.schedule--layout-rail *) {
			padding-block-start: var(--so-space-md);
		}
	}

	@media print {
		.schedule__item {
			break-inside: avoid;
		}
		.schedule__day-heading {
			break-after: avoid;
		}
	}
</style>
