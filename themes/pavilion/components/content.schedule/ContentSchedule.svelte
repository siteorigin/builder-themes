<script>
	/**
	 * Schedule: the agenda. Each day is one ruled panel under its heading; each row is a time column (tabular numerals),
	 * the title with its details, and the place at the end. On a phone a row collapses to reading order (time, title,
	 * place, details): there is never a multi-track matrix. A day's heading is free text, so it carries no date chip.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. Each item's time comes first in it, so it is read before its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Schedule',
		headingLevel = 'h2',
		lead = 'A sentence on what the schedule covers and where it happens.',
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
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || has(actionLabel)}
			<div class="schedule__body">
				{#each days as day (day.id)}
					<div class={['schedule__day', so_o?.panel]}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<ol class="schedule__items" role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
									{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
									{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
									{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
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
	}
	:where(.schedule--tone-inverse) {
		--schedule-rule: color-mix(in srgb, currentColor 16%, transparent);
		--schedule-panel: color-mix(in srgb, currentColor 6%, transparent);
	}
	.schedule {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.schedule__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.schedule__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 40rem;
	}
	.schedule__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
	}

	.schedule__body {
		display: grid;
		gap: var(--so-space-lg);
		justify-items: start;
	}
	/* Each day is a ruled panel: its heading as the header row, then one row per session. */
	.schedule__day {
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
	}
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding: var(--so-space-md);
	}
	.schedule__item:where(:not(:first-child)) {
		border-block-start: 1px solid var(--schedule-rule);
	}
	.schedule__time {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.schedule__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.schedule__place,
	.schedule__details {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.schedule__details {
		max-width: 38em;
		margin-block-start: var(--so-space-2xs);
	}
	:where(.schedule--tone-default, .schedule--tone-muted) :is(.schedule__place, .schedule__details) {
		color: var(--so-color-muted);
	}

	/* Tablet and up: time, then title with its details, then the place at the end of the row. */
	@media (min-width: 768px) {
		.schedule__day-heading {
			padding-inline: var(--so-space-lg);
		}
		.schedule__item {
			grid-template-columns: 8.5rem minmax(0, 1fr) minmax(0, 12rem);
			column-gap: var(--so-space-lg);
			padding-inline: var(--so-space-lg);
			align-items: baseline;
		}
		.schedule__time {
			grid-column: 1;
			grid-row: 1;
			font-size: var(--so-text-body-size);
		}
		.schedule__title {
			grid-column: 2;
			grid-row: 1;
		}
		.schedule__place {
			grid-column: 3;
			grid-row: 1;
			text-align: end;
		}
		.schedule__details {
			grid-column: 2;
			grid-row: 2;
		}
	}
</style>
