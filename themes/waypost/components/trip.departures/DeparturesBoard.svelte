<script>
	/**
	 * A board of suggested dates or regular meeting times, in the guide's own order.
	 * Only a same-day pair of unambiguous 24-hour times draws a bar. Keep other
	 * descriptions exactly as supplied, including tide times to be confirmed.
	 */
	import { onMount } from 'svelte';
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'This week’s walks and trips',
		headingLevel = 'h2',
		lead = 'Check the meeting point for your trip. We’ll agree the day and time with you when you enquire.',
		items,
		startLabel = 'Meet',
		endLabel = 'Finish',
		note = 'Times are local. The route and return time may change with the weather.',
		filterBy = 'none',
		variant_layout = 'clock',
		variant_tone = 'default',
		showScale = true,
		showDetails = variant_layout !== 'compact',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const trips = $derived((items ?? []).filter((item) => has(item.name)));
	const itemHeading = $derived(`h${Math.min(6, Math.max(2, Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0)))}`);

	// Keep the whole list in the document for print and restore a visitor's choice on Back.
	const text = visitorText();
	let ready = $state(false);
	let chosen = $state(null);
	onMount(() => { ready = true; });
	const categories = $derived(filterBy !== 'none' ? filterCategories(trips, filterBy) : []);
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((entry) => entry.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? trips.length : trips.filter((item) => filterKey(item[filterBy]) === active).length);
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => { chosen = typeof saved.category === 'string' ? saved.category : null; }
		});
	}

	function minutes(value) {
		const clock = String(value ?? '').trim().normalize('NFKC').replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
		const parts = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(clock);
		return parts ? Number(parts[1]) * 60 + Number(parts[2]) : null;
	}

	// The scale covers whole hours and stays put when the visitor filters the list.
	const spans = $derived.by(() => {
		const valid = new Map();
		if (variant_layout !== 'clock') return valid;
		for (const item of trips) {
			const start = minutes(item.start);
			const end = minutes(item.end);
			if (start !== null && end !== null && start < end) valid.set(item.id, { start, end });
		}
		return valid;
	});
	const from = $derived(spans.size ? Math.floor(Math.min(...Array.from(spans.values(), (v) => v.start)) / 60) : 0);
	const to = $derived(spans.size ? Math.ceil(Math.max(...Array.from(spans.values(), (v) => v.end)) / 60) : 24);
	// Match the figures the guide used for the first clock on the board.
	const sample = $derived(trips.find((item) => spans.has(item.id))?.start ?? '');
	const digits = $derived(/[٠-٩]/.test(sample) ? '٠١٢٣٤٥٦٧٨٩' : /[۰-۹]/.test(sample) ? '۰۱۲۳۴۵۶۷۸۹' : '0123456789');
	const clockLabel = (hour) => (String(hour).padStart(2, '0') + ':00').replace(/\d/g, (digit) => digits[Number(digit)]);
	const action = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
</script>

