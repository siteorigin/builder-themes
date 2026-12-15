<script>
	/**
	 * Route choice: the fork a visitor meets after the opening, two (or three) ways in, each written so they can tell
	 * which is theirs before they choose. An eyebrow, a heading and a lead; then one panel per route: a short tag with
	 * its icon, the route's title, a sentence on what it covers, the signs it is yours as a ticked list, what happens
	 * first, and its one action with an optional line under it (the hours, say). Route links, when turned on, list the
	 * routes' titles under the intro while the panels stack, each a link to its panel.
	 *
	 * Lead first (the default) draws the first route as the one to reach for: a dark panel with the primary action,
	 * the others as light panels with an outlined one. Equal weight draws every route the same, for a choice with no
	 * favourite (homes or businesses). On a phone the routes stack in order, the first one first; from a tablet's width
	 * they sit side by side (three only once all three have room), each panel's parts on shared rows so the signs, the
	 * first step and the actions start level across them.
	 *
	 * Ruled rows (the layout option) draws the same routes as hairline rows instead of panels, for a choice a visitor
	 * makes at a glance (homes or workplaces): the tag, title and summary at the start, the signs and first step in the
	 * middle, the action at the end edge. Its lead route is marked by its filled action alone.
	 *
	 * Calendars (the layout option) gives each route a month to itself with its days marked, for a choice of how often:
	 * once, every week, now and then. Only the marked days belong in the reading order, with their caption.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Which job is yours?',
		headingLevel = 'h2',
		lead = '',
		signsLabel = 'Choose this if',
		startLabel = 'What happens first',
		jumpLinks = false,
		routes = [],
		monthLength = 30,
		monthLabel = '',
		variant_tone = 'default',
		variant_emphasis = 'lead',
		variant_layout = 'panels',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each route's title sits one level under the section's heading, or at its level when the section shows none. */
	const routeLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Only routes with a title show: a route cleared in the editor leaves no empty panel. */
	const shown = $derived((routes ?? []).filter((route) => has(route.title)));
	/**
	 * The lead route is the first one shown, and only when the choice has a favourite. Its panel is dark (light on a dark
	 * section), and its tone class lets the theme draw its button, ticks and focus ring in that ground's colours.
	 */
	const isLead = (index) => variant_emphasis === 'lead' && index === 0 && shown.length > 1;
	/** In ruled rows no route is a panel, so the lead's dark ground is the panels' alone. */
	const rows = $derived(variant_layout === 'rows');
	const months = $derived(variant_layout === 'months');
	const isLeadPanel = (index) => !rows && !months && isLead(index);
	// A calendar always has its own paper. In a panel, the lead colour reverses on a dark section.
	const onPaper = (index) => months || (!rows && (isLeadPanel(index) === (variant_tone === 'inverse')));
	const action = (item) => has(item.linkLabel) && (has(item.link?.href) || so_editing);
	const length = $derived(Math.max(28, Math.min(31, Math.trunc(Number(monthLength)) || 30)));
	// Accept pasted lists and Arabic or Persian digits. Read each marked day once.
	function marked(days) {
		const digits = String(days ?? '').replace(/[٠-٩۰-۹]/g, (n) => String(n.charCodeAt(0) % 16));
		const numbers = (digits.match(/\d+/g) ?? []).map(Number).filter((n) => n >= 1 && n <= length);
		return [...new Set(numbers)].sort((a, b) => a - b);
	}
</script>

