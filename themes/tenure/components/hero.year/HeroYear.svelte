<script>
	/**
	 * One year, twelve solid months across the screen. The months one source pays for stand in a row; the months
	 * another takes over drop out of it, in the bright colour, so who pays and when is a shape before it is a word.
	 * Each group’s name stands above or beneath its own months. The drawing has a text equivalent built from the
	 * same dates and labels, even when the owner leaves out the supporting text. With nothing dropped, the months are one plain row.
	 *
	 * As a line, the year is what comes in: it runs level, drops away when the first source stops and climbs back at
	 * the end, and what takes over is one solid span laid across the gap, with its name on it and its months beneath.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'When sick pay stops',
		headingLevel = 'h1',
		lead = 'Sam falls ill in March, and the employer pays until the end of May. From June, insurance pays part of Sam’s income each month, until work starts again in November.',
		primaryLabel = '',
		primaryLink = null,
		items = [],
		showEvent = true,
		months = 'Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec',
		firstLabel = 'The employer pays',
		dropLabel = 'Insurance pays',
		lastLabel = 'Back at work',
		dropFrom = 6,
		dropTo = 10,
		event = 'Sam falls ill',
		eventMonth = 3,
		variant_tone = 'inverse',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const names = $derived(String(months ?? '').split(/[,،，、\n]/).map((name) => name.trim()).filter(Boolean).slice(0, 12));
	const count = $derived(names.length);
	const drops = $derived(dropFrom >= 1 && dropTo >= dropFrom && dropFrom <= count);
	/** The column after the last month that drops. */
	const after = $derived(drops ? Math.min(dropTo, count) + 1 : count + 1);
	const asLine = $derived(variant_layout === 'line' && count > 0);
	/** How many months the line runs before the gap, across it and after. */
	const before = $derived(drops ? dropFrom - 1 : count);
	const across = $derived(drops ? after - dropFrom : 0);
	const later = $derived(count - before - across);
	const span = $derived(across > 1 ? `${names[dropFrom - 1]}–${names[after - 2]}` : (names[dropFrom - 1] ?? ''));
	const visibleEvent = $derived(showEvent && has(event) && eventMonth >= 1 && eventMonth <= count);
	const onRun = $derived(visibleEvent && eventMonth <= before);
	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const ways = $derived((Array.isArray(items) ? items : []).some((item) => has(item?.label)));
	const present = $derived(count || has(heading) || has(lead) || ways || primary);
	const dropped = (month) => drops && month >= dropFrom && month < after;

	// Say the full dates in reading order even on a phone, where only the initial fits in a block.
	const entries = $derived.by(() => {
		const ranges = [];
		function period(start, end, label) {
			if (start > end) return;
			const dates = start === end ? names[start] : `${names[start]}–${names[end]}`;
			ranges.push(has(label) ? `${dates}, ${label}` : dates);
		}
		period(0, before - 1, firstLabel);
		period(before, before + across - 1, dropLabel);
		period(before + across, count - 1, lastLabel);
		if (visibleEvent) ranges.push(`${names[eventMonth - 1]}, ${event}`);
		return ranges;
	});
	const description = $derived(entries.join(' · '));
</script>

