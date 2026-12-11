<script>
	/**
	 * A text schedule (a food truck's stops, dated opening hours, an event's running order). Each day is a group with
	 * its date in a rail at the start and its rows beside it on dotted hairlines: the time, the title with its
	 * details, and the place with a directions link. On a phone each row becomes a small paper card, with its date
	 * above the cards of that day, so no date, time or address is ever dropped. Plain text, no map, nothing live.
	 *
	 * Each run of items that name the same day is listed under it, in the author's order; items that name none run under
	 * no heading. Each item's time comes first in it, so it is read before its title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Food truck',
		heading = 'Find us this week',
		headingLevel = 'h2',
		lead = 'Stops can change with the weather. When one does, we post the change here first.',
		items,
		emptyText = 'Schedule to be announced. The next stops are not set yet.',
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
		{#if !has(days) && has(emptyText)}
			<p data-so-text={so_text?.('emptyText')} class="schedule__empty">{emptyText}</p>
		{/if}
		{#if has(days) || has(actionLabel)}
			<div class="schedule__body">
				{#each days as day (day.id)}
					<div class="schedule__day">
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
									{#if has(words(item.place)) || has(item.actionLabel)}
										<div class="schedule__where">
											{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class="schedule__place">{item.place}</p>{/if}
											{#if has(item.actionLabel)}
												<SoLink link={item.actionLink} appearance="text" class="schedule__directions">{item.actionLabel}</SoLink>
											{/if}
										</div>
									{/if}
								</li>
							{/each}
						</ol>
					</div>
				{/each}
				<!-- A follow-on action, outlined: a page's one filled action is its masthead's or its closing band's. -->
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['schedule__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.schedule__empty {
		padding-block: var(--so-space-lg);
		border-block: 1px dotted var(--so-color-border);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-style: italic;
		color: var(--so-color-muted);
	}
	.schedule {
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.schedule) {
		--schedule-rule: color-mix(in srgb, currentColor 38%, transparent);
		--schedule-quiet: var(--so-color-muted);
		--schedule-label: var(--so-color-brand);
		--schedule-mark: var(--so-color-olive, var(--so-color-muted));
		--schedule-panel: var(--so-color-surface);
	}
	:where(.schedule--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.schedule--tone-inverse) {
		--schedule-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--schedule-label: var(--so-color-accent);
		--schedule-mark: var(--so-color-accent);
		--schedule-panel: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.schedule__inner {
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.schedule__intro {
		display: grid;
		justify-items: start;
		margin-block-end: var(--so-space-2xl);
	}
	.schedule__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--schedule-label);
	}
	.schedule__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.schedule__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--schedule-quiet);
	}

	.schedule__body {
		display: grid;
		justify-items: start;
		gap: var(--so-space-2xl);
	}

	/* A day: its date in a rail at the start (above the rows on a phone), the rows beside it. */
	.schedule__day {
		display: grid;
		gap: var(--so-space-md);
		inline-size: 100%;
	}
	@media (min-width: 1024px) {
		.schedule__day {
			grid-template-columns: 13rem minmax(0, 1fr);
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
			align-items: start;
		}
	}
	.schedule__day-heading {
		margin: 0;
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
	}
	/* The short masthead rule under a date, like the one under a menu category. */
	.schedule__day-heading::after {
		content: '';
		display: block;
		inline-size: var(--so-space-2xl);
		block-size: 5px;
		margin-block-start: var(--so-space-sm);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid currentColor;
	}
	.schedule__items {
		display: grid;
		gap: var(--so-space-sm);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	/* A row, on a phone a small paper card: the time, the stop and what is there, the place and the way to it. */
	.schedule__item {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-2xs);
		padding: var(--so-space-md);
		border: 1px solid var(--schedule-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--schedule-panel);
	}
	.schedule__time {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		font-variant-numeric: tabular-nums;
		color: var(--schedule-label);
	}
	.schedule__title {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	.schedule__details {
		margin: 0;
		max-inline-size: 30em;
		color: var(--schedule-quiet);
	}
	.schedule__where {
		display: grid;
		justify-items: start;
		margin-block-start: var(--so-space-xs);
	}
	.schedule__place {
		display: flex;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.schedule__place::before {
		content: '';
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		margin-block-start: 0.7em;
		background-color: var(--schedule-mark);
	}
	:where(.schedule__item) :global(.schedule__directions) {
		min-block-size: 44px;
		display: inline-flex;
		align-items: center;
		/* Under the place's own words, past its mark. */
		margin-inline-start: calc(5px + var(--so-space-xs));
		padding-inline: 0;
	}

	/* From tablet up the cards open into rows on dotted hairlines: time, stop, place. */
	@media (min-width: 768px) {
		.schedule__items {
			gap: 0;
		}
		.schedule__item {
			grid-template-columns: 9rem minmax(0, 1fr) minmax(0, 15rem);
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-2xs);
			align-items: start;
			padding: var(--so-space-md) 0;
			border: 0;
			border-block-end: 1px dotted var(--schedule-rule);
			border-radius: 0;
			background: none;
		}
		.schedule__item:where(:first-child) {
			border-block-start: 1px dotted var(--schedule-rule);
		}
		.schedule__time {
			grid-column: 1;
			grid-row: 1;
			padding-block-start: 0.35em;
		}
		.schedule__title {
			grid-column: 2;
			grid-row: 1;
		}
		.schedule__details {
			grid-column: 2;
			grid-row: 2;
		}
		.schedule__where {
			grid-column: 3;
			grid-row: 1 / span 2;
			margin-block-start: 0;
		}
		.schedule__place {
			margin-block-start: 0;
		}
	}
</style>