<!-- With nothing to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if has(shown) || so_editing}
<section
	class={['routes', 'so-section', `routes--tone-${variant_tone}`, `routes--emphasis-${variant_emphasis}`, `routes--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['routes__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['routes__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['routes__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['routes__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['routes__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if jumpLinks && shown.length > 1}
			<ul role="list" class={['routes__jump', shown.length > 2 && 'routes__jump--three', so_o?.jump]}>
				{#each shown as route (route.id)}
					<li class="routes__jump-row">
						<SoLink link={{ href: `#${uid}-${route.id}` }} appearance="plain" class="routes__jump-link">
							<span>{route.title}</span><SoIcon name="arrow-down" class="routes__jump-icon" />
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(shown)}
			<ul role="list" class={['routes__list', shown.length > 2 && 'routes__list--three', so_o?.list]}>
				{#each routes as item (item.id)}
					{#if shown.includes(item)}
						{@const index = shown.indexOf(item)}
						<li
							id={uid + '-' + item.id}
							tabindex={jumpLinks && shown.length > 1 ? -1 : undefined}
							aria-labelledby={uid + '-' + item.id + '-title'}
							class={[
								'routes__route',
								isLeadPanel(index) && 'routes__route--lead',
								onPaper(index) && 'so-surface',
								isLeadPanel(index) && variant_tone !== 'inverse' && 'routes__route--tone-inverse',
								so_o?.route,
								so_oi?.[item.id]?.route
							]}
						>
							<div class="routes__body">
								{#if has(item.tag)}
									<p class="routes__tag">
										<span class="routes__key" aria-hidden="true"><SoIcon name={item.icon || 'arrow-right'} /></span>
										<span data-so-text={so_text?.('routes.tag', item.id)}>{item.tag}</span>
									</p>
								{/if}
								<svelte:element this={routeLevel} id={uid + '-' + item.id + '-title'} data-so-text={so_text?.('routes.title', item.id)} class={['routes__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
								{#if has(item.summary)}<p data-so-text={so_text?.('routes.summary', item.id)} class={['routes__summary', so_o?.summary]}>{item.summary}</p>{/if}
								{#if months}
									{@const on = marked(item.days)}
									<div class={['routes__month', so_o?.month]}>
										{#if has(monthLabel)}
											<p class="routes__month-label">
												<span data-so-text={so_text?.('monthLabel')}>{monthLabel}</span>
												{#if on.length}<span class="so-visually-hidden"> {on.join(', ')}</span>{/if}
											</p>
										{:else if on.length}
											<span class="so-visually-hidden">{item.title} {on.join(', ')}</span>
										{/if}
										{#each { length }, day (day)}
											<span class={['routes__day', on.includes(day + 1) && 'routes__day--on']} aria-hidden="true">{day + 1}</span>
										{/each}
									</div>
								{/if}
								{#if has(item.signs)}
									<div class="routes__signs">
										{#if has(signsLabel)}<p data-so-text={so_text?.('signsLabel')} class="routes__label">{signsLabel}</p>{/if}
										<SoRichText data-so-text={so_text?.('routes.signs', item.id)} value={item.signs} list="check" class="routes__checks" />
									</div>
								{/if}
								{#if has(item.start)}
									<div class="routes__start">
										{#if has(startLabel)}<p data-so-text={so_text?.('startLabel')} class="routes__label">{startLabel}</p>{/if}
										<p data-so-text={so_text?.('routes.start', item.id)} class="routes__start-text">{item.start}</p>
									</div>
								{/if}
							</div>
							{#if action(item) || has(item.note)}
								<div class={['routes__action', so_o?.action]}>
									{#if action(item)}
										<SoLink data-so-text={so_text?.('routes.linkLabel', item.id)} link={item.link} appearance={isLead(index) || shown.length < 2 ? 'primary' : 'secondary'} class={['routes__button', so_o?.button]}>{item.linkLabel}</SoLink>
									{/if}
									{#if has(item.note)}<p data-so-text={so_text?.('routes.note', item.id)} class="routes__note">{item.note}</p>{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's route choice: the fork drawn as panels on the theme's squared ground, the way a counter has a window for
	 * each kind of job. Each panel is read top to bottom the same way (tag, title, what it covers, the signs it is
	 * yours, what happens first, the action), and from a tablet's width the actions start level across the panels. The
	 * lead route is the dark one with the filled button and an amber key on its tag: the theme's highlight, kept to a
	 * small square. The other panels are light, outlined, with a brand edge along the top. Rules are hairlines; the
	 * signs are ticked rows.
	 */
	:where(.routes--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.routes--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.routes--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.routes) {
		--routes-quiet: var(--so-color-muted);
		--routes-ink: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.routes--tone-inverse) {
		--routes-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--routes-ink: currentColor;
	}
	:where(.routes--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
		--routes-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--routes-ink: currentColor;
	}
	.routes {
		align-content: center;
		container: routes / inline-size;
		padding-block: var(--so-space-section);
	}
	.routes__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.routes__intro { display: grid; gap: var(--so-space-sm); max-inline-size: 44rem; }
	.routes__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--routes-ink);
	}
	.routes__eyebrow::before { content: ''; flex: none; inline-size: 0.6em; block-size: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.routes__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.routes__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.routes__lead { max-inline-size: 36em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--routes-quiet); text-wrap: pretty; }

	/*
	 * Links to each route, for a phone where the routes stack: the titles as ruled rows with an arrow at the end edge,
	 * so a visitor who already knows which one is theirs goes straight to it. Gone once the routes sit side by side.
	 */
	.routes__jump { display: grid; margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--so-color-border); }
	:where(.routes--tone-inverse) .routes__jump { border-color: color-mix(in srgb, currentColor 26%, transparent); }
	.routes__jump-row { border-block-start: 1px solid var(--so-color-border); }
	:where(.routes--tone-inverse) .routes__jump-row { border-color: color-mix(in srgb, currentColor 26%, transparent); }
	:where(.routes__jump-row) :global(.routes__jump-link) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-block-size: 2.75rem;
		font-weight: var(--so-text-h3-weight);
		color: var(--routes-ink);
		text-decoration: none;
	}
	:where(.routes__jump-row) :global(.routes__jump-icon) { flex: none; inline-size: 1.1rem; block-size: 1.1rem; }
	@media (hover: hover) {
		:where(.routes__jump-row) :global(.routes__jump-link:where(:hover)) { text-decoration: underline; text-underline-offset: 0.2em; }
	}

	.routes__route:where(:focus-visible) { outline: 2px solid currentColor; outline-offset: -5px; }
	/* The panels: one under the other on a phone, the first one first. A single route keeps a reading width. */
	.routes__list { --routes-summary-split: 5; display: grid; gap: var(--so-space-md); margin: 0; padding: 0; list-style: none; }
	:where(.routes--layout-panels) .routes__list:where(:has(> .routes__route:only-child)) { max-inline-size: 40rem; }
	.routes__route {
		--route-rule: var(--so-color-border);
		--route-quiet: var(--so-color-muted);
		display: grid;
		align-content: start;
		min-inline-size: 0;
		padding: clamp(var(--so-space-md), 4cqi, var(--so-space-lg));
		border: 1px solid color-mix(in srgb, var(--so-color-text) 32%, transparent);
		border-block-start: 3px solid var(--so-surface-ink, var(--so-color-brand));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* On a dark section the light panels become outlined ones on the dark ground. */
	:where(.routes--tone-inverse) .routes__route {
		--route-rule: color-mix(in srgb, currentColor 26%, transparent);
		--route-quiet: color-mix(in srgb, currentColor 80%, transparent);
		border-color: color-mix(in srgb, currentColor 45%, transparent);
		border-block-start-color: currentColor;
		background: color-mix(in srgb, currentColor 5%, transparent);
		color: inherit;
	}
	/* The lead route: the dark panel, on any ground but a dark one, where it is the light one instead. */
	.routes__route--lead {
		--route-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--route-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, transparent);
		border-color: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.routes--tone-inverse) .routes__route--lead {
		--route-rule: var(--so-color-border);
		--route-quiet: var(--so-color-muted);
		border-color: var(--so-color-surface);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}

	.routes__body { display: grid; align-content: start; min-inline-size: 0; }

	/* The tag: the route's name for itself, small, after a squared key holding its icon. */
	.routes__tag {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.routes__key {
		display: grid;
		place-items: center;
		flex: none;
		inline-size: 2.25rem;
		block-size: 2.25rem;
		border: 1px solid var(--route-rule);
		border-radius: var(--so-radius-sm);
	}
	:where(.routes__key) :global(.so-icon) { inline-size: 1.15rem; block-size: 1.15rem; }
	:where(.routes__route--lead) .routes__key { border-color: var(--so-color-accent); background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-text)); }

	.routes__title {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.2);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.routes__summary {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--route-quiet);
		text-wrap: pretty;
	}

	/* A small label over the signs and over the first step, in the theme's eyebrow letters. */
	.routes__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--route-quiet);
	}
	.routes__signs { display: grid; align-content: start; gap: var(--so-space-xs); margin-block-start: var(--so-space-lg); }
	/* The signs: ticked rows under hairlines. */
	:where(.routes__signs) :global(.routes__checks) { gap: 0; margin: 0; }
	:where(.routes__signs) :global(.routes__checks :where(li)) {
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid var(--route-rule);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	/* The theme's tick sits on the first line of the row's words; the row's own padding moves it down with them. */
	:where(.routes__signs) :global(.routes__checks :where(li)::before),
	:where(.routes__signs) :global(.routes__checks :where(li)::after) { translate: 0 var(--so-space-xs); }

	/* What happens first: one line after a dashed rule, the theme's mark for "the next thing". */
	.routes__start {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dashed color-mix(in srgb, currentColor 45%, transparent);
	}
	.routes__start-text { font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); text-wrap: pretty; }

	/* The action closes the panel: the full width of a phone's panel, its own width from a tablet's. */
	.routes__action { display: grid; min-inline-size: 0; align-content: start; justify-items: start; gap: var(--so-space-xs); padding-block-start: var(--so-space-lg); }
	:where(.routes__action) :global(.routes__button) { min-block-size: 2.75rem; max-inline-size: 100%; }
	.routes__note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--route-quiet); }
	@container routes (max-inline-size: 30rem) {
		.routes__action { justify-items: stretch; }
		:where(.routes__action) :global(.routes__button) { display: flex; inline-size: 100%; justify-content: center; }
	}

	/*
	 * From a tablet's width: two routes side by side. Each panel's words run on together, however long; the actions
	 * share one row across the panels, so the buttons start level and a note sits under its own button.
	 * Three routes stay stacked until all three have room for a readable line.
	 */
	@container routes (min-inline-size: 44rem) {
		:where(.routes--layout-panels) .routes__jump:where(:not(.routes__jump--three)) { display: none; }
		:where(.routes--layout-panels) .routes__list:where(:not(.routes__list--three)) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		/* A single route takes the one track of its reading-width list. */
		:where(.routes--layout-panels) .routes__list:where(:has(> .routes__route:only-child)) { grid-template-columns: minmax(0, 1fr); }
		/* Each part on a row the panels share, so a longer summary in one panel never pushes its signs, its first step or
		   its action out of line with its neighbour's. A part a route leaves out keeps its row empty. */
		:where(.routes--layout-panels) .routes__route { grid-row: span 6; grid-template-rows: subgrid; row-gap: 0; }
		:where(.routes--layout-panels) .routes__body { display: contents; }
		:where(.routes--layout-panels) .routes__tag { grid-row: 1; }
		:where(.routes--layout-panels) .routes__title { grid-row: 2; }
		:where(.routes--layout-panels) .routes__summary { grid-row: 3; }
		:where(.routes--layout-panels) .routes__signs { grid-row: 4; }
		:where(.routes--layout-panels) .routes__start { grid-row: 5; }
		:where(.routes--layout-panels) .routes__action { grid-row: 6; }
	}
	@container routes (min-inline-size: 66rem) {
		:where(.routes--layout-panels, .routes--layout-months) .routes__jump { display: none; }
		.routes__list--three { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
	}

	/*
	 * Ruled rows: the routes as hairline rows with a short brand tick at the start of each rule, like the theme's steps
	 * and service lists. On a phone each row reads top to bottom; from a tablet's width the tag, title and summary take
	 * the start, the signs and first step the middle and the action the end edge.
	 */
	:where(.routes--layout-rows) .routes__list { gap: 0; border-block-end: 1px solid var(--so-color-border); }
	:where(.routes--layout-rows.routes--tone-inverse) .routes__list { border-color: color-mix(in srgb, currentColor 26%, transparent); }
	:where(.routes--layout-rows) .routes__route {
		position: relative;
		padding: var(--so-space-lg) 0;
		border: 0;
		border-block-start: 1px solid var(--route-rule);
		border-radius: 0;
		background: transparent;
		color: inherit;
	}
	:where(.routes--layout-rows) .routes__route::after { content: ''; position: absolute; inset-block-start: -1px; inset-inline-start: 0; inline-size: 2.5rem; block-size: 3px; background: var(--routes-ink); }
	:where(.routes--layout-rows:is(.routes--tone-inverse, .routes--tone-brand)) .routes__route {
		--route-rule: color-mix(in srgb, currentColor 26%, transparent);
		--route-quiet: var(--routes-quiet);
		background: transparent;
	}
	:where(.routes--layout-rows) .routes__signs { margin-block-start: var(--so-space-md); }
	/* Stacked, a row reads in its source order, as a panel does: what it covers, the signs, the first step, then its
	   action, so the order seen and the order tabbed are the same. The route links above jump straight to each row. */
	@container routes (max-inline-size: 55.99rem) {
		:where(.routes--layout-rows) .routes__action { padding-block-start: var(--so-space-md); }
	}
	/* From a tablet's width, the rows share their columns, so every route's signs and action start on the same lines
	   whatever its words. Below that each row reads top to bottom, as on a phone. */
	@container routes (min-inline-size: 56rem) {
		:where(.routes--layout-rows) .routes__jump { display: none; }
		:where(.routes--layout-rows) .routes__list { grid-template-columns: minmax(0, 1fr) fit-content(32%); column-gap: var(--so-space-xl); }
		:where(.routes--layout-rows) .routes__route { grid-column: 1 / -1; grid-template-columns: subgrid; align-items: start; }
		/* Tag, title and summary down the start; a longer list of signs stretches the row under the summary, never the
		   space between the title and its summary. */
		:where(.routes--layout-rows) .routes__body { grid-column: 1; grid-template-columns: calc((100% - var(--so-space-xl)) * var(--routes-summary-split) / 11) minmax(0, 1fr); column-gap: var(--so-space-xl); grid-template-rows: auto auto auto 1fr; }
		:where(.routes--layout-rows) .routes__body > * { grid-column: 1; }
		/* A two-line summary runs on beside the first step rather than pushing it down. */
		:where(.routes--layout-rows .routes__body) > .routes__tag { grid-row: 1; }
		:where(.routes--layout-rows .routes__body) > .routes__title { grid-row: 2; }
		:where(.routes--layout-rows .routes__body) > .routes__summary { grid-row: 3 / span 2; }
		:where(.routes--layout-rows .routes__body) > .routes__signs { grid-column: 2; grid-row: 1 / span 3; margin-block-start: 0; }
		:where(.routes--layout-rows .routes__body) > .routes__start { grid-column: 2; grid-row: 4; }
		:where(.routes--layout-rows) .routes__action { padding-block-start: 0; justify-items: end; text-align: end; }
	}

	/* At a tablet's width each row keeps its signs beside its title rather than under it, until the rows share their
	   columns. The section's own width decides, so a narrow column on a wide screen reads each row top to bottom, as a
	   phone does. */
	@container routes (min-inline-size: 40rem) and (max-inline-size: 55.99rem) {
		:where(.routes--layout-rows) .routes__body:where(:has(> .routes__signs)) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: var(--so-space-xl); grid-template-rows: auto auto auto 1fr; }
		:where(.routes--layout-rows .routes__body:has(> .routes__signs)) > * { grid-column: 1; }
		:where(.routes--layout-rows .routes__body) > .routes__signs { grid-column: 2; grid-row: 1 / span 4; margin-block-start: 0; }
	}
	/*
	 * Calendars: a wall calendar's leaf for each route, bound along the top, with its days filled in. Three hang side by
	 * side where they fit; between a phone and that, each leaf opens out with its month beside its words.
	 */
	.routes:where(.routes--layout-months) { padding-block: var(--so-space-xl) var(--so-space-section); }
	.routes__intro:where(.routes--layout-months *) { max-inline-size: 60rem; }
	:where(.routes--layout-months) .routes__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	.routes__list:where(.routes--layout-months *) { gap: var(--so-space-lg) var(--so-grid-gutter); }
	.routes__route:where(.routes--layout-months *) { --route-rule: var(--so-color-border); --route-quiet: var(--so-color-muted); position: relative; padding: var(--so-space-2xl) var(--so-space-md) var(--so-space-md); border: 0; border-radius: var(--so-radius-sm); background: var(--so-color-surface); color: var(--so-color-text); box-shadow: 0 0.2rem 0 color-mix(in srgb, black 12%, var(--so-color-surface)), 0 0.4rem 0 color-mix(in srgb, black 18%, var(--so-color-surface)), var(--so-shadow-md); }
	.routes__route:where(.routes--layout-months *)::before { content: ''; position: absolute; inset-block-start: 1rem; inset-inline: var(--so-space-sm); block-size: 0.62rem; background: radial-gradient(circle, color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-surface)) 0.28rem, transparent 0.31rem) 0 0 / 1.5rem 100% round; }
	.routes__route:where(.routes--layout-months *)::after { content: ''; position: absolute; inset-block-start: -0.55rem; inset-inline: var(--so-space-sm); block-size: 1.9rem; background: linear-gradient(to right, transparent calc(50% - 0.09rem), var(--so-color-inverse) 0 calc(50% + 0.09rem), transparent 0) 0 0 / 1.5rem 100% round; }
	.routes__title:where(.routes--layout-months *) { font-size: calc(1.5 * var(--so-text-h3-size)); line-height: 1.05; }
	.routes__list:where(.routes--layout-months :has(> :only-child)) { max-width: 40rem; }
	.routes__month-label { grid-column: 1 / -1; padding-block: var(--so-space-xs); font-weight: var(--so-text-h3-weight); }
	.routes__month { --routes-day: 90; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; margin-block-start: var(--so-space-md); border-block: 1px solid var(--route-rule); background: var(--so-color-surface); }
	.routes__day { display: grid; align-content: start; aspect-ratio: 100 / var(--routes-day); min-inline-size: 0; min-block-size: 1.8em; padding: 0.35em min(0.45em, 0.8cqi); outline: 1px solid var(--route-rule); font-size: var(--so-text-small-size); font-variant-numeric: tabular-nums; line-height: 1; color: var(--route-quiet); }
	.routes__day--on { position: relative; background: var(--so-color-accent); outline: 2px solid var(--so-color-text); color: var(--so-color-on-accent, var(--so-color-text)); font-weight: var(--so-text-h3-weight); }
	.routes__signs:where(.routes--layout-months *) { margin-block-start: var(--so-space-md); }
	:where(.routes--layout-months .routes__signs) :global(.routes__checks > :where(:first-child)) { border-block-start: 0; }
	@container routes (min-inline-size: 40rem) and (max-inline-size: 65.99rem) {
		.routes__body:where(.routes--layout-months *) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: var(--so-space-lg); }
		:where(.routes--layout-months .routes__body) > * { grid-column: 1; }
		:where(.routes--layout-months .routes__body) > .routes__month { grid-column: 2; grid-row: 1 / span 6; align-self: start; margin: 0; }
	}
	@container routes (min-inline-size: 66rem) {
		.routes__list:where(.routes--layout-months :has(> :nth-child(2):last-child), :has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.routes__route:where(.routes--layout-months *) { grid-row: span 7; grid-template-rows: subgrid; row-gap: 0; }
		.routes__body:where(.routes--layout-months *) { display: contents; }
		:where(.routes--layout-months) .routes__tag { grid-row: 1; }
		:where(.routes--layout-months) .routes__title { grid-row: 2; }
		:where(.routes--layout-months) .routes__summary { grid-row: 3; }
		:where(.routes--layout-months) .routes__month { grid-row: 4; align-self: start; }
		:where(.routes--layout-months) .routes__signs { grid-row: 5; }
		:where(.routes--layout-months) .routes__start { grid-row: 6; }
		:where(.routes--layout-months) .routes__action { grid-row: 7; }
	}
	@media (forced-colors: active) {
		.routes__eyebrow::before { background: Highlight; }
		.routes__day--on { outline: 3px solid Highlight; }
		:where(.routes--layout-rows) .routes__route::after { background: CanvasText; }
		.routes__route { border: 1px solid CanvasText; }
		.routes__key { border: 1px solid CanvasText; }
	}
</style>