<section
	class={['year', 'so-section', !present && 'year--empty', `year--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['year__inner', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['year__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if asLine}
			<div role="img" aria-label={description} class={['year__course', !drops && 'year__course--level', !before && 'year__course--from-gap', !later && 'year__course--to-gap', so_o?.year]} style:--year-before={`${before}fr`} style:--year-across={`${across}fr`} style:--year-wide={`${across * 2.6}fr`} style:--year-later={`${later}fr`}>
				<div class="year__ends" aria-hidden="true">
					{#if before && has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['year__end', so_o?.firstLabel]}>{firstLabel}</p>{/if}
					{#if later && has(lastLabel)}<p data-so-text={so_text?.('lastLabel')} class={['year__end', 'year__end--last', so_o?.lastLabel]}>{lastLabel}</p>{/if}
				</div>
				{#if before}
					<div class={['year__run', drops && 'year__run--falls']}>
						{#if onRun}
							<span class="year__mark" style:--year-at={(eventMonth - 0.5) / before} aria-hidden="true"></span>
							<p aria-hidden="true" class="year__happens" data-so-text={so_text?.('event')}>{event}</p>
						{/if}
					</div>
				{/if}
				{#if drops}
					<div class="year__gap" aria-hidden="true">
						<p data-so-text={so_text?.('dropLabel')} class={['year__span', so_o?.dropLabel]}>{dropLabel}</p>
						<p class="year__when">{span}</p>
					</div>
				{/if}
				{#if later}
					<div class="year__run year__run--climbs"></div>
				{/if}
			</div>
			{#if visibleEvent && !onRun}
				<p class="year__caption" aria-hidden="true"><span>{names[eventMonth - 1]}</span> · <span data-so-text={so_text?.('event')}>{event}</span></p>
			{/if}
			{#if onRun}<p class="year__caption year__caption--small" aria-hidden="true">{names[eventMonth - 1]} · {event}</p>{/if}
		{:else if count}
			<div role="img" aria-label={description} class={['year__months', !drops && 'year__months--level', count <= 7 && 'year__months--few', so_o?.year]} style:--year-count={count}>
				{#each names as name, i (i)}
					{@const letters = Array.from(name)}
					<div class={['year__month', dropped(i + 1) && 'year__month--dropped']} style:grid-column={i + 1} aria-hidden="true">
						{#if visibleEvent && i + 1 === eventMonth}<span class="year__event">{event}</span>{/if}
						<span class="year__name">{letters[0]}<span class="year__rest">{letters.slice(1, 3).join('')}</span><span class="year__full">{letters.slice(3).join('')}</span></span>
					</div>
				{/each}
				{#if has(firstLabel) && !(drops && dropFrom === 1)}<p aria-hidden="true" data-so-text={so_text?.('firstLabel')} class={['year__label', 'year__label--under', drops && dropFrom === 2 && 'year__label--upright', so_o?.firstLabel]} style:grid-column={`1 / ${drops ? dropFrom : count + 1}`}>{firstLabel}</p>{/if}
				{#if has(dropLabel) && drops}<p aria-hidden="true" data-so-text={so_text?.('dropLabel')} class={['year__label', 'year__label--over', after - dropFrom === 1 && 'year__label--upright', so_o?.dropLabel]} style:grid-column={`${dropFrom} / ${after}`}>{dropLabel}</p>{/if}
				{#if has(lastLabel) && after <= count}<p aria-hidden="true" data-so-text={so_text?.('lastLabel')} class={['year__label', 'year__label--under', after === count && 'year__label--upright', so_o?.lastLabel]} style:grid-column={`${after} / ${count + 1}`}>{lastLabel}</p>{/if}
			</div>
			<ul class="year__key" aria-hidden="true">
				{#each entries as entry, index (index)}
					<li>{entry}</li>
				{/each}
			</ul>
		{/if}
		{#if has(lead) || ways || primary}
			<div class={['year__foot', so_o?.foot]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['year__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if ways}
					<ul role="list" class={['year__ways', so_o?.list]}>
						{#each items ?? [] as item (item.id)}
							{#if has(item?.label)}<li class={['year__way', so_o?.item]}><SoLink link={item.link} appearance="plain" class={['year__link', so_o?.label, so_oi?.[item.id]?.label]}><span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span></SoLink></li>{/if}
						{/each}
					</ul>
				{/if}
				{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['year__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.year {
		padding-block: var(--so-space-lg) var(--so-space-xl);
		overflow-wrap: anywhere;
	}
	/* The colours of the drawing, at no specificity, so each tone below sets its own. */
	:where(.year) {
		--year-first: color-mix(in srgb, var(--so-color-text) 24%, var(--so-color-background));
		--year-on-first: var(--so-color-text);
		--year-second: var(--so-color-brand);
		--year-on-second: var(--so-color-on-brand);
		--year-bright: var(--so-color-brand);
		--year-ring: var(--so-color-focus);
	}
	:where(.year--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.year--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.year--tone-inverse) {
		--year-first: var(--so-color-on-inverse);
		--year-on-first: var(--so-color-inverse);
		--year-second: var(--so-color-accent);
		--year-on-second: var(--so-color-inverse);
		--year-bright: var(--so-color-accent);
		--year-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.year__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.year__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.14);
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}

	/* Three rows: the drop, the part every month shares, and the drop again. A month in the row takes the first two, a
	   dropped month the last two, and each group's name the row its months leave free. */
	.year__months {
		--year-height: 1;
		--year-drop: 1;
		display: grid;
		grid-template-columns: repeat(var(--year-count), minmax(0, 1fr));
		grid-template-rows: minmax(calc(3.25rem * var(--year-drop)), auto) calc(4.5rem * var(--year-height)) minmax(calc(3.25rem * var(--year-drop)), auto);
		column-gap: var(--so-space-2xs);
	}
	.year__months:where(.year__months--level) {
		grid-template-rows: auto minmax(calc(7.75rem * var(--year-height)), auto) auto;
	}
	.year__month {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		grid-row: 1 / span 2;
		padding-block: var(--so-space-2xs);
		background-color: var(--year-first);
		color: var(--year-on-first);
	}
	.year__month:where(.year__month--dropped) {
		grid-row: 2 / span 2;
		background-color: var(--year-second);
		color: var(--year-on-second);
	}
	.year__name {
		margin-block-start: auto;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: 1.2;
		text-align: center;
	}
	:is(.year__rest, .year__full, .year__event) {
		display: none;
	}
	.year__label {
		align-self: start;
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
		text-wrap: balance;
		hyphens: auto;
	}
	/* A group of one month is too narrow for a line of words, so they stand up beside it. */
	.year__label:where(.year__label--upright) {
		writing-mode: vertical-rl;
		white-space: nowrap;
		font-size: var(--so-text-small-size);
		padding-block: 0;
	}
	/* Short runs leave room beneath a single block. The width of each block decides how much of the date fits. */
	.year__label:where(.year__months--few .year__label) {
		writing-mode: horizontal-tb;
		white-space: normal;
		hyphens: auto;
	}
	@container (min-width: 2.5rem) {
		.year__rest {
			display: inline;
		}
		.year__name {
			padding-inline: var(--so-space-2xs);
			text-align: start;
		}
	}
	@container (min-width: 6rem) {
		.year__full {
			display: inline;
		}
	}
	.year__label:where(.year__label--under) {
		grid-row: 3;
	}
	.year__label:where(.year__label--over) {
		align-self: end;
		grid-row: 1;
		color: var(--year-bright);
	}

	.year__foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-sm) var(--so-grid-gutter);
	}
	.year__lead {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	.year__ways {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.year__way) :global(a.year__link),
	:where(.year__way) :global(.year__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
	}
	:where(.year__way) :global(a.year__link) {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
	:where(.year__way) :global(a.year__link:where(:focus-visible)) {
		outline: 2px solid var(--year-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.year__way) :global(a.year__link:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	@media (max-width: 559.98px) {
		:where(.year__foot) :global(.year__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.year {
			padding-block: var(--so-space-xl);
		}
		.year__inner {
			row-gap: var(--so-space-lg);
		}
		.year__heading {
			font-size: calc(var(--so-text-display-size) * 1.64);
		}
		.year__months {
			grid-template-rows: minmax(calc(5rem * var(--year-drop)), auto) calc(7.5rem * var(--year-height)) minmax(calc(5rem * var(--year-drop)), auto);
			column-gap: var(--so-space-2xs);
		}
		.year__months:where(.year__months--level) {
			grid-template-rows: auto minmax(calc(11rem * var(--year-height)), auto) auto;
		}
		.year__month {
			padding-block: var(--so-space-xs);
		}
		.year__label {
			padding-block: var(--so-space-xs);
			font-size: calc(var(--so-text-h2-size) * 0.92);
		}
		.year__foot {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		}
		:where(.year__foot) :global(.year__action) {
			justify-self: start;
		}
	}

	/* The line: level, down, along the floor of the gap, up and level again, drawn with borders so it meets at the
	   corners at any width; the span lies across the top of the gap, flush with the line on both sides. */
	.year__course {
		--year-height: 1;
		--year-drop: 1;
		--year-stroke: 0.75rem;
		display: grid;
		/* On a phone the gap takes more than its share, so what fills it can be read. */
		--year-start: min(20%, 3.5rem);
		--year-middle: min(50%, 10rem);
		--year-end: min(20%, 4.5rem);
		grid-template-columns: minmax(var(--year-start), var(--year-before)) minmax(var(--year-middle), var(--year-wide)) minmax(var(--year-end), var(--year-later));
		grid-template-rows: auto auto;
	}
	.year__course:where(.year__course--from-gap) {
		--year-start: 0px;
	}
	.year__course:where(.year__course--to-gap) {
		--year-end: 0px;
	}
	/* The names of the two ends share the line's whole length, as the room over the gap is free. */
	.year__ends {
		grid-row: 1;
		grid-column: 1 / -1;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--so-space-sm);
		padding-block-end: var(--so-space-xs);
	}
	.year__end {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.1;
		text-wrap: balance;
	}
	.year__end:where(.year__end--last) {
		margin-inline-start: auto;
		text-align: end;
	}
	.year__run {
		position: relative;
		grid-row: 2;
		grid-column: 1;
		border-block-start: var(--year-stroke) solid var(--year-first);
	}
	.year__run:where(.year__run--falls) {
		border-inline-end: var(--year-stroke) solid var(--year-first);
	}
	.year__run:where(.year__run--climbs) {
		grid-column: 3;
		border-inline-start: var(--year-stroke) solid var(--year-first);
	}
	.year__gap {
		container-type: inline-size;
		grid-row: 2;
		grid-column: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(calc(3.5rem * var(--year-drop)), auto);
		border-block-end: var(--year-stroke) solid var(--year-first);
	}
	/* The span reaches over the line on both sides, so nothing shows between them. */
	.year__span {
		display: grid;
		align-content: center;
		min-height: calc(6.5rem * var(--year-height));
		margin-inline: calc(-1 * var(--year-stroke));
		padding: var(--so-space-sm) var(--so-space-xs);
		position: relative;
		hyphens: auto;
		background-color: var(--year-second);
		color: var(--year-on-second);
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		font-weight: var(--so-text-display-weight);
		line-height: 1.06;
		text-wrap: balance;
	}
	.year__when {
		align-self: center;
		padding: var(--so-space-2xs) var(--so-space-xs);
		color: var(--year-bright);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: 1.15;
	}
	.year__mark {
		position: absolute;
		inset-block-start: calc(-1.5 * var(--year-stroke));
		inset-inline-start: clamp(var(--year-stroke), calc(var(--year-at) * 100%), calc(100% - var(--year-stroke)));
		width: calc(2 * var(--year-stroke));
		height: calc(2 * var(--year-stroke));
		margin-inline-start: calc(-1 * var(--year-stroke));
		border: 2px solid var(--year-first);
		border-radius: var(--so-radius-pill);
		background-color: var(--year-on-first);
	}
	.year__happens {
		padding-block-start: var(--so-space-md);
		padding-inline-end: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-style: italic;
		line-height: 1.15;
	}
	@media (min-width: 768px) {
		.year__course {
			--year-stroke: 1.5rem;
		--year-middle: min(38%, 21rem);
			grid-template-columns: minmax(var(--year-start), var(--year-before)) minmax(var(--year-middle), var(--year-across)) minmax(var(--year-end), var(--year-later));
		}
		.year__end {
			font-size: calc(var(--so-text-h2-size) * 0.92);
		}
		.year__gap {
			grid-template-rows: auto minmax(calc(5.5rem * var(--year-drop)), auto);
		}
		.year__span {
			min-height: calc(8.5rem * var(--year-height));
			padding: var(--so-space-md) var(--so-space-lg);
			font-size: min(calc(var(--so-text-display-size) * 0.94), 14cqi);
			line-height: 1;
		}
		.year__when {
			padding-inline: var(--so-space-md);
			font-size: var(--so-text-h3-size);
		}
		.year__happens {
			padding-block-start: var(--so-space-lg);
			font-size: var(--so-text-h3-size);
		}
	}

	@media (min-width: 1024px) {
		.year__span {
			min-height: calc(10rem * var(--year-height));
			font-size: min(calc(var(--so-text-display-size) * 1.04), 14cqi);
		}
		.year__event {
			display: block;
			hyphens: auto;
			padding-inline: var(--so-space-2xs);
			font-family: var(--so-text-h3-family);
			font-size: clamp(var(--so-text-small-size), 23cqi, var(--so-text-h3-size));
			font-style: italic;
			line-height: 1.1;
		}
		.year__foot:where(:has(> :global(:nth-child(3)))) {
			/* Five, five and two, as the year in this theme's own example falls, so the links begin under June. */
			grid-template-columns: minmax(0, 5fr) minmax(0, 5fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xs);
		}
		.year__lead {
			padding-inline-end: var(--so-space-xl);
		}
		.year__ways {
			margin-block-start: calc(-1 * var(--so-space-xs));
		}
	}
	.year__course:where(.year__course--level) {
		--year-middle: 0px;
	}
	.year__span:where(.year__course--from-gap .year__span) {
		margin-inline-start: 0;
	}
	.year__span:where(.year__course--to-gap .year__span) {
		margin-inline-end: 0;
	}
	.year__caption {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-style: italic;
	}
	.year__caption--small,
	.year__key {
		display: none;
	}
	/* With extra-large text or a very narrow page, put the labels on their own lines. */
	@container (max-width: 18rem) {
		.year__happens,
		.year__label {
			display: none;
		}
		.year__caption--small {
			display: block;
		}
		.year__key {
			display: grid;
			row-gap: var(--so-space-2xs);
			list-style: none;
			margin: 0;
			padding: 0;
			font-size: var(--so-text-small-size);
		}
	}
	.year:where(.year--empty) {
		padding-block: 0;
	}
</style>
