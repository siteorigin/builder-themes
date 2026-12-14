<script>
	/**
	 * Vantage's events: a list of dated activities to filter by kind, each with its booking link. In the Date list each
	 * event is a row of a directory: its date and time on a continuous column of mist, a small circle on the column's
	 * edge holding the event's picture (none without one), and what it
	 * is, where and what it costs on the page's ground. Photo columns sets each event under its picture, the date disc
	 * crossing the picture's foot; Short rows keeps to ruled lines with no circle.
	 *
	 * The disc is drawn only on a poster, from a date that names a day's number and a month ("Sat 14 March", "June 3"),
	 * over its picture; the date itself is always written out. In the list an event without a picture has no circle: its
	 * date, set large in the column, is the fact, so the circle is kept for a real close view.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'In the workshop',
		headingLevel = 'h2',
		lead = '',
		events,
		showFilters = true,
		showImages = true,
		imageShape = 'square',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const text = visitorText();
	/** A date's day number and the first three letters of its month, for the disc; none when it names no such pair. */
	const leaf = (date) => {
		const words = String(date ?? '').trim();
		const day = /(?<!\p{Nd})(\p{Nd}{1,2})(?!\p{Nd})/u.exec(words);
		if (!day) return null;
		const month = words.slice(day.index + day[0].length).match(/\p{L}{3,}/u)?.[0] ?? words.slice(0, day.index).match(/\p{L}{3,}(?=\P{L}*$)/u)?.[0];
		return month ? { day: day[1], month: Array.from(month).slice(0, 3).join('') } : null;
	};
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const entries = $derived((events ?? []).filter((item) => has(item.title) || so_editing));
	const categories = $derived(showFilters ? filterCategories(entries, 'group') : []);

	let chosen = $state(null);
	const active = $derived(categories.length > 1 && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? entries.length : entries.filter((item) => filterKey(item.group) === active).length);
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});

	// Restore the filter on Back, including after a trip to a separate booking page.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
</script>

