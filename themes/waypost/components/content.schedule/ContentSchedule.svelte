<script>
	/**
	 * A schedule on a time rail: each day is a heading in a start rail beside its rows, and each row hangs from a
	 * hairline with its time in tabular numerals, the title and details, and the place at the end edge. Rows of the
	 * same day run under one heading in the author's order; a row with no day runs under none. Below desktop the day
	 * stands above its rows and a row's time stands above its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A weekend at Alder House',
		headingLevel = 'h2',
		lead = 'The shape of a typical Saturday and Sunday: guided, optional and unhurried. Times are illustrative.',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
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

	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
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
		{#if has(days) || actionShown}
			<div class={['schedule__body', so_o?.days]}>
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
									{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
									{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class="schedule__details">{item.details}</p>{/if}
									{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</p>{/if}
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

<style>
	.schedule {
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
		--schedule-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--schedule-accent: var(--so-color-accent);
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
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--schedule-rule);
	}
	/* A row on a phone: the time above, then the title, the details and the place. */
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--schedule-rule);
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

	@media (min-width: 768px) {
		.schedule__item {
			grid-template-columns: 9rem minmax(0, 1fr) minmax(0, 11rem);
			grid-template-areas: 'time title place' '. details place';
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
			text-align: end;
		}
	}
	@media (min-width: 1024px) {
		.schedule__day {
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-2xl)) * var(--schedule-day-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.schedule__day--bare {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The day heading sits at the top of its rail, level with the first rule. */
		.schedule__day-heading {
			padding-block-start: var(--so-space-md);
		}
	}
</style>