{#if hasIntro || trips.length || has(note) || so_editing}
	<section
		class={['departures', 'so-section', `departures--tone-${variant_tone}`, `departures--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['departures__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['departures__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['departures__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['departures__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['departures__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if filtering}
				<div class="departures__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			{#if trips.length}
				<ol class={['departures__list', trips.some((item) => has(item.status) || action(item)) && 'departures__list--actions', so_o?.list]} role="list">
					{#each items ?? [] as item (item.id)}
						{#if has(item.name)}
							{@const span = spans.get(item.id)}
							<li class={[
								'departures__item', so_o?.item, so_oi?.[item.id]?.item,
								active !== null && filterKey(item[filterBy]) !== active && 'so-state-off'
							]}>
								<div class={['departures__trip', so_o?.trip, so_oi?.[item.id]?.trip]}>
									{#if has(item.date)}<p class={['departures__date', so_o?.date, so_oi?.[item.id]?.date]} data-so-text={so_text?.('items.date', item.id)}>{item.date}</p>{/if}
									<svelte:element this={itemHeading} class={['departures__name', so_o?.name, so_oi?.[item.id]?.name]} data-so-text={so_text?.('items.name', item.id)}>{item.name}</svelte:element>
									{#if has(item.place)}
										<p class={['departures__place', so_o?.place, so_oi?.[item.id]?.place]}>
											{#if has(item.directions)}
												<SoLink link={item.directions} appearance="link" class="departures__directions" data-so-text={so_text?.('items.place', item.id)}>{item.place}</SoLink>
											{:else}
												<span data-so-text={so_text?.('items.place', item.id)}>{item.place}</span>
											{/if}
										</p>
									{/if}
									{#if showDetails && has(item.details)}
										<p class={['departures__details', so_o?.details, so_oi?.[item.id]?.details]} data-so-text={so_text?.('items.details', item.id)}>{item.details}</p>
									{/if}
								</div>

								{#if has(item.start) || has(item.end)}
									<div class={['departures__times', so_o?.times, so_oi?.[item.id]?.times]}>
										{#if has(item.start)}
											<p class="departures__time">
												{#if has(startLabel)}<span class={['departures__label', so_o?.label]} data-so-text={so_text?.('startLabel')}>{startLabel}</span>{/if}
												<span class={['departures__value', so_o?.start, so_oi?.[item.id]?.start]}><bdi data-so-text={so_text?.('items.start', item.id)}>{item.start}</bdi></span>
											</p>
										{/if}
										{#if has(item.end)}
											<p class="departures__time">
												{#if has(endLabel)}<span class={['departures__label', so_o?.label]} data-so-text={so_text?.('endLabel')}>{endLabel}</span>{/if}
												<span class={['departures__value', so_o?.end, so_oi?.[item.id]?.end]}><bdi data-so-text={so_text?.('items.end', item.id)}>{item.end}</bdi></span>
											</p>
										{/if}
										{#if span}
											<div class="departures__clock" aria-hidden="true">
												<div class="departures__track">
													{#each Array(to - from + 1) as _, i (i)}
														<span class="departures__tick"></span>
													{/each}
													<span class="departures__duration"
														style:--departures-from={(span.start / 60 - from) / (to - from)}
														style:--departures-span={(span.end - span.start) / 60 / (to - from)}
													></span>
												</div>
												{#if showScale}
													<span class="departures__axis"><bdi dir="ltr">{clockLabel(from)}</bdi><bdi dir="ltr">{clockLabel(to)}</bdi></span>
												{/if}
											</div>
										{/if}
									</div>
								{/if}

								{#if has(item.status) || action(item)}
									<div class={['departures__ask', so_o?.ask, so_oi?.[item.id]?.ask]}>
										{#if has(item.status)}<p class={['departures__status', so_o?.status, so_oi?.[item.id]?.status]} data-so-text={so_text?.('items.status', item.id)}>{item.status}</p>{/if}
										{#if action(item)}
											<SoLink link={item.link} appearance="text" class={['departures__action', so_o?.action, so_oi?.[item.id]?.action]}
												aria-label={[item.linkLabel, item.name, item.date, item.start].filter(has).join(' · ')}
												data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			{:else if so_editing && !hasIntro && !has(note)}
				<p class="departures__empty">Name a trip to start the board.</p>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['departures__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.departures {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--departures-rule: var(--so-color-border);
		--departures-muted: var(--so-color-muted);
		--departures-accent: var(--so-color-brand);
	}
	.departures:where(.departures--tone-muted) {
		background: var(--so-color-surface-alt);
		--departures-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.departures:where(.departures--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--departures-rule: color-mix(in srgb, var(--so-color-on-inverse) 32%, transparent);
		--departures-muted: var(--so-color-on-inverse);
		--departures-accent: var(--so-color-accent);
	}
	.departures__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: departures / inline-size;
	}
	.departures__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.departures__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--departures-accent);
	}
	.departures__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 22ch;
		text-wrap: balance;
	}
	.departures__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 48ch;
		color: var(--departures-muted);
	}
	.departures__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	@container departures (min-width: 52rem) {
		.departures__intro:where(:has(.departures__heading + .departures__lead)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
		}
		.departures__eyebrow {
			grid-column: 1 / -1;
		}
		.departures__lead:where(.departures__heading + *) {
			margin-block-start: 0;
			align-self: end;
		}
	}

	.departures__filter {
		display: none;
		margin-block-end: 0;
	}
	@media screen {
		:global(:where(.so-js)) .departures__filter {
			display: flex;
		}
	}
	.departures__filter :where(button) {
		max-inline-size: 100%;
		min-block-size: 44px;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.departures__list {
		--departures-share: 5;
		container: board / inline-size;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--departures-rule);
	}
	.departures__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--departures-rule);
	}
	.departures__trip {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.departures__date {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--departures-accent);
	}
	.departures__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.departures__place {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.departures__place) :global(.departures__directions) {
		display: inline-block;
		align-content: center;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		max-inline-size: 100%;
		color: inherit;
	}
	.departures__details,
	.departures__status,
	.departures__label,
	.departures__axis,
	.departures__note,
	.departures__empty {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--departures-muted);
	}
	.departures__details,
	.departures__note {
		max-inline-size: 66ch;
	}

	.departures__times {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--so-space-sm);
		align-items: baseline;
	}
	.departures__time {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.departures__time:where(:nth-child(2)) {
		text-align: end;
	}
	.departures__time:where(:only-child) {
		grid-column: 1 / -1;
	}
	.departures__value {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.departures__clock {
		grid-column: 1 / -1;
	}
	.departures__track {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.departures__tick {
		block-size: var(--so-space-sm);
		border-inline-start: 1px solid var(--departures-rule);
	}
	.departures__duration {
		position: absolute;
		inset-inline-start: calc(100% * var(--departures-from));
		width: calc(100% * var(--departures-span));
		border-block-start: var(--so-space-2xs) solid var(--departures-accent);
	}
	.departures__axis {
		display: flex;
		justify-content: space-between;
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.departures__ask {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	:where(.departures__ask) :global(.departures__action) {
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	:where(.departures--layout-compact) .departures__item {
		padding-block: var(--so-space-sm);
		gap: var(--so-space-sm);
	}
	:where(.departures--layout-compact) .departures__time {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	:where(.departures--layout-compact) .departures__time:where(:nth-child(2)) {
		justify-content: end;
	}
	:where(.departures--layout-compact) .departures__value {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	@container board (min-width: 36rem) {
		.departures__item {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
		}
		.departures__times {
			grid-column: 2;
		}
		.departures__ask {
			grid-column: 1 / -1;
		}
	}
	@container board (min-width: 56rem) {
		.departures__item {
			--departures-rail: calc(100% * var(--departures-share) / 12);
			grid-template-columns: minmax(0, 1fr) var(--departures-rail);
		}
		:where(.departures__list--actions) .departures__item {
			grid-template-columns: minmax(0, 1fr) var(--departures-rail) minmax(0, 20%);
		}
		.departures__ask {
			grid-column: 3;
			flex-direction: column;
			align-items: end;
			text-align: end;
		}
	}
	@media print {
		.departures__item {
			break-inside: avoid;
		}
	}
</style>
