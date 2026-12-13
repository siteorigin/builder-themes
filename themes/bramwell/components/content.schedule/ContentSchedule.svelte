<script>
	/**
	 * The strong move: a ruled timetable. The intro sits in a start rail and the days hang from one strong rule in the
	 * wide column, each day a heading over hairline rows of time, title with its details, and place, with the figures
	 * set in tabular numerals so the times line up. At phone width every row stacks: time, title, details, place.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. Each item's time comes first in it, so it is read before its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Workshop',
		heading = 'A planning day with Northline',
		headingLevel = 'h2',
		lead = 'A single day for owners and their managers. We send the agenda in advance and a written summary afterwards.',
		items,
		timeNote = '',
		pinHeading = false,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'rail',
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
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. An item with no words of its
	 * own shows nothing.
	 */
	const hasPlace = $derived(Array.isArray(items) && items.some((item) => has(words(item?.place))));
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

{#if hasIntro || has(days) || hasAction || so_editing}
<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, (!hasIntro || variant_layout === 'full') && 'schedule--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['schedule__intro', pinHeading && variant_layout === 'rail' && 'schedule__intro--pinned', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['schedule__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || hasAction}
			<div class={['schedule__body', so_o?.list]}>
				{#if has(days) && has(timeNote)}<p data-so-text={so_text?.('timeNote')} class={['schedule__note', so_o?.timeNote]}>{timeNote}</p>{/if}
				{#each days as day (day.id)}
					<div class="schedule__day">
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<ol class={['schedule__items', hasPlace && 'schedule__items--place']} role="list">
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
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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

	.schedule {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}

	/* The Container part: the intro rail beside the timetable from desktop up. */
	.schedule__inner {
		--schedule-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.schedule--tone-inverse) .schedule__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.schedule__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.schedule__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__lead {
		color: inherit;
	}

	/* The timetable hangs from one strong rule. */
	.schedule__body {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	.schedule__day {
		width: 100%;
	}
	.schedule__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__note {
		color: inherit;
	}
	.schedule__day-heading {
		padding-block-end: var(--so-space-xs);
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
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	/* A timetable with no day heading already has the strong rule directly above it. */
	:where(.schedule__day:first-child) .schedule__items:where(:only-child) {
		border-block-start: 0;
	}
	.schedule__body:where(:has(> .schedule__day:first-child > .schedule__items:only-child)) {
		padding-block-start: 0;
	}

	/* A row: phone, one column in order: time, title, details, place. */
	.schedule__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.schedule__time {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.schedule__title {
		font-weight: var(--so-text-h3-weight);
	}
	.schedule__details {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	.schedule__place {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__details,
	:where(.schedule--tone-inverse) .schedule__place {
		color: inherit;
	}
	:where(.schedule__body) :global(.schedule__action) {
		min-height: 44px;
	}

	/* When the timetable has room, leave a fixed column for times. On an intermediate
	   width the venue stays with the details so the title still has a reading measure. */
	@container (min-width: 30rem) {
		.schedule__item {
			grid-template-columns: 8.5rem minmax(0, 1fr);
			grid-template-areas:
				'time title'
				'time details';
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
		.schedule__time {
			grid-area: time;
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		.schedule__title {
			grid-area: title;
		}
		.schedule__details {
			grid-area: details;
		}
		:where(.schedule__items--place) .schedule__item {
			grid-template-areas:
				'time title'
				'time details'
				'time place';
		}
		.schedule__place {
			grid-area: place;
		}
	}
	@container (min-width: 38rem) {
		:where(.schedule__items--place) .schedule__item {
			grid-template-columns: 8.5rem minmax(0, 1fr) 10rem;
			grid-template-areas:
				'time title place'
				'time details place';
		}
		.schedule__place {
			grid-row: 1 / span 2;
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
	}

	/* From desktop the intro is a rail beside the timetable, taking its share of twelve. */
	@media (min-width: 1024px) {
		.schedule__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--schedule-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.schedule--bare) .schedule__inner {
			display: flex;
			align-items: stretch;
		}
		.schedule__heading {
			max-width: none;
		}
		.schedule__intro--pinned {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		.schedule__body {
			grid-column: 2;
		}
	}
	@media print {
		.schedule__intro--pinned {
			position: static;
		}
		.schedule__day-heading {
			break-after: avoid;
		}
	}
</style>
