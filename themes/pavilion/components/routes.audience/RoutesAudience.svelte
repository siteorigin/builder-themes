<script>
	/**
	 * Audience routes: two to four ways in for different visitors, drawn as one ruled panel. Each route is a label for
	 * who it is for, a title, optional practical lines (when it runs, how to join, in tabular figures so routes
	 * compare at a glance), one sentence and an arrow, and the whole route is its link (a route with no link still
	 * shows, as text). Wide screens set the routes side by side in the panel; a phone, and the Rows layout at any width,
	 * stack them as ruled rows in a clear order with the sentence kept.
	 *
	 * The Week layout is a timetable of regular routes (a weekly gathering, the groups that meet midweek): each row
	 * leads with its day and time on a rail down the start edge, so the week reads down one column, then who it is for,
	 * the title, the sentence and how to join. On a phone the day and time are the row's first line.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Find your way in',
		headingLevel = 'h2',
		lead = 'Choose the route that fits you. Each one says what happens next.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'panel',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each route's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const count = $derived(Math.min(Math.max(items?.length ?? 0, 1), 4));
	/** The Week layout reads the day and time first, on the rail; the others read them under the title. */
	const week = $derived(variant_layout === 'week');
</script>

<section
	class={['routes', 'so-section', `routes--tone-${variant_tone}`, `routes--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['routes__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['routes__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="routes__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['routes__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['routes__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul role="list" class={['routes__list', `routes__list--count-${count}`, so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['routes__item', has(item.link) && 'routes__item--linked', has(item.linkLabel) && 'routes__item--labelled']}>
						<SoLink card="div" link={item.link} class={['routes__route', so_o?.route, so_oi?.[item.id]?.route]}>
							<div class="routes__text">
								{#if has(item.audience)}<p data-so-text={so_text?.('items.audience', item.id)} class={['routes__audience', so_o?.routeAudience, so_oi?.[item.id]?.routeAudience]}>{item.audience}</p>{/if}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['routes__title', so_o?.routeTitle, so_oi?.[item.id]?.routeTitle]}>{item.title}</svelte:element>
								<p class={['routes__facts', so_o?.routeFacts, so_oi?.[item.id]?.routeFacts]}>
									{#if has(item.day) || has(item.schedule)}
										<!-- The day and its time. In the Week layout it is the rail the row is read by, shown first. -->
										<span class={['routes__schedule', so_o?.routeWhen, so_oi?.[item.id]?.routeWhen]}>
											{#if has(item.day)}<span data-so-text={so_text?.('items.day', item.id)} class="routes__day">{item.day}</span>{/if}{#if has(item.day) && has(item.schedule)}<span class={['routes__comma', week && 'so-visually-hidden']}>, </span>{/if}{#if has(item.schedule)}<span data-so-text={so_text?.('items.schedule', item.id)} class="routes__time">{item.schedule}</span>{/if}
										</span>
									{/if}
									{#if has(item.joining)}<span data-so-text={so_text?.('items.joining', item.id)} class="routes__joining">{item.joining}</span>{/if}
								</p>
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['routes__description', so_o?.routeText, so_oi?.[item.id]?.routeText]}>{item.description}</p>{/if}
							</div>
							{#if has(item.link) || has(item.linkLabel)}
								<div class="routes__go">
									{#if has(item.linkLabel)}<span data-so-text={so_text?.('items.linkLabel', item.id)} class={['routes__action', so_o?.routeAction, so_oi?.[item.id]?.routeAction]}>{item.linkLabel}</span>{/if}
									{#if has(item.link)}<span class="routes__arrow" aria-hidden="true"></span>{/if}
								</div>
							{/if}
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* The band: its own ground, from the core tokens. */
	.routes {
		/* The panel's lines and cells: opaque on every tone, since the lines are the gaps between the cells. */
		--routes-cell: var(--so-color-surface);
		--routes-rule: var(--so-color-border);
		--routes-cell-hover: var(--so-color-surface-alt);
		--routes-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.routes:where(.routes--tone-muted) {
		background-color: var(--so-color-surface-alt);
		/* A white panel on the soft ground, so its hover is the page's own. */
		--routes-cell-hover: var(--so-color-background);
	}
	.routes:where(.routes--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--routes-cell: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--routes-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--routes-cell-hover: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--routes-label: var(--so-color-accent);
	}

	.routes__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.routes__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44em;
	}
	.routes__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--routes-label);
	}
	.routes__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.routes__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.routes--tone-inverse) .routes__lead {
		color: var(--so-color-on-inverse);
	}

	/* The panel: hairline-ruled, the rules being the 1px between the cells. */
	.routes__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		background: var(--routes-rule);
		border: 1px solid var(--routes-rule);
		border-radius: var(--so-radius-md);
		overflow: hidden;
	}
	.routes__item {
		display: flex;
		background: var(--routes-cell);
	}
	/* Beside each other from 900px, as many columns as routes (four wait for 1200px), unless the Rows layout stacks them. */
	@media (min-width: 900px) {
		:where(.routes--layout-panel) .routes__list--count-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.routes--layout-panel) .routes__list--count-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		:where(.routes--layout-panel) .routes__list--count-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (min-width: 1200px) {
		:where(.routes--layout-panel) .routes__list--count-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}

	/* A route: its text, then its action and arrow. On a phone and in rows the arrow sits at the end of the row. */
	:where(.routes__item) :global(.routes__route) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-md);
		align-items: center;
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: var(--so-space-lg);
		color: inherit;
		text-decoration: none;
		transition: background-color 160ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* With a label the action and arrow take a row of their own, so the text keeps the whole width. */
	:where(.routes__item--labelled) :global(.routes__route) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.routes__item--labelled) .routes__go {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-md);
	}
	.routes__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.routes__audience {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--routes-label);
	}
	.routes__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.routes__description {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:where(.routes--tone-inverse) .routes__description {
		color: var(--so-color-on-inverse);
	}
	/* The practical line: when it runs over how to join, close under the title, set as data (tabular figures). */
	.routes__facts {
		display: flex;
		flex-direction: column;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	/* A route with neither line keeps no gap for them. */
	.routes__facts:where(:not(:has(span))) {
		display: none;
	}
	.routes__schedule {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.routes__joining {
		color: var(--so-color-muted);
	}
	:where(.routes--tone-inverse) .routes__joining {
		color: var(--so-color-on-inverse);
	}

	.routes__go {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.routes__arrow {
		margin-inline-start: auto;
		font-size: 1.375em;
		line-height: 1;
	}
	.routes__arrow::before {
		content: '→';
		content: '→' / '';
	}
	/* Right to left, the arrow points the way the text runs. */
	.routes__arrow:where(:dir(rtl)) {
		scale: -1 1;
	}

	/* Hover and focus belong to the routes that are links. */
	@media (hover: hover) {
		:where(.routes__item--linked:hover) :global(.routes__route) {
			background-color: var(--routes-cell-hover);
		}
		:where(.routes__item--linked:hover) .routes__title {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	/* The ring sits inside the cell, where the panel's clipping cannot cut it. */
	:where(.routes__item) :global(.routes__route:where(:focus-visible)) {
		outline-offset: -4px;
		border-radius: 0;
	}

	/*
	 * On wide screens the routes read as columns, and each part keeps to one row across them (a subgrid of five rows:
	 * who it is for, title, times, sentence, action), so a title that wraps in one column never pushes that route's
	 * times below its neighbours'. The action and arrow rest at the foot of each.
	 */
	@media (min-width: 900px) {
		.routes__item:where(.routes--layout-panel *) {
			display: grid;
			grid-row: span 5;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.routes--layout-panel .routes__item) :global(.routes__route) {
			grid-row: 1 / -1;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: 0;
			align-items: start;
			padding: var(--so-space-xl) var(--so-space-lg);
		}
		.routes__text:where(.routes--layout-panel *) {
			display: contents;
		}
		.routes__audience:where(.routes--layout-panel *) {
			grid-row: 1;
		}
		.routes__title:where(.routes--layout-panel *) {
			grid-row: 2;
			margin-block-start: var(--so-space-xs);
		}
		.routes__facts:where(.routes--layout-panel *) {
			grid-row: 3;
			margin-block-start: var(--so-space-xs);
		}
		.routes__description:where(.routes--layout-panel *) {
			grid-row: 4;
			margin-block-start: var(--so-space-xs);
		}
		:where(.routes--layout-panel) .routes__go {
			grid-row: 5;
			grid-column: auto;
			align-self: end;
			margin-block-start: var(--so-space-xl);
		}
	}

	/* From 1200px the columns have room for the full inline padding again. */
	@media (min-width: 1200px) {
		:where(.routes--layout-panel .routes__item) :global(.routes__route) {
			padding-inline: var(--so-space-xl);
		}
	}

	/* The Rows layout, wide: the label beside the title and sentence, the arrow at the end of the row. */
	@media (min-width: 900px) {
		:where(.routes--layout-rows .routes__item) :global(.routes__route) {
			grid-template-columns: 14em minmax(0, 1fr) auto;
			align-items: start;
			column-gap: var(--so-space-xl);
			padding: var(--so-space-lg) var(--so-space-xl);
		}
		:where(.routes--layout-rows) .routes__text {
			display: contents;
		}
		:where(.routes--layout-rows) .routes__audience {
			grid-column: 1;
			grid-row: 1 / span 3;
		}
		:where(.routes--layout-rows) .routes__title {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.routes--layout-rows) .routes__facts {
			grid-column: 2;
			grid-row: 2;
			margin-block-start: var(--so-space-xs);
		}
		:where(.routes--layout-rows) .routes__description {
			grid-column: 2;
			grid-row: 3;
			margin-block-start: var(--so-space-xs);
		}
		:where(.routes--layout-rows) .routes__go,
		:where(.routes--layout-rows .routes__item--labelled) .routes__go {
			grid-column: 3;
			grid-row: 1 / span 3;
			align-self: center;
			margin-block-start: 0;
			gap: var(--so-space-lg);
		}
	}

	/*
	 * The Week layout. A row is read by its day and time, so they come first: on a phone the day and its time on the
	 * first line (the time wraps under a long day), then the title, then who it is for and how to join on one line, then
	 * the sentence, compact so the week scans in a screen or two. Figures are tabular so the times compare down the week.
	 */
	:where(.routes--layout-week .routes__item) :global(.routes__route) {
		padding-block: var(--so-space-md);
	}
	:where(.routes--layout-week) .routes__text {
		flex-flow: row wrap;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-2xs);
		align-items: baseline;
	}
	:where(.routes--layout-week) .routes__facts {
		display: contents;
	}
	:where(.routes--layout-week) .routes__schedule {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		flex: 1 1 100%;
		order: 0;
		font-weight: inherit;
	}
	:where(.routes--layout-week) .routes__day {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--so-color-text);
	}
	:where(.routes--tone-inverse) .routes__day {
		color: var(--so-color-on-inverse);
	}
	:where(.routes--layout-week) .routes__time {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--routes-label);
	}
	:where(.routes--layout-week) .routes__title {
		flex: 1 1 100%;
		order: 1;
	}
	:where(.routes--layout-week) .routes__audience {
		order: 2;
	}
	:where(.routes--layout-week) .routes__joining {
		order: 3;
	}
	:where(.routes--layout-week) .routes__description {
		flex: 1 1 100%;
		order: 4;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/*
	 * Wide: the day and time are a rail down the start edge, the day on the title's baseline and its time under it, so
	 * the eye runs down the days; who it is for and how to join share the line under the title, then the sentence. The
	 * arrow ends the row.
	 */
	@media (min-width: 900px) {
		:where(.routes--layout-week .routes__item) :global(.routes__route) {
			padding: var(--so-space-lg) var(--so-space-xl);
		}
		:where(.routes--layout-week) .routes__text {
			display: grid;
			grid-template-columns: 12rem var(--so-space-md) max-content minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			row-gap: var(--so-space-2xs);
			align-items: baseline;
		}
		:where(.routes--layout-week) .routes__schedule {
			grid-column: 1;
			grid-row: 1 / span 3;
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-2xs);
		}
		:where(.routes--layout-week) .routes__day {
			line-height: var(--so-text-h3-line-height);
		}
		:where(.routes--layout-week) .routes__title {
			grid-column: 3 / -1;
			grid-row: 1;
		}
		:where(.routes--layout-week) .routes__audience {
			grid-column: 3;
			grid-row: 2;
		}
		:where(.routes--layout-week) .routes__joining {
			grid-column: 4;
			grid-row: 2;
		}
		:where(.routes--layout-week) .routes__description {
			grid-column: 3 / -1;
			grid-row: 3;
			margin-block-start: var(--so-space-xs);
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
	}
</style>
