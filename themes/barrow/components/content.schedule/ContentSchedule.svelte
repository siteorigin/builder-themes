<script>
	/** Workshops in reading order, with a link to each named day and an optional route from each session. */
	import { has, itemKey } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'At the tasting table',
		headingLevel = 'h2',
		lead = 'Two mornings at the roastery, from the first grind to the last cup.',
		items,
		actionLabel = '',
		actionLink = null,
		dayLinks = false,
		dayLinksLabel = 'Jump to a day',
		variant_tone = 'default',
		variant_layout = 'timeline',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const dayId = (day) => uid + '-day-' + itemKey(day.id);
	const action = $derived(has(actionLabel) && has(actionLink));
	/** Each day's heading sits one level below the section's (Heading 6 at most), so the page's outline skips none. */
	const dayHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value != null && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/**
	 * The items in the author's order, in runs of the same day ("Saturday" and " saturday" are one, spelt as the run's
	 * first item has it), each run under its day's heading. A day that comes back after another starts a run of its own,
	 * so moving an item moves it on the page; items that name no day run under no heading. A title is needed to list a session.
	 */
	const days = $derived.by(() => {
		const runs = [];
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(words(item?.title))) continue;
			const label = words(item.day);
			const last = runs.at(-1);
			if (last && last.key === label.toLowerCase()) last.items.push(item);
			else runs.push({ id: item.id, key: label.toLowerCase(), label, items: [item] });
		}
		return runs;
	});
	const namedDays = $derived(days.filter((day) => has(day.label)));
</script>

<section
	class={['schedule', 'so-section', `schedule--tone-${variant_tone}`, `schedule--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['schedule__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['schedule__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['schedule__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['schedule__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['schedule__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(days) || action}
			<div class={['schedule__body', so_o?.days]}>
				{#if dayLinks && namedDays.length > 1}
					<nav class={['schedule__jump', so_o?.jump]} aria-label={has(dayLinksLabel) ? dayLinksLabel : 'Jump to a day'}>
						{#each namedDays as day (day.id)}
							<SoLink link={{ href: '#' + dayId(day) }} appearance="plain" class="schedule__jump-link">{day.label}</SoLink>
						{/each}
					</nav>
				{/if}
				{#each days as day (day.id)}
					<div class={['schedule__day', so_o?.dayGroup]}>
						{#if has(day.label)}
							<svelte:element this={dayHeading} id={dayId(day)} tabindex="-1" class={['schedule__day-heading', so_o?.day]}>{day.label}</svelte:element>
						{/if}
						<!-- Each item's time comes first in it, so a screen reader reads the time, then the title it belongs to. -->
						<ol class="schedule__items" role="list">
							{#each day.items as item (item.id)}
								<li class={['schedule__item', so_o?.item]}>
									<!-- A time reads in its own direction, so "10:30–11:15" never runs backwards in right-to-left text. -->
									{#if has(words(item.time))}<p class={['schedule__time', so_o?.time]}><bdi data-so-text={so_text?.('items.time', item.id)}>{item.time}</bdi></p>{/if}
									<div class={['schedule__text', so_o?.entryText]}>
										{#if has(words(item.title))}<p data-so-text={so_text?.('items.title', item.id)} class={['schedule__title', so_o?.title]}>{item.title}</p>{/if}
										{#if has(words(item.details))}<p data-so-text={so_text?.('items.details', item.id)} class={['schedule__details', so_o?.details]}>{item.details}</p>{/if}
										{#if has(words(item.place))}<p data-so-text={so_text?.('items.place', item.id)} class={['schedule__place', so_o?.place]}>{item.place}</p>{/if}
										{#if has(item.linkLabel) && has(item.link)}
											<SoLink link={item.link} data-so-text={so_text?.('items.linkLabel', item.id)} appearance="text" class={['schedule__booking', so_o?.booking]}>{item.linkLabel}</SoLink>
										{/if}
									</div>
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
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.schedule:where(.schedule--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.schedule:where(.schedule--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .schedule:where(:not(:has(.schedule__inner > *))) {
		display: none;
	}
	.schedule__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: diary / inline-size;
	}
	.schedule__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		opacity: 0.84;
	}

	.schedule__body {
		--day-share: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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

	/* A time range keeps its own column until the two tracks need to stack. */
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
		border-radius: var(--so-radius-pill);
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

	@container diary (min-width: 48rem) {
		.schedule__item {
			grid-template-columns: minmax(0, 9em) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
	}

	.schedule__jump {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	:where(.schedule__jump) :global(.schedule__jump-link) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		max-width: 100%;
		min-height: 44px;
		padding-inline: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 38%, transparent);
		border-radius: var(--so-radius-button);
		color: inherit;
	}
	:where(.schedule__text) :global(.schedule__booking) {
		align-self: start;
		max-width: 100%;
		min-height: 44px;
	}
	.schedule__day-heading {
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
	}
	:where(.schedule--layout-counter) .schedule__body {
		max-width: none;
	}
	:where(.schedule--layout-counter) .schedule__text::before,
	:where(.schedule--layout-counter) .schedule__item::before {
		content: none;
	}
	:where(.schedule--layout-counter) .schedule__text {
		padding-inline-start: 0;
	}
	:where(.schedule--layout-counter) .schedule__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.schedule--layout-counter) .schedule__day-heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.schedule--layout-counter) .schedule__time {
		color: var(--so-color-brand);
	}
	:where(.schedule--tone-inverse.schedule--layout-counter) .schedule__time {
		color: var(--so-color-accent);
	}
	@container diary (min-width: 48rem) {
		:where(.schedule--layout-counter) .schedule__day:where(:has(.schedule__day-heading)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--day-share) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.schedule--layout-counter) .schedule__day-heading {
			align-self: start;
		}
	}
	/* In a narrow slot the time sits directly above the title. */
	@container diary (width < 26rem) {
		.schedule__item {
			grid-template-columns: minmax(0, 1fr);
			padding-block: var(--so-space-md);
		}
		.schedule__item::before,
		.schedule__text {
			grid-column: 1;
		}
		.schedule__text,
		.schedule__time {
			padding-block: 0;
		}
		.schedule__time {
			margin-block-end: var(--so-space-2xs);
			padding-inline-start: calc(var(--so-space-lg) + 1px);
		}
		:where(.schedule--layout-counter) .schedule__time {
			padding-inline-start: 0;
		}
		.schedule__text::before {
			inset-block-start: calc(0.5lh - 4px);
		}
	}
	/* Keep a session together and its day with the first item. */
	@media print {
		.schedule__jump {
			display: none;
		}
		.schedule__day-heading {
			break-after: avoid;
		}
		.schedule__item {
			break-inside: avoid;
		}
	}
</style>
