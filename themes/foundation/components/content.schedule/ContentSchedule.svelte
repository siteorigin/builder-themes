<script>
	/**
	 * Schedule: an event's running order. Each item is a row of its time, set in a narrow rail at the start, and its
	 * title, details and place beside it, hung on one hairline with a dot per item. Items that name a day are grouped
	 * under it as a heading, so a weekend reads as Saturday then Sunday in one section. The time stays beside its item
	 * on a phone too, in a narrower rail.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open studio',
		heading = 'The weekend, hour by hour',
		headingLevel = 'h2',
		lead = 'Two days of short talks, sample browsing and free fifteen-minute sessions with a designer. Come for an hour or stay all day.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each day's heading sits one level below the section's (Heading 6 at most), so the page's outline skips none. */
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['schedule__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['schedule__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || has(actionLabel)}
			<div class={['schedule__body', so_o?.body]}>
				{#each days as day (day.id)}
					<div class="schedule__day">
						{#if has(day.label)}
							<svelte:element this={dayHeading} class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<!-- Each item's time comes first in it, so a screen reader reads the time, then the title it belongs to. -->
						<ol class="schedule__items" role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
									{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
									<div class="schedule__text">
										{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
										{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class="schedule__details">{item.details}</p>{/if}
										{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</p>{/if}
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
		max-width: 760px;
	}
	.schedule__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.schedule--tone-inverse) .schedule__eyebrow {
		color: var(--so-color-accent);
	}
	.schedule__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.schedule__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.schedule--tone-inverse) .schedule__lead {
		color: var(--so-color-on-inverse);
	}

	.schedule__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
		max-width: 52rem;
	}
	.schedule__day {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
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
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 6.5em) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		min-width: 0;
	}
	.schedule__time {
		padding-block: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	/* The running order's line: a hairline down the items with a dot at each one's first line. The line is the item's,
	   at the start of the text's column and the item's full height, so padding given to the Items part lengthens it
	   rather than breaking it; it is drawn before the text, so the dot's ring sits over it. */
	.schedule__item::before {
		content: '';
		position: absolute;
		grid-column: 2;
		inset-block: 0;
		inset-inline-start: 0;
		width: 1px;
		background: var(--so-color-border);
	}
	:where(.schedule--tone-inverse) .schedule__item::before {
		background: color-mix(in srgb, currentColor 30%, transparent);
	}
	.schedule__text {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		/* Always beside the rail, so an item with no time, or with its time hidden, keeps its place on the line. */
		grid-column: 2;
		padding-block: var(--so-space-md);
		padding-inline-start: calc(var(--so-space-lg) + 1px);
		/* Its line is the title's, so the dot below sits on the title's first line. */
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.schedule__text::before {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-md) + 0.5lh - 4px);
		inset-inline-start: -4px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--so-color-brand);
		box-shadow: 0 0 0 3px var(--so-color-background);
	}
	:where(.schedule--tone-muted) .schedule__text::before {
		box-shadow: 0 0 0 3px var(--so-color-surface-alt);
	}
	:where(.schedule--tone-inverse) .schedule__text::before {
		background: var(--so-color-accent);
		box-shadow: 0 0 0 3px var(--so-color-inverse);
	}
	.schedule__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		overflow-wrap: anywhere;
	}
	.schedule__details {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	.schedule__place {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.schedule--tone-inverse) .schedule__details {
		color: var(--so-color-on-inverse);
	}
	:where(.schedule--tone-inverse) .schedule__place {
		color: var(--so-color-on-inverse);
	}

	:where(.schedule__body) :global(.schedule__action) {
		align-self: flex-start;
	}

	@media screen and (min-width: 768px) {
		.schedule__item {
			grid-template-columns: minmax(0, 9em) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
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
