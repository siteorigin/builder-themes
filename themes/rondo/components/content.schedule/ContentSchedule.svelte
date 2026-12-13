<script>
	/**
	 * Schedule: an event's running order as a ruled timetable. Each day opens on a heavy rule with its name at the start (from
	 * desktop its rows step in to the fifth column), and each item is a hairline row: its time in a narrow rail, then its
	 * title in display type, its details and its place. Items that name no day run under no heading. The time stays beside its item
	 * on a phone too, in a narrower rail.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open studio',
		heading = 'The day, hour by hour',
		headingLevel = 'h2',
		lead = 'A weekend of short talks, portfolio browsing and free fifteen-minute reviews with a designer. Come for an hour or stay all day.',
		items = [],
		pinDays = false,
		variant_layout = 'default',
		so_editing = false,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (so_editing === true || has(actionLink)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each day's heading sits one level below the section's (Heading 6 at most); with no heading shown, they take the
	 * level it would have had, so the page's outline skips none.
	 */
	const dayHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value != null && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(words(item?.time)) && !has(words(item?.title)) && !has(words(item?.details)) && !has(words(item?.place)) && !has(words(item?.speaker))) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});
</script>

<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, pinDays && 'schedule--pinned', so_o?.root, className]}
	hidden={!hasIntro && !days.length && !action && so_editing !== true}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="schedule__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || has(actionLabel)}
			<div hidden={!days.length && !action} class={['schedule__body', so_o?.days]}>
				{#each days as day (day.id)}
					<div class="schedule__day">
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<!-- Each item's time comes first in it, so a screen reader reads the time, then the title it belongs to. -->
						<ol class={['schedule__items', !day.items.some((item) => has(words(item.time))) && 'schedule__items--untimed']} role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
									{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi dir={/^\p{Nd}/u.test(words(item.time)) ? 'ltr' : 'auto'} data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
									<div class="schedule__text">
										{#if has(words(item.title))}
											<p class={['schedule__title', so_o?.title]}>
												<SoLink appearance="plain" link={item.link} class="schedule__link">
													<span data-so-text={so_text?.('items.title', item.id)} class="schedule__name">{item.title}</span>
												</SoLink>
											</p>
										{/if}
										{#if has(words(item.speaker))}
											<p data-so-text={so_text?.('items.speaker', item.id)} class={['schedule__speaker', so_o?.speaker]}>{item.speaker}</p>
										{/if}
										{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
										{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
									</div>
								</li>
							{/each}
						</ol>
					</div>
				{/each}
				<!-- The button alone, with nothing around it: one with nowhere to go renders nothing and leaves no gap. -->
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.schedule {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.schedule:where(.schedule--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.schedule:where(.schedule--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.schedule__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.schedule__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.schedule__eyebrow {
		display: inline-flex;
		align-items: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.schedule__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.schedule__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__lead {
		color: var(--so-color-on-inverse);
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@media (min-width: 1024px) {
		.schedule__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-xs);
		}
		.schedule__eyebrow,
		.schedule__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.schedule__heading {
			max-width: none;
		}
		.schedule__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-sm);
		}
	}

	/* A ruled timetable: each day opens on a heavy rule, each item is a hairline row of a time and its title. */
	.schedule__body {
		--schedule-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
	}
	.schedule__day {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.schedule__day-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* The times share one rail at the start, as wide as a range like 10:30–11:15 needs on a phone; a longer one
	   wraps inside it rather than pushing its item along. */
	.schedule__items {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, min(33%, 6rem)) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.schedule__item:where(:last-child) {
		border-block-end: 0;
	}
	.schedule__time {
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.schedule__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		/* Always beside the rail, so an item with no time, or with its time hidden, keeps its place. */
		grid-column: 2;
	}
	.schedule__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	:where(.schedule__title) :global(a:where(.schedule__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		color: inherit;
	}
	:where(:global(a.schedule__link)) .schedule__name {
		text-decoration: underline;
		text-decoration-thickness: 0.055em;
		text-underline-offset: 0.14em;
	}
	@media (hover: hover) {
		:where(:global(a.schedule__link:hover)) .schedule__name {
			text-decoration-thickness: 0.11em;
		}
	}
	:where(:global(a.schedule__link:focus-visible)) .schedule__name {
		text-decoration-thickness: 0.11em;
	}
	.schedule__speaker {
		font-weight: var(--so-text-h3-weight);
		overflow-wrap: anywhere;
	}
	.schedule__details {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	.schedule__place {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.schedule--tone-inverse) .schedule__details,
	:where(.schedule--tone-inverse) .schedule__place {
		color: var(--so-color-on-inverse);
	}

	:where(.schedule__body) :global(.schedule__action) {
		align-self: flex-start;
	}

	@media screen and (min-width: 768px) {
		.schedule__item {
			grid-template-columns: minmax(0, 9rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
	}

	/* From desktop a day's heading hangs at the start and its rows step in to the fifth column. */
	@media screen and (min-width: 1024px) {
		.schedule__day {
			--schedule-columns: max(2, var(--so-grid-columns));
			--schedule-line: calc(round(max(1, min(var(--schedule-columns) - 1, var(--schedule-columns) * var(--schedule-split) / 12)), 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--schedule-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--schedule-columns));
			align-items: start;
		}
		.schedule__day-heading {
			grid-column: 1 / var(--schedule-line);
		}
		.schedule__items {
			grid-column: var(--schedule-line) / -1;
		}
		.schedule__items:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	.schedule__text:where(.schedule__items--untimed *) {
		grid-column: 1 / -1;
	}
	/* In a compact programme each day still starts at a heavy rule. Times and places stay legible. */
	:where(.schedule--layout-compact) .schedule__item {
		padding-block: var(--so-space-sm);
	}
	:where(.schedule--layout-compact) .schedule__title {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.schedule--layout-compact) .schedule__time {
		padding-block-start: 0;
	}
	/* Let a long workshop name run across the sheet, then break the event into rows below it. */
	:where(.schedule--layout-programme) .schedule__day-heading {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		margin-block-end: var(--so-space-lg);
	}
	:where(.schedule--layout-programme) .schedule__time {
		color: var(--so-color-brand);
	}
	:where(.schedule--layout-programme.schedule--tone-inverse) .schedule__time {
		color: var(--so-color-accent);
	}
	@media screen and (min-width: 1024px) {
		:where(.schedule--pinned:not(.schedule--layout-programme)) .schedule__day-heading {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.schedule--layout-programme) .schedule__day-heading,
		:where(.schedule--layout-programme) .schedule__items {
			grid-column: 1 / -1;
		}
		:where(.schedule--layout-programme) .schedule__item {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}
		:where(.schedule--layout-programme) .schedule__time {
			font-size: var(--so-text-h3-size);
		}
	}
	.schedule:where([hidden]),
	.schedule__body:where([hidden]) {
		display: none;
	}
	@media (max-width: 479.98px) {
		:where(.schedule__body) :global(.schedule__action) {
			width: 100%;
		}
	}

	/* Printed, a day's heading stays with its first items and an item is never split over two sheets. */
	@media print {
		.schedule__day-heading {
			break-after: avoid;
		}
		.schedule__item {
			break-inside: avoid;
		}
	}
</style>
