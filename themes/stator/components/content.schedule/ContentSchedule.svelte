<script>
	/**
	 * Schedule, plain: an eyebrow, a heading and supporting copy, then the items in the author's order, each with its
	 * time, title, details and place, grouped under their day, and a button after them. Its tone options are
	 * modifier classes for the theme to design. It keeps the contract and
	 * carries no design: redesign it in the theme's own language.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. Each item's time comes first in it, so it is read before its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Live sessions',
		heading = 'Learn Taskline with the team that builds it',
		headingLevel = 'h2',
		lead = 'Short walkthroughs for teams who are new to Taskline. Each one covers a single part of the product.',
		items,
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

	/** Each day's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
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
</script>

<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="schedule__eyebrow">{eyebrow}</p>{/if}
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
		{#if has(days) || has(actionLabel)}
			<div class={['schedule__body', so_o?.days]}>
				{#each days as day (day.id)}
					<div class={['schedule__day', so_o?.dayGroup]}>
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
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</p>{/if}
								</li>
							{/each}
						</ol>
					</div>
				{/each}
				{#if has(actionLabel)}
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
		padding-block: var(--so-space-section);
	}
	.schedule__inner {
		display: grid;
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
		display: grid;
		row-gap: var(--so-space-2xl);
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
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--schedule-line);
	}
	.schedule__item:where(:first-child) {
		padding-block-start: 0;
		border-block-start: 0;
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
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr) minmax(0, 1fr);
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
	@media (min-width: 1024px) {
		.schedule__day-heading {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			align-self: start;
		}
	}
</style>
