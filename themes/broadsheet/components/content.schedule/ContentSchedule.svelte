<script>
	/**
	 * A diary in the order set by the editor. A red date in the margin, a story headline and its abstract, then the
	 * speaker and venue. The index sets the same entries closer, with a hairline between them. In a narrow column
	 * the date and hour run in one line over the headline and the venue follows the abstract.
	 */
	import { has } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Open seminars',
		headingLevel = 'h2',
		lead = '',
		dateStyle = 'full',
		items = [],
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'programme',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const language = visitorLanguage();
	const formatter = $derived(dateFormatter(language?.(), dateStyle));
	// A civil date has no time zone. Always print the very day the author picked, on both sides of midnight.
	function dateFormatter(lang, style) {
		const options = { dateStyle: style === 'short' ? 'medium' : 'full', timeZone: 'UTC', calendar: 'gregory' };
		try {
			return new Intl.DateTimeFormat(lang || 'en', options);
		} catch {
			return new Intl.DateTimeFormat('en', options);
		}
	}
	function calendarDay(value) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null;
		const day = new Date(value + 'T00:00:00Z');
		return Number.isFinite(day.getTime()) && day.toISOString().startsWith(value) ? day : null;
	}

	// A range keeps its start time first, including in a sentence written right to left.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['diary', 'so-section', `diary--tone-${variant_tone}`, `diary--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow) || has(heading) || has(lead)}
		<div class={['diary__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['diary__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['diary__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['diary__lead', so_o?.lead]}>{@render prose(lead)}</p>{/if}
		</div>
	{/if}
	{#if has(items)}
		<ol role="list" class={['diary__list', so_o?.list]}>
			{#each items as item (item.id)}
				{@const date = calendarDay(item.date)}
				{@const linked = has(item.linkText) && has(item.link)}
				{#if date || has(item.day) || has(item.time) || has(item.title) || has(item.details) || has(item.speaker) || has(item.place) || linked}
					<li class={['diary__entry', so_o?.entry, so_oi?.[item.id]?.entry]}>
						{#if date || has(item.day) || has(item.time)}
							<div class="diary__when">
								{#if has(item.day)}
									<span data-so-text={so_text?.('items.day', item.id)} class={['diary__date', so_o?.date, so_oi?.[item.id]?.date]}>{item.day}</span>
								{:else if date}
									<time datetime={item.date} class={['diary__date', so_o?.date, so_oi?.[item.id]?.date]}>{formatter.format(date)}</time>
								{/if}
								{#if has(item.time)}
									<span data-so-text={so_text?.('items.time', item.id)} class={['diary__hour', so_o?.hour, so_oi?.[item.id]?.hour]}>{@render prose(item.time)}</span>
								{/if}
							</div>
						{/if}
						{#if has(item.title) || has(item.details)}
							<div class="diary__story">
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['diary__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.details)}
									<p data-so-text={so_text?.('items.details', item.id)} class={['diary__details', so_o?.details, so_oi?.[item.id]?.details]}>{@render prose(item.details)}</p>
								{/if}
							</div>
						{/if}
						{#if has(item.speaker) || has(item.place) || linked}
							<div class="diary__where">
								{#if has(item.speaker)}
									<p data-so-text={so_text?.('items.speaker', item.id)} class={['diary__speaker', so_o?.speaker, so_oi?.[item.id]?.speaker]}>{item.speaker}</p>
								{/if}
								{#if has(item.place)}
									<p data-so-text={so_text?.('items.place', item.id)} class={['diary__place', so_o?.place, so_oi?.[item.id]?.place]}>{item.place}</p>
								{/if}
								{#if has(item.linkText) && has(item.link)}
									<SoLink data-so-text={so_text?.('items.linkText', item.id)} link={item.link} appearance="link" class={['diary__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkText}</SoLink>
								{/if}
							</div>
						{/if}
					</li>
				{/if}
			{/each}
		</ol>
	{/if}
	{#if has(note)}
		<p data-so-text={so_text?.('note')} class={['diary__note', so_o?.note]}>{@render prose(note)}</p>
	{/if}
	{#if has(actionLabel)}
		<div class="diary__actions">
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['diary__action', so_o?.action]}>{actionLabel}</SoLink>
		</div>
	{/if}
</section>

<style>
	.diary {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		container-type: inline-size;
	}
	.diary:where(.diary--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.diary:where(.diary--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.diary__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.diary__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.diary__eyebrow) + .diary__heading,
	:where(.diary__eyebrow) + .diary__lead {
		margin-block-start: var(--so-space-lg);
	}
	.diary__heading {
		max-inline-size: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.diary__lead {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	:where(.diary__heading) + .diary__lead {
		margin-block-start: var(--so-space-md);
	}

	.diary__list {
		--diary-date: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.diary__entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		column-gap: var(--so-grid-gutter);
		align-items: start;
	}
	.diary__when {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		font-variant-numeric: tabular-nums;
	}
	.diary__date {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.diary__eyebrow,
	.diary__date {
		color: var(--so-color-brand);
	}
	:where(.diary--tone-inverse) .diary__eyebrow,
	:where(.diary--tone-inverse) .diary__date {
		color: var(--so-color-accent);
	}
	.diary__note,
	.diary__hour,
	.diary__where {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.diary__title {
		font-family: var(--so-text-story-family, var(--so-text-h3-family));
		font-size: var(--so-text-story-size, var(--so-text-h3-size));
		font-weight: var(--so-text-story-weight, var(--so-text-h3-weight));
		line-height: var(--so-text-story-line-height, var(--so-text-h3-line-height));
		letter-spacing: var(--so-text-story-tracking, var(--so-text-h3-tracking));
		text-transform: var(--so-text-story-transform, var(--so-text-h3-transform, none));
		text-wrap: balance;
	}
	.diary__details {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	:where(.diary__title) + .diary__details {
		margin-block-start: var(--so-space-xs);
	}
	.diary__where {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		row-gap: var(--so-space-xs);
	}
	.diary__speaker {
		font-weight: var(--so-text-h3-weight);
	}
	:where(.diary__where) :global(.diary__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-inline-size: 100%;
	}
	.diary__note {
		max-inline-size: var(--so-container-reading);
		text-wrap: pretty;
	}
	.diary__list:where(:empty),
	.diary__actions:where(:empty) {
		display: none;
	}

	/* Short listings keep their minutes, places and links. A single hairline separates neighbouring entries. */
	:where(.diary--layout-index) .diary__list {
		row-gap: var(--so-space-md);
	}
	:where(.diary--layout-index .diary__entry) + .diary__entry {
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
	}
	:where(.diary--layout-index) .diary__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.diary--layout-index) .diary__date {
		font-size: var(--so-text-body-size);
	}
	@container (min-width: 38rem) {
		.diary__intro {
			justify-items: center;
			text-align: center;
		}
		.diary__entry {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--diary-date) / 12)) minmax(0, 1fr);
			align-items: first baseline;
		}
		.diary__when {
			flex-direction: column;
			align-items: start;
			grid-column: 1;
		}
		/* Give the weekday a line of its own even when a short month would just squeeze in beside it. */
		:where(.diary__when) .diary__date:where(time) {
			max-inline-size: 9em;
		}
		.diary__story,
		.diary__where {
			grid-column: 2;
		}
		:where(.diary__list:not(:has(.diary__when))) .diary__story,
		:where(.diary__list:not(:has(.diary__when))) .diary__where {
			grid-column: 1 / -1;
		}
		.diary__note {
			justify-self: center;
			text-align: center;
		}
		.diary__actions {
			text-align: center;
		}
	}
	@container (min-width: 56rem) {
		.diary__entry {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter) * 2) * var(--diary-date) / 12)) minmax(0, 1fr) minmax(0, 22%);
		}
		:where(.diary__list:not(:has(.diary__when))) .diary__story {
			grid-column: 1 / 3;
		}
		.diary__story:where(:last-child) {
			grid-column-end: -1;
		}
		.diary__where {
			grid-column: 3;
		}
	}
</style>
