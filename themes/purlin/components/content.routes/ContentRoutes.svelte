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
	 * they sit side by side (three only once all three have room), each panel's words running on and the actions level.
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
		routes,
		variant_tone = 'default',
		variant_emphasis = 'lead',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each route's title sits one level under the section's heading, or at its level when the section shows none. */
	const routeLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel);
	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Only routes with a title show: a route cleared in the editor leaves no empty panel. */
	const shown = $derived((routes ?? []).filter((route) => has(route.title)));
	/**
	 * The lead route is the first one shown, and only when the choice has a favourite. Its panel is dark (light on a dark
	 * section), and its tone class lets the theme draw its button, ticks and focus ring in that ground's colours.
	 */
	const isLead = (index) => variant_emphasis === 'lead' && index === 0 && shown.length > 1;
</script>

<section
	class={['routes', 'so-section', `routes--tone-${variant_tone}`, `routes--emphasis-${variant_emphasis}`, so_o?.root, className]}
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
		{#if jumpLinks && shown.length > 1}
			<ul role="list" class={['routes__jump', shown.length > 2 && 'routes__jump--three', so_o?.jump]}>
				{#each shown as route (route.id)}
					<li class="routes__jump-row">
						<SoLink link={{ type: 'anchor', target: `${uid}-${route.id}` }} appearance="plain" class="routes__jump-link">
							<span>{route.title}</span><SoIcon name="arrow-down" class="routes__jump-icon" />
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(shown)}
			<ul role="list" class={['routes__list', shown.length > 2 && 'routes__list--three', so_o?.list]}>
				{#each shown as route, index (route.id)}
					<li id={`${uid}-${route.id}`} class={['routes__route', isLead(index) && 'routes__route--lead', isLead(index) && (variant_tone === 'inverse' ? 'so-surface' : 'routes__route--tone-inverse'), so_o?.route, so_oi?.[route.id]?.route]}>
						<div class="routes__body">
						{#if has(route.tag)}
							<p class="routes__tag">
								<span class="routes__key" aria-hidden="true"><SoIcon name={route.icon || 'arrow-right'} /></span>
								<span data-so-text={so_text?.('routes.tag', route.id)}>{route.tag}</span>
							</p>
						{/if}
						<svelte:element this={routeLevel} data-so-text={so_text?.('routes.title', route.id)} class={['routes__title', so_o?.title, so_oi?.[route.id]?.title]}>{route.title}</svelte:element>
						{#if has(route.summary)}<p data-so-text={so_text?.('routes.summary', route.id)} class={['routes__summary', so_o?.summary]}>{route.summary}</p>{/if}
						{#if has(route.signs)}
							<div class="routes__signs">
								{#if has(signsLabel)}<p data-so-text={so_text?.('signsLabel')} class="routes__label">{signsLabel}</p>{/if}
								<SoRichText data-so-text={so_text?.('routes.signs', route.id)} value={route.signs} list="check" class="routes__checks" />
							</div>
						{/if}
						{#if has(route.start)}
							<div class="routes__start">
								{#if has(startLabel)}<p data-so-text={so_text?.('startLabel')} class="routes__label">{startLabel}</p>{/if}
								<p data-so-text={so_text?.('routes.start', route.id)} class="routes__start-text">{route.start}</p>
							</div>
						{/if}
						</div>
						{#if has(route.linkLabel) || has(route.note)}
							<div class={['routes__action', so_o?.action]}>
								{#if has(route.linkLabel)}
									<SoLink data-so-text={so_text?.('routes.linkLabel', route.id)} link={route.link} appearance={isLead(index) || shown.length < 2 ? 'primary' : 'secondary'} class="routes__button">{route.linkLabel}</SoLink>
								{/if}
								{#if has(route.note)}<p data-so-text={so_text?.('routes.note', route.id)} class="routes__note">{route.note}</p>{/if}
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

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
	.routes {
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
		text-wrap: balance;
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
	:where(.routes__jump-link) :global(.routes__jump-icon) { flex: none; inline-size: 1.1rem; block-size: 1.1rem; }
	@media (hover: hover) {
		:where(.routes__jump-row) :global(.routes__jump-link:where(:hover)) { text-decoration: underline; text-underline-offset: 0.2em; }
	}

	/* The panels: one under the other on a phone, the first one first. */
	.routes__list { display: grid; gap: var(--so-space-md); margin: 0; padding: 0; list-style: none; }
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
	:where(.routes__route--lead) .routes__key { border-color: var(--so-color-accent); background: var(--so-color-accent); color: var(--so-color-text); }

	.routes__title {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.2);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h3-tracking);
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
	.routes__action { display: grid; align-content: start; justify-items: start; gap: var(--so-space-xs); padding-block-start: var(--so-space-lg); }
	:where(.routes__action) :global(.routes__button) { min-block-size: 2.75rem; }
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
		.routes__jump:where(:not(.routes__jump--three)) { display: none; }
		.routes__list:where(:not(.routes__list--three)) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.routes__route { grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; }
	}
	@container routes (min-inline-size: 66rem) {
		.routes__jump { display: none; }
		.routes__list--three { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
	}

	@media (forced-colors: active) {
		.routes__eyebrow::before { background: Highlight; }
		.routes__route { border: 1px solid CanvasText; }
		.routes__key { border: 1px solid CanvasText; }
	}
</style>