<section
	class={['events', 'so-section', `events--tone-${variant_tone}`, `events--layout-${variant_layout}`, `events--shape-${imageShape}`, so_editing && 'events--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['events__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['events__intro', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class="events__intro-title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="events__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['events__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['events__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			{#if ready && categories.length > 1}
				<div class={['events__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['events__list', so_o?.list]}>
				{#each events as item (item.id)}
					{#if has(item.title) || so_editing}
						{@const pictured = showImages && has(item.image)}
						{@const disc = variant_layout === 'posters' ? leaf(item.date) : null}
						<li class={['events__event', active !== null && filterKey(item.group) !== active && 'so-state-off', (pictured || disc) && 'events__event--marked', so_o?.event, so_oi?.[item.id]?.event]}>
							{#if has(item.date) || has(item.time) || pictured || disc}
								<div class="events__when">
									{#if has(item.date)}<p class={['events__date', so_o?.date, so_oi?.[item.id]?.date]} data-so-text={so_text?.('events.date', item.id)}>{item.date}</p>{/if}
									{#if has(item.time)}<p class={['events__time', so_o?.time, so_oi?.[item.id]?.time]} data-so-text={so_text?.('events.time', item.id)}><bdi>{item.time}</bdi></p>{/if}
									{#if pictured || disc}
										<div class={['events__mark', pictured && 'events__mark--pictured']}>
											{#if pictured}
												<div class={['events__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
													<SoImage image={item.image} eager={so_eager} sizes={variant_layout === 'posters' ? 'auto, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw' : '6rem'} class={['events__image', so_o?.image, so_oi?.[item.id]?.image]} />
												</div>
											{/if}
											{#if disc}
												<p class="events__leaf" aria-hidden="true"><span class="events__leaf-day">{disc.day}</span><span class="events__leaf-month">{disc.month}</span></p>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
							<div class="events__description">
								{#if has(item.group)}<p class={['events__group', so_o?.group, so_oi?.[item.id]?.group]} data-so-text={so_text?.('events.group', item.id)}>{item.group}</p>{/if}
								{#if has(item.title)}
									<svelte:element this={itemHeading} class={['events__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('events.title', item.id)}>{item.title}</svelte:element>
								{/if}
								{#if has(item.summary)}<p class={['events__summary', so_o?.summary, so_oi?.[item.id]?.summary]} data-so-text={so_text?.('events.summary', item.id)}>{item.summary}</p>{/if}
							</div>
							{#if has(item.place) || has(item.cost) || (has(item.actionLabel) && (has(item.actionLink) || so_editing))}
								<div class="events__booking">
									{#if has(item.place)}<p class={['events__place', so_o?.place, so_oi?.[item.id]?.place]} data-so-text={so_text?.('events.place', item.id)}>{item.place}</p>{/if}
									{#if has(item.cost)}<p class={['events__cost', so_o?.cost, so_oi?.[item.id]?.cost]} data-so-text={so_text?.('events.cost', item.id)}>{item.cost}</p>{/if}
									{#if has(item.actionLabel) && (has(item.actionLink) || so_editing)}
										<SoLink link={item.actionLink} appearance="text" class={['events__action', so_o?.action, so_oi?.[item.id]?.action]} data-so-text={so_text?.('events.actionLabel', item.id)}>{item.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.events {
		--events-ground: var(--so-color-background);
		--events-column: var(--so-color-surface-alt);
		--events-rule: var(--so-color-border);
		--events-quiet: var(--so-color-muted);
		--events-disc: var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem));
		--events-ring: var(--so-space-detail-ring, 6px);
		--events-disc-fill: var(--so-color-disc, var(--so-color-inverse));
		--events-disc-text: var(--so-color-on-disc, var(--so-color-on-inverse));
		background-color: var(--events-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.events:where(.events--tone-muted) { --events-ground: var(--so-color-surface-alt); --events-column: var(--so-color-background); }
	.events:where(.events--tone-inverse) {
		--events-ground: var(--so-color-inverse);
		--events-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--events-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		--events-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--events-disc-fill: var(--so-color-accent);
		--events-disc-text: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.events__inner {
		--events-split: 3;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.events__intro { display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-2xl); }
	.events__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.events__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.events__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	@media (min-width: 768px) {
		.events__intro { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		.events__intro-title { grid-column: span 7; }
		.events__lead { grid-column: span 5; }
		:where(.events__intro) > .events__lead:where(:only-child) { grid-column: 1 / -1; }
	}
	.events__filter { margin-block-end: var(--so-space-xl); }

	/* What an event shows, in every layout. */
	.events__list { margin: 0; padding: 0; list-style: none; }
	.events__event { position: relative; min-width: 0; }
	.events__date { margin: 0; font-weight: var(--so-text-button-weight); overflow-wrap: anywhere; }
	:where(.events--layout-default, .events--layout-compact) .events__date { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-turn-weight, 750); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); overflow-wrap: normal; }
	.events__time { margin: 0; color: var(--events-quiet); font-family: var(--so-font-figures, var(--so-font-body)); font-size: var(--so-text-small-size); font-variant-numeric: tabular-nums lining-nums; line-height: var(--so-text-small-line-height); }
	.events__description { display: flex; flex-direction: column; gap: var(--so-space-2xs); min-width: 0; }
	.events__group { order: -1; margin: 0; color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); line-height: var(--so-text-eyebrow-line-height); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.events__title { margin: 0; font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); text-wrap: balance; overflow-wrap: anywhere; }
	.events__summary { margin: var(--so-space-2xs) 0 0; max-width: 36em; color: var(--events-quiet); text-wrap: pretty; }
	.events__booking { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-2xs); min-width: 0; }
	.events__place { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	.events__cost { margin: 0; font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums lining-nums; font-weight: var(--so-text-button-weight); }
	:global(.events__action) { margin-block-start: var(--so-space-2xs); }

	/* The circle: the event's picture, or its day and month in an ink disc, ringed in the section's ground. */
	.events__mark { position: relative; }
	.events__frame { overflow: hidden; margin: 0; }
	:global(.events__image) { display: block; width: 100%; height: 100%; object-fit: cover; }
	.events__leaf {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: var(--events-disc);
		aspect-ratio: 1;
		margin: 0;
		border-radius: 50%;
		background: var(--events-disc-fill);
		color: var(--events-disc-text);
		box-shadow: 0 0 0 var(--events-ring) var(--events-ground);
		line-height: 1;
		text-align: center;
	}
	.events__leaf-day { font-family: var(--so-font-figures, var(--so-font-body)); font-size: calc(var(--events-disc) * 0.36); font-variant-numeric: tabular-nums lining-nums; font-weight: var(--so-text-turn-weight, 750); letter-spacing: 0; }
	.events__leaf-month { margin-block-start: calc(var(--events-disc) * 0.03); font-size: calc(var(--events-disc) * 0.16); font-weight: var(--so-text-button-weight); }

	/* Date list: one row per event, its date's column of mist, the circle on its edge, the rest on the page's ground. */
	:where(.events--layout-default) .events__event { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); }
	:where(.events--layout-default) .events__when {
		position: relative;
		grid-column: 1 / span var(--events-split);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-2xs);
		min-height: calc(var(--events-disc) + 2 * var(--so-space-md));
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		background: var(--events-column);
	}
	:where(.events--layout-default .events__event--marked) .events__when { padding-inline-end: calc(var(--events-disc) / 2 + var(--so-space-md)); }
	:where(.events--layout-default) .events__mark { position: absolute; z-index: 1; inset-block-start: 50%; inset-inline-end: calc(var(--events-disc) / -2); translate: 0 -50%; }
	:where(.events--layout-default) .events__frame { width: var(--events-disc); aspect-ratio: 1; border-radius: 50%; box-shadow: 0 0 0 var(--events-ring) var(--events-ground); }
	:where(.events--layout-default .events__mark--pictured) > .events__leaf { display: none; }
	:where(.events--layout-default) :is(.events__description, .events__booking) { padding-block: var(--so-space-lg); border-block-end: 1px solid var(--events-rule); }
	:where(.events--layout-default) .events__description { grid-column: calc(var(--events-split) + 1) / span 6; justify-content: center; padding-inline: var(--so-space-xl) var(--so-space-lg); }
	:where(.events--layout-default .events__event--marked) .events__description { padding-inline-start: calc(var(--events-disc) / 2 + var(--so-space-xl)); }
	:where(.events--layout-default .events__event:not(:has(.events__booking))) .events__description { grid-column-end: -1; }
	:where(.events--layout-default) .events__booking { grid-column: calc(var(--events-split) + 7) / -1; justify-content: center; }
	:where(.events--layout-default .events__event:last-child) > :is(.events__description, .events__booking) { border-block-end-color: transparent; }
	@media (max-width: 1023.98px) {
		:where(.events--layout-default) .events__event { grid-template-columns: minmax(0, 1fr); }
		:where(.events--layout-default) :is(.events__when, .events__description, .events__booking) { grid-column: 1; }
		:where(.events--layout-default) .events__when { min-height: calc(var(--events-disc) * 0.8); padding-block: var(--so-space-md); padding-inline: var(--so-space-md); }
		:where(.events--layout-default .events__event--marked) .events__when { padding-inline-end: calc(var(--events-disc) + var(--so-space-lg)); }
		:where(.events--layout-default) .events__mark { inset-block-start: 100%; inset-inline-end: var(--so-space-md); }
		:where(.events--layout-default) :is(.events__description, .events__booking) { padding-inline: var(--so-space-md); border-block-end: 0; }
		:where(.events--layout-default) .events__description { padding-block: var(--so-space-md) 0; }
		:where(.events--layout-default .events__event--marked) .events__description { padding-block-start: calc(var(--events-disc) / 2 + var(--so-space-xs)); padding-inline-start: var(--so-space-md); }
		:where(.events--layout-default) .events__booking { padding-block: var(--so-space-sm) var(--so-space-xl); }
		:where(.events--layout-default .events__event:not(:has(.events__booking))) .events__description { padding-block-end: var(--so-space-xl); }
	}

	/* Photo columns: each event under its picture, the date disc crossing the picture's foot. */
	:where(.events--layout-posters) .events__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); gap: var(--so-space-2xl) var(--so-grid-gutter); }
	@media (min-width: 1024px) {
		:where(.events--layout-posters) .events__list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	:where(.events--layout-posters) .events__event { display: flex; flex-direction: column; gap: var(--so-space-sm); }
	:where(.events--layout-posters) .events__when { display: flex; flex-direction: column; gap: var(--so-space-2xs); }
	:where(.events--layout-posters) .events__mark { order: -1; margin-block-end: var(--so-space-xs); }
	:where(.events--layout-posters) .events__mark--pictured { margin-block-end: calc(var(--events-disc) / 2 + var(--so-space-xs)); }
	:where(.events--layout-posters) .events__frame { aspect-ratio: 1; border-radius: var(--so-radius-picture, 0); }
	:where(.events--shape-landscape.events--layout-posters) .events__frame { aspect-ratio: 4 / 3; }
	:where(.events--shape-portrait.events--layout-posters) .events__frame { aspect-ratio: 4 / 5; }
	:where(.events--layout-posters .events__mark--pictured) > .events__leaf { position: absolute; inset-block-end: calc(var(--events-disc) / -2); inset-inline-start: var(--so-space-md); }
	:where(.events--layout-posters) .events__event:where(:not(:has(.events__mark--pictured))) { padding-block-start: var(--so-space-md); border-block-start: 2px solid currentColor; }
	:where(.events--layout-posters) .events__booking { margin-block-start: auto; padding-block-start: var(--so-space-xs); }

	/* Short rows: date, what and where on one ruled line each, no circle. */
	:where(.events--layout-compact) .events__list { border-block-start: 1px solid var(--events-rule); }
	:where(.events--layout-compact) .events__event { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); row-gap: var(--so-space-xs); padding-block: var(--so-space-md); border-block-end: 1px solid var(--events-rule); }
	:where(.events--layout-compact) .events__mark { display: none; }
	:where(.events--layout-compact) .events__when { grid-column: span 3; }
	:where(.events--layout-compact) .events__description { grid-column: span 6; }
	:where(.events--layout-compact) .events__title { font-family: inherit; font-size: var(--so-text-body-size); font-weight: var(--so-text-button-weight); line-height: var(--so-text-body-line-height); letter-spacing: inherit; }
	:where(.events--layout-compact) .events__summary { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.events--layout-compact) .events__booking { grid-column: span 3; align-items: flex-end; text-align: end; }
	@media (max-width: 767.98px) {
		:where(.events--layout-compact) :is(.events__when, .events__description, .events__booking) { grid-column: 1 / -1; }
		:where(.events--layout-compact) .events__booking { align-items: flex-start; text-align: start; }
	}
</style>
