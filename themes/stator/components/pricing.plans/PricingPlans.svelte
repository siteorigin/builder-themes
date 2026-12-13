<script>
	/**
	 * Pricing: the plans are one joined panel of columns that share their rows (subgrid), so name, description, price,
	 * features and action sit on the same lines whatever the copy length. The first plan with a badge is the
	 * recommended one: picked out in the stage colour with the primary button. Below 1024px the columns become rows of the
	 * panel, copy at the start and what is included beside it (a plan with no list: its price and action there
	 * instead), then a snug stack on a phone, each plan opening with its name and amount on one row. One or two plans take two thirds
	 * of the width on the section's start edge rather than stretching across it. An optional text link under the panel
	 * leads on, for example to the full pricing page from a Home overview.
	 *
	 * As a statement, the plans are one written offer instead: a sheet where each plan is set in the largest type
	 * (its name, its price with what that is for, then any condition under the highlighter), with who it is for, what it
	 * includes and its action in the margin beside it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Pricing',
		heading = 'Start free, add seats as the team grows',
		headingLevel = 'h2',
		lead = 'Every plan includes projects, tasks and shared timelines. The higher plans add review steps, reporting and admin controls.',
		plans,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'panel',
		so_editing = undefined,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linked = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink));
	const priced = (plan) => has(plan.price) || has(plan.priceNote);
	const terms = (plan) => has(plan.description) || has(plan.features) || linked(plan);
	const shown = (plan) => so_editing || has(plan.name) || priced(plan) || terms(plan);
	const visible = $derived((plans ?? []).filter(shown));
	/** The first plan with a label is the one recommendation: lifted, with the filled action. Any other label stays a label. */
	const featuredId = $derived(visible.find((plan) => has(plan.badge))?.id);
	const follow = $derived(has(linkLabel) && (so_editing || has(link)));
	const statement = $derived(variant_layout === 'statement');
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		<div class={['pricing__layout', variant_layout === 'panel' && hasIntro && visible.length === 2 && 'pricing__layout--split', so_o?.planLayout]}>
			{#if hasIntro}
				<div class={['pricing__intro-column', so_o?.introColumn]}>
					<div class={['pricing__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['pricing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if visible.length || follow}
				<div class={['pricing__plans-column', follow && 'pricing__plans-column--linked', so_o?.plansColumn]}>
					{#if visible.length}
						<ul class={['pricing__plans', `pricing__plans--count-${Math.min(visible.length, 6)}`, so_o?.grid]}>
							{#each plans as plan (plan.id)}
								{#if shown(plan)}
									{@const featured = plan.id === featuredId}
									{@const longPrice = (plan.price?.length ?? 0) > 7}
									<li class={['pricing__plan', featured && !statement && 'pricing__plan--featured', !has(plan.features) && 'pricing__plan--lean', longPrice && 'pricing__plan--long', so_o?.plan, so_oi?.[plan.id]?.plan]}>
										{#if has(plan.name) || priced(plan)}
											<div class={statement ? 'pricing__statement' : 'pricing__group'}>
												{#if has(plan.name)}
													<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
												{/if}
												{#if priced(plan)}
													<p class="pricing__price-row">
														{#if has(plan.price)}
															{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
															<span data-so-text={so_text?.('plans.price', plan.id)} dir="auto"
																class={['pricing__price', !/\p{N}/u.test(plan.price) && 'pricing__price--word', so_o?.price, so_oi?.[plan.id]?.price]}
																style:--pricing-chars={plan.price.length}>{plan.price}</span>
															{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class={['pricing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.period}</span>{/if}
														{/if}
														{#if has(plan.priceNote)}
															<span class={statement ? 'pricing__condition' : 'pricing__group'}><span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span></span>
														{/if}
													</p>
												{/if}
											</div>
										{/if}
										{#if has(plan.badge) || terms(plan)}
											<div class={['pricing__terms', statement && so_o?.terms, statement && so_oi?.[plan.id]?.terms]}>
												{#if has(plan.badge)}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
												{#if has(plan.description)}<div class="pricing__description-cell"><p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p></div>{/if}
												{#if has(plan.features)}
													<div class={['pricing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
														<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
													</div>
												{/if}
												{#if linked(plan)}
													<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
												{/if}
											</div>
										{/if}
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if follow}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['pricing__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* The tone sets the ground and three colours the rest reads: muted text, the panel's own ground, its hairlines. */
	:where(.pricing--tone-default) {
		--pricing-muted: var(--so-color-muted);
		--pricing-panel: var(--so-color-surface);
		--pricing-line: var(--so-color-border);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		--pricing-muted: var(--so-color-muted);
		--pricing-panel: var(--so-color-surface);
		--pricing-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		--pricing-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--pricing-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--pricing-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A taller minimum height centres the content. */
		align-content: center;
	}
	.pricing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro: one start edge, tight groups, a measured lead. */
	.pricing__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-muted);
	}
	.pricing__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.pricing__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.pricing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pricing-muted);
	}

	/*
	 * The panel: plans are cells of one bordered surface. Every plan spans six rows (label, name, description, price,
	 * features, action) and lays its parts on them, so those rows line up across plans. Five columns at most per row.
	 */
	.pricing__plans {
		--pricing-statement-split: 8;
		--pricing-cols: 1;
		display: grid;
		grid-template-columns: repeat(var(--pricing-cols), minmax(0, 1fr));
		border: 1px solid var(--pricing-line);
		border-radius: var(--so-radius-lg);
		background: var(--pricing-panel);
	}
	.pricing__group, .pricing__terms { display: contents; }
	.pricing__plan {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		/* Phones: snug, so the whole offer is a short scroll; wider screens give each plan more air. */
		padding: var(--so-space-lg);
		border-block-start: 1px solid var(--pricing-line);
		min-width: 0;
	}
	.pricing__plan:where(:first-child) { border-block-start: 0; }

	.pricing__badge {
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__name {
		grid-row: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.pricing__description-cell { display: flow-root; grid-row: 3; }
	.pricing__description {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pricing-muted);
	}

	/* Price: large, tabular, the interval and scope right beside it. */
	.pricing__price-row {
		grid-row: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-lg);
		font-variant-numeric: tabular-nums;
	}
	.pricing__prefix {
		flex-basis: 100%;
		font-size: var(--so-text-small-size);
		color: var(--pricing-muted);
	}
	.pricing__price {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-lead-size), var(--pricing-room, 100cqi) / (var(--pricing-chars, 4) * 0.68), var(--so-text-stat-size));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.pricing__price--word {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.pricing__period {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--pricing-muted);
	}
	/* A term the price depends on (a minimum, a limit): the plan's ink, so it is read with the amount. */
	.pricing__price-note {
		flex-basis: 100%;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	:where(.pricing__plan) :global(.pricing__features) {
		/* The checks are marks, not actions: the plan's ink, not the brand colour (with the secondary button's pair, as
		   every ground that sets its own ink does). */
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		grid-row: 5;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.pricing__plan) :global(.pricing__action) {
		grid-row: 6;
		align-self: end;
		justify-self: stretch;
		width: auto;
		margin-block-start: var(--so-space-lg);
	}

	/* The recommended plan is the product stage in small: its colour and its action. */
	.pricing__plan--featured {
		position: relative;
		z-index: 1;
		/* Out over the panel's frame and its neighbours' hairlines by their width, so its own edge is the only one. */
		margin: -1px;
		border-block-start-color: transparent;
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-sm);
		--pricing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		background-color: var(--so-color-stage, var(--so-color-brand));
	}
	/* The hairline after it would show at its rounded corners: the card's own edge stands in for it. */
	.pricing__plan:where(.pricing__plan--featured + *) { border-block-start-color: transparent; }

	:where(.pricing__inner) :global(.pricing__link) { justify-self: start; margin-block-start: var(--so-space-lg); }
	@media (any-pointer: coarse) {
		:where(.pricing__inner) :global(.pricing__link) { display: inline-flex; align-items: center; min-height: 44px; }
	}

	/* Phones: each plan opens with its name and what it costs on one row, the terms under the amount, then who it is
	   for, what it includes and the action. */
	@media (max-width: 767.98px) {
		/* A long plan name wraps in its own column; the amount keeps up to just over half the row before moving to a line of its own. */
		.pricing__plan { --pricing-room: 52cqi; grid-template-columns: minmax(0, 1fr) fit-content(55%); column-gap: var(--so-space-lg); }
		.pricing__badge, .pricing__description-cell { grid-column: 1 / -1; }
		.pricing__name { grid-column: 1; grid-row: 2; align-self: baseline; }
		.pricing__price-row { grid-column: 2; grid-row: 2; align-self: baseline; justify-content: end; margin-block-start: 0; text-align: end; }
		.pricing__period { flex-basis: 100%; }
		.pricing__description-cell { grid-row: 4; }
		:where(.pricing__plan--long) .pricing__name { grid-column: 1 / -1; }
		:where(.pricing__plan--long) .pricing__price-row {
			--pricing-room: 100cqi;
			grid-column: 1 / -1;
			grid-row: 3;
			justify-content: start;
			margin-block-start: var(--so-space-xs);
			text-align: start;
		}
		:where(.pricing__plan) :global(:is(.pricing__features, .pricing__action)) { grid-column: 1 / -1; }
	}

	/* Tablet: each plan is a row of the panel, its copy at the start and what it includes at the end. */
	@media (min-width: 768px) {
		.pricing__plan {
			--pricing-room: 41cqi;
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-xl);
			align-items: start;
		}
		.pricing__badge, .pricing__name, .pricing__description-cell, .pricing__price-row { grid-column: 1; }
		.pricing__badge { grid-row: 1; }
		.pricing__name { grid-row: 2; }
		.pricing__description-cell { grid-row: 3; }
		.pricing__price-row { grid-row: 4; }
		:where(.pricing__plan) :global(.pricing__features) { grid-column: 2; grid-row: 1 / span 5; margin-block-start: 0; align-self: start; }
		:where(.pricing__plan) :global(.pricing__action) { grid-column: 1; grid-row: 5; align-self: start; justify-self: start; margin-block-start: var(--so-space-lg); }
		/* A plan with no list (its detail is elsewhere) puts its price and action at the end instead. */
		.pricing__plan:where(.pricing__plan--lean) { grid-template-columns: minmax(0, 1fr) fit-content(55%); }
		.pricing__price-row:where(.pricing__plan--lean *) { grid-column: 2; grid-row: 1 / span 3; margin-block-start: 0; justify-content: end; text-align: end; }
		:where(.pricing__plan--lean) :global(.pricing__action) { grid-column: 2; grid-row: 4; justify-self: end; }
	}

	/* Desktop: columns on shared rows. */
	@media (min-width: 1024px) {
		.pricing__plans { --pricing-cols: 3; }
		.pricing__plans:where(.pricing__plans--count-1) { --pricing-cols: 1; }
		.pricing__plans:where(.pricing__plans--count-2) { --pricing-cols: 2; }
		.pricing__plans:where(.pricing__plans--count-4) { --pricing-cols: 4; }
		.pricing__plans:where(.pricing__plans--count-5) { --pricing-cols: 5; }
		.pricing__plan {
			grid-column: auto;
			/* Containment on the plan would stop it sharing the rows of the panel. */
			container-type: normal;
			--pricing-room: 100cqi;
			grid-row: span 6;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			column-gap: 0;
			padding: var(--so-space-xl) var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--pricing-line);
		}
		.pricing__plan:where(:not(.pricing__plans--count-6) > :first-child, .pricing__plans--count-6 > :nth-child(3n + 1)) { border-inline-start: 0; }
		.pricing__plan:where(.pricing__plans--count-6 > :nth-child(n + 4)) { border-block-start: 1px solid var(--pricing-line); }
		.pricing__badge, .pricing__name, .pricing__description-cell, .pricing__price-row, :where(.pricing__plan) :global(.pricing__features), :where(.pricing__plan) :global(.pricing__action) { grid-column: 1; }
		.pricing__badge { grid-row: 1; }
		.pricing__name { grid-row: 2; }
		.pricing__description-cell { grid-row: 3; }
		.pricing__price-row { grid-row: 4; }
		:where(.pricing__plan) :global(.pricing__features) { grid-row: 5; margin-block-start: var(--so-space-lg); }
		:where(.pricing__plan) :global(.pricing__action) { grid-row: 6; align-self: end; justify-self: stretch; margin-block-start: var(--so-space-xl); }
		.pricing__price-row:where(.pricing__plan--lean *) { grid-row: 4; justify-content: start; text-align: start; margin-block-start: var(--so-space-lg); }
		:where(.pricing--layout-panel) .pricing__price-row { container-type: inline-size; }
		/* Two plans: two thirds of the width on the start edge, the buttons as wide as their words. */
		.pricing__plans:where(.pricing__plans--count-2) { max-width: calc(var(--so-container-content) * 2 / 3); }
		/* One plan is one column of copy: the reading width, not a two-thirds panel half empty. */
		.pricing__plans:where(.pricing__plans--count-1) { max-width: var(--so-container-reading); }
		:where(.pricing__plans--count-1, .pricing__plans--count-2) :global(.pricing__action) { justify-self: start; }
		/* The terms under the amount in every column, as the billing switch has them, so neighbouring prices keep one shape
		   whatever their digits. */
		.pricing__period { flex-basis: 100%; }
		.pricing__plan:where(.pricing__plan--featured, .pricing__plan--featured + *) { border-inline-start-color: transparent; }
	}
	.pricing__layout {
		--pricing-intro-split: 5;
		display: contents;
	}
	.pricing__intro-column, .pricing__plans-column { display: contents; }

	/* The comparison link shares the outer grid's next row, even when the introduction is taller than the plans. */
	@media (min-width: 1024px) {
		.pricing__inner:where(:has(> .pricing__layout > .pricing__intro-column):has(.pricing__plans--count-2)) {
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.pricing__layout:where(.pricing__layout--split) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--pricing-intro-split) / 12)) minmax(0, 1fr);
			gap: inherit;
			align-items: start;
		}
		:where(.pricing__layout--split) .pricing__intro-column {
			display: flow-root;
			grid-column: 1;
			grid-row: 1;
		}
		:where(.pricing__layout--split) .pricing__plans-column {
			display: grid;
			grid-column: 2;
			grid-row: 1;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			align-self: stretch;
		}
		:where(.pricing__layout--split) .pricing__plans-column--linked { grid-row: 1 / span 2; }
	}

	/* Product stage: the words on the stage colour, as the theme's other openings have them. */
	:where(.pricing--tone-stage) {
		--pricing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--pricing-panel: var(--so-color-surface);
		--pricing-line: var(--so-color-border);
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.pricing__plans:where(.pricing--tone-stage *) {
		--pricing-muted: var(--so-color-muted);
		--so-surface-link: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		color: var(--so-color-text);
	}

	/* Over the stage the recommended plan takes its soft shade: the full colour would run into the ground behind. */
	.pricing__plan--featured:where(.pricing--tone-stage *) {
		--pricing-muted: color-mix(in srgb, var(--so-color-text) 80%, var(--so-color-stage-soft, var(--so-color-surface-alt)));
		--so-surface-link: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}

	/* A written offer: one sheet, a sentence for each plan, its terms in the margin. On the stage the sheet stands on the
	   section's foot. */
	.pricing:where(.pricing--layout-statement.pricing--tone-stage) {
		padding-block: var(--so-space-2xl) 0;
		overflow: clip;
	}
	.pricing__inner:where(.pricing--layout-statement *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.pricing__intro:where(.pricing--layout-statement *) {
		margin-block-end: var(--so-space-xl);
	}
	.pricing__heading:where(.pricing--layout-statement *),
	.pricing__lead:where(.pricing--layout-statement *) {
		max-width: none;
	}
	.pricing__plans:where(.pricing--layout-statement *) {
		display: block;
		max-width: none;
		border-color: transparent;
		border-end-start-radius: 0;
		border-end-end-radius: 0;
		box-shadow: var(--so-shadow-lg);
	}
	.pricing__plan:where(.pricing--layout-statement *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto;
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 0;
		border-radius: 0;
		box-shadow: none;
		background: none;
		color: inherit;
	}
	.pricing__plan:where(.pricing--layout-statement * + *) {
		padding-block-start: 0;
	}
	.pricing__statement {
		container-type: inline-size;
		min-width: 0;
		text-align: start;
		overflow-wrap: anywhere;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h1-size);
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
	}
	.pricing__name:where(.pricing__statement *),
	.pricing__price-row:where(.pricing__statement *),
	.pricing__price:where(.pricing__statement *),
	.pricing__period:where(.pricing__statement *),
	.pricing__prefix:where(.pricing__statement *) {
		display: inline;
		text-align: inherit;
		font: inherit;
		letter-spacing: inherit;
		color: inherit;
	}
	.pricing__price:where(.pricing__statement *:not(.pricing__price--word)) {
		display: inline-block;
		font-size: min(1em, max(var(--so-text-lead-size), 100cqi / (var(--pricing-chars, 4) * 0.68)));
	}
	/* Keep a short unit with its price. Long units wrap below the price. */
	.pricing__name:where(.pricing__statement *),
	.pricing__price-row:where(.pricing__statement *) {
		display: block;
	}
	.pricing__period:where(.pricing__statement *) {
		display: inline-block;
		max-inline-size: 100%;
		font-size: var(--so-text-h3-size);
		letter-spacing: normal;
	}
	/* The condition someone should check is the one thing under the highlighter, on lines of its own. */
	.pricing__condition {
		display: block;
		margin-block-start: var(--so-space-xs);
		/* Leave room for the end of the mark on a line broken by the browser. */
		padding-inline-end: var(--so-space-xs);
		font-size: var(--so-text-h3-size);
		line-height: 1.5;
	}
	.pricing__price-note:where(.pricing__statement *) {
		padding: calc(var(--so-space-xs) / 4) var(--so-space-xs);
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		font: inherit;
		letter-spacing: normal;
		background: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.pricing__terms:where(.pricing--layout-statement *) {
		display: grid;
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.pricing__badge:where(.pricing--layout-statement *) {
		grid-row: auto;
		margin-block-end: 0;
	}
	.pricing__description-cell:where(.pricing--layout-statement *) { grid-row: auto; grid-column: 1; }
	.pricing__description:where(.pricing--layout-statement *) {
		margin-block-start: 0;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: inherit;
	}
	:where(.pricing--layout-statement .pricing__terms) :global(:is(.pricing__features, .pricing__action)) {
		grid-row: auto;
		grid-column: 1;
		justify-self: start;
		margin-block-start: 0;
	}
	/* A phone: what a plan includes stands two to a row, and the sheet is set closer, so both prices are on its first
	   screen. */
	@media (max-width: 767.98px) {
		.pricing:where(.pricing--layout-statement.pricing--tone-stage) {
			padding-block-start: var(--so-space-xl);
		}
		.pricing__intro:where(.pricing--layout-statement *) {
			margin-block-end: var(--so-space-lg);
		}
		.pricing__plan:where(.pricing--layout-statement *) {
			row-gap: var(--so-space-md);
			padding-block: var(--so-space-lg);
		}
		.pricing__plan:where(.pricing--layout-statement * + *) {
			padding-block-start: var(--so-space-xs);
		}
		:where(.pricing--layout-statement .pricing__terms) :global(:where(.pricing__features) .so-rich--check) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
			column-gap: var(--so-space-md);
		}
		:where(.pricing--layout-statement .pricing__terms) :global(:is(.pricing__features, .pricing__action)) {
			justify-self: stretch;
		}
	}
	@media (min-width: 1024px) {
		.pricing__plans:where(.pricing--layout-statement *) { column-gap: var(--so-space-2xl); }
		.pricing__plan:where(.pricing--layout-statement *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--pricing-statement-split) / 12)) minmax(0, 1fr);
			column-gap: inherit;
			padding: var(--so-space-2xl);
		}
		.pricing__plan:where(.pricing--layout-statement * + *) {
			padding-block-start: 0;
		}
		.pricing__statement {
			font-size: var(--so-text-display-size);
		}
		.pricing__period:where(.pricing__statement *) {
			font-size: var(--so-text-h2-size);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}
</style>
