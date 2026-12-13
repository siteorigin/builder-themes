<script>
	/**
	 * A timetable set like a ledger: each day's items hang from an ink rule, parted by hairlines, the time in a column of
	 * its own in figures of one width so the hours line up, then a serif title, a sentence and the place in the brand
	 * colour. From desktop up each day's heading sits in the margin beside its items. A button follows the last day.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. Each item's time comes first in it, so it is read before its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'At the practice',
		heading = 'Two days to talk about retirement',
		headingLevel = 'h2',
		lead = 'Bring a question about retirement. Join us on Thursday for a short talk or take a seat with a planner on Saturday morning.',
		zone = '',
		items,
		pinDay = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each day's heading sits one level below a section title, or at its level if it has none, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || has(zone));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	const linked = (label, destination) => has(label) && (has(destination) || so_editing);
	const action = $derived(linked(actionLabel, actionLink));
	// Keep both times in a numeric range in their written order, including Arabic-Indic digits.
	const clock = (time) => /^\s*\p{Nd}+[.:]\p{Nd}+\s*[-–—]\s*\p{Nd}+[.:]\p{Nd}+\s*$/u.test(time);

	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (![item?.time, item?.title, item?.details, item?.place].some((value) => has(words(value))) && !linked(item?.linkLabel, item?.link)) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});
	const empty = $derived(!hasIntro && !days.length && !action);
</script>

<section
	class={[
		'schedule', !empty && 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`,
		pinDay && 'schedule--pinned', so_o?.root, className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['schedule__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(zone)}<p data-so-text={so_text?.('zone')} class={['schedule__zone', so_o?.zone]}>{zone}</p>{/if}
			</div>
		{/if}
		{#if has(days) || action}
			<div class={['schedule__body', so_o?.days]}>
				{#each days as day (day.id)}
					<div class={['schedule__day', so_o?.dayGroup]}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} data-so-text={so_text?.('items.day', day.id)} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<ol class={['schedule__items', day.items.some((row) => has(words(row.time))) && 'schedule__items--timed']} role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									{#if has(words(item.time))}
										<p class={['schedule__time', so_o?.time]}>
											{#if clock(item.time)}
												<bdo dir="ltr" data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdo>
											{:else}
												<bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi>
											{/if}
										</p>
									{/if}
									{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
									{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
									{#if linked(item.linkLabel, item.link)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['schedule__link', so_o?.link]}>{item.linkLabel}</SoLink>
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
	.schedule {
		display: grid;
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		container: programme / inline-size;
		overflow-wrap: anywhere;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.schedule:where([hidden]) {
		display: none;
	}
	:where(.schedule) {
		--schedule-mark: var(--so-color-brand);
		--schedule-rule: var(--so-color-border);
	}
	:where(.schedule--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.schedule--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-muted) {
		--schedule-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--schedule-mark: var(--so-color-accent);
		--schedule-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.schedule__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.schedule__intro {
		max-width: 44rem;
	}
	.schedule__eyebrow {
		color: var(--schedule-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.schedule__eyebrow) + .schedule__heading {
		margin-block-start: var(--so-space-xs);
	}
	.schedule__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.schedule__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.schedule__zone {
		color: var(--schedule-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.schedule__lead:where(:not(:first-child)),
	.schedule__zone:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	.schedule__body {
		--schedule-time: 9;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		justify-items: start;
		gap: var(--so-space-2xl);
	}
	.schedule__day {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-self: stretch;
		gap: var(--so-space-md);
	}
	.schedule__day-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* The rows: an ink rule over the day, a hairline under each item, the time in its own column. */
	.schedule__items {
		container: sessions / inline-size;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-grid-gutter);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--schedule-rule);
	}
	.schedule__time {
		grid-column: 1;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-body-line-height);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.schedule__title {
		grid-column: -2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.schedule__details {
		grid-column: -2;
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.schedule__item) :global(.schedule__link) {
		grid-column: -2;
		justify-self: start;
		min-height: 44px;
		max-width: 100%;
	}
	.schedule__place {
		grid-column: -2;
		color: var(--schedule-mark);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	.schedule__place:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}

	/* A list without times gets the full measure. In a timed list, keep the titles together
	   even where an individual appointment has no time. */
	@container sessions (min-width: 34rem) {
		:where(.schedule__items--timed) .schedule__item {
			grid-template-columns: min(36%, calc(var(--schedule-time) * 1rem)) minmax(0, 1fr);
		}
		.schedule__time {
			grid-row: 1 / span 4;
		}
	}

	/* An undated run, even a single appointment, never has an empty margin. */
	@container programme (min-width: 54rem) {
		:where(.schedule--layout-default) .schedule__day:where(:has(.schedule__day-heading)) {
			--schedule-columns: max(2, var(--so-grid-columns));
			--schedule-span: max(1, round(var(--schedule-columns) / 4, 1));
			grid-template-columns: repeat(var(--schedule-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.schedule--layout-default) .schedule__day-heading {
			grid-column: 1 / span var(--schedule-span);
			align-self: start;
			padding-block-start: var(--so-space-md);
		}
		:where(.schedule--layout-default .schedule__day-heading) + .schedule__items {
			grid-column: calc(var(--schedule-span) + 1) / -1;
		}
		@media screen and (min-height: 36rem) {
			:where(.schedule--layout-default.schedule--pinned) .schedule__day-heading {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-md));
			}
		}
	}
	:where(.schedule--layout-columns) .schedule__body {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	:where(.schedule__body) :global(.schedule__action) {
		grid-column: 1 / -1;
		max-width: 100%;
	}
</style>
