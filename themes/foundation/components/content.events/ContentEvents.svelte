<script>
	/** Dates stay as written, from a single afternoon to recurring classes. Each event has its own booking details. */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Each month',
		heading = 'At the workshop',
		headingLevel = 'h2',
		lead = 'Drop in for an hour or spend an evening making a model of your room.',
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="events__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['events__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['events__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			{#if categories.length > 1}
				<div class={['events__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['events__list', so_o?.list]} data-posters={variant_layout === 'posters' && shown > 1 ? (shown === 2 || shown === 4 ? 'pair' : 'many') : undefined}>
				{#each events as item (item.id)}
					{#if has(item.title) || so_editing}
						<li class={['events__event', active !== null && filterKey(item.group) !== active && 'so-state-off', so_o?.event, so_oi?.[item.id]?.event]}>
							{#if has(item.date) || has(item.time)}
								<div class="events__when">
									{#if has(item.date)}<p class={['events__date', so_o?.date, so_oi?.[item.id]?.date]} data-so-text={so_text?.('events.date', item.id)}>{item.date}</p>{/if}
									{#if has(item.time)}<p class={['events__time', so_o?.time, so_oi?.[item.id]?.time]} data-so-text={so_text?.('events.time', item.id)}>{item.time}</p>{/if}
								</div>
							{/if}
							{#if showImages && has(item.image)}
								<div class={['events__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
									<SoImage image={item.image} eager={so_eager} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['events__image', so_o?.image, so_oi?.[item.id]?.image]} />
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.events:where(.events--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.events:where(.events--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.events:where(:not(.events--editing):not(:has(.events__intro, .events__event))) {
		display: none;
	}
	.events__inner {
		display: flex;
		flex-direction: column;
		container: programme / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}

	.events__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.events__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.events--tone-inverse) .events__eyebrow {
		color: var(--so-color-accent);
	}
	.events__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.events__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.events__lead {
		max-width: 52ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.events--tone-inverse) .events__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.events__filter {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-end: 0;
	}
	@media print {
		.events__filter {
			display: none;
		}
	}
	:where(:global(:root:not(.so-js))) .events__filter {
		display: none;
	}

	.events__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.events__event {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-lg);
		break-inside: avoid;
	}
	:where(.events--layout-compact) .events__event {
		padding-block: var(--so-space-md);
	}
	.events__when,
	.events__description,
	.events__booking {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-2xs);
	}
	.events__when {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	.events__date,
	.events__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.events__date,
	.events__time {
		font-variant-numeric: tabular-nums;
	}
	.events__frame {
		contain: size;
		aspect-ratio: 1;
		min-height: 0;
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	:where(.events--shape-landscape) .events__frame {
		aspect-ratio: 3 / 2;
	}
	:where(.events--shape-portrait) .events__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.events__frame) :global(.events__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.events__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.events__group,
	.events__date {
		color: var(--so-color-brand);
	}
	:where(.events--tone-inverse) .events__group,
	:where(.events--tone-inverse) .events__date {
		color: var(--so-color-accent);
	}
	.events__summary {
		margin-block-start: var(--so-space-xs);
		max-width: 52ch;
		white-space: pre-line;
	}
	.events__summary,
	.events__cost {
		color: var(--so-color-muted);
	}
	:where(.events--tone-inverse) .events__summary,
	:where(.events--tone-inverse) .events__cost {
		color: var(--so-color-on-inverse);
	}
	.events__place {
		font-weight: var(--so-text-h3-weight);
	}
	:where(.events__booking) :global(.events__action) {
		min-height: 44px;
		max-width: 100%;
	}

	/* A single match gets a whole row. The date and venue stay aligned even
	   when one of the intervening pictures is missing. */
	@container programme (min-width: 38rem) {
		.events__list:where([data-posters]) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where([data-posters] .events__event:has(.events__frame)) .events__booking {
			margin-block-start: auto;
		}
		:where([data-posters] .events__event:not(:has(.events__frame))) .events__booking {
			margin-block-start: var(--so-space-xs);
		}
		:where(.events__list:not([data-posters])) .events__event {
			flex-direction: row;
			align-items: start;
			gap: var(--so-space-lg);
		}
		:where(.events__list:not([data-posters])) .events__when {
			flex-direction: column;
			flex: 0 0 19%;
		}
		:where(.events__list:not([data-posters])) .events__frame {
			flex: 0 0 16%;
			min-width: 0;
		}
		:where(.events__list:not([data-posters])) .events__description {
			flex: 1 1 0;
		}
		:where(.events__list:not([data-posters])) .events__booking {
			flex: 0 0 22%;
		}
	}
	@container programme (min-width: 60rem) {
		.events__list:where([data-posters="many"]) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where([data-posters] .events__event:not(:has(.events__frame))) .events__booking {
			margin-block-start: var(--so-space-xs);
		}
		:where(.events__list:not([data-posters])) .events__event {
			gap: var(--so-space-xl);
		}
	}
</style>
