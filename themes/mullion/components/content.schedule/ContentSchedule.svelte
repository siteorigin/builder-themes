<script>
	/**
	 * Schedule: each day hangs from one firm rule, its name in a rail at the start from desktop up and its items beside
	 * it in ruled rows: the time in the quiet ink (tabular figures), the title with its details under it, the place at the
	 * end. Items that name no day run under no heading.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open studio',
		heading = 'Open studio weekend',
		headingLevel = 'h2',
		lead = 'Watch a print come off the press or bring your portfolio to the back room. Take a seat for the talks when you arrive.',
		items,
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const dayHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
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
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_editing && 'schedule--editing', so_o?.root, className]}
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
									{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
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
	.schedule {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--schedule-quiet: var(--so-color-muted);
		--schedule-line: var(--so-color-border);
		--schedule-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.schedule:where(.schedule--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.schedule:where(.schedule--tone-inverse) {
		--schedule-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--schedule-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--schedule-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.schedule:where(:not(.schedule--editing):not(:has(.schedule__intro, .schedule__day, :global(.schedule__action)))),
	.schedule__body:where(:not(:has(> :global(*)))) {
		display: none;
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
		min-width: 0;
	}
	.schedule__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--schedule-quiet);
	}
	.schedule__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.schedule__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--schedule-quiet);
	}

	/* The Day label width: how many twelfths a day's name takes beside its items. */
	.schedule__body {
		--schedule-day-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.schedule__day {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.schedule__day-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* Each day hangs from one firm rule; its rows are hairlines. */
	.schedule__items {
		container: programme / inline-size;
		min-width: 0;
		border-block-start: 1px solid var(--schedule-rule);
	}
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--schedule-line);
	}
	.schedule__item:where(:last-child) {
		border-block-end: 0;
	}
	.schedule__time {
		font-variant-numeric: tabular-nums;
		color: var(--schedule-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.schedule__title {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.schedule__details {
		max-width: 38em;
		color: var(--schedule-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.schedule__place {
		color: var(--schedule-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.schedule) :global(.schedule__action) {
		align-self: flex-start;
		max-width: 100%;
	}

	/* Measure what the day leaves the programme. A narrow list sets the place under the
	   title instead of squeezing the event into the space between two fixed columns. */
	@container programme (min-width: 22rem) {
		.schedule__item {
			grid-template-columns: minmax(0, 7rem) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
		.schedule__time {
			grid-area: 1 / 1;
		}
		.schedule__title,
		.schedule__details,
		.schedule__place {
			grid-column: 2;
		}
		:where(.schedule__items:not(:has(.schedule__time))) .schedule__item {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.schedule__items:not(:has(.schedule__time))) .schedule__title,
		:where(.schedule__items:not(:has(.schedule__time))) .schedule__details,
		:where(.schedule__items:not(:has(.schedule__time))) .schedule__place {
			grid-column: 1;
		}
	}
	@container programme (min-width: 36rem) {
		:where(.schedule__items:has(.schedule__time)) .schedule__item {
			grid-template-columns: 9rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.schedule__items:has(.schedule__time):has(.schedule__place)) .schedule__item {
			grid-template-columns: 9rem minmax(0, 1fr) minmax(0, 10rem);
		}
		:where(.schedule__items:has(.schedule__time)) .schedule__place {
			grid-area: 1 / 3 / span 2;
		}
	}
	@media (min-width: 1024px) {
		/* The day's name in a rail at the start, its rows beside it. */
		:where(.schedule--layout-default) .schedule__day {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
		}
		:where(.schedule--layout-default) .schedule__day-heading {
			flex: var(--schedule-day-split) 1 0;
			min-width: 0;
		}
		:where(.schedule--layout-default) .schedule__items {
			flex: calc(12 - var(--schedule-day-split)) 1 0;
		}
		:where(.schedule__day:not(:has(.schedule__day-heading))) .schedule__items {
			flex: 1 1 auto;
		}
	}
</style>
