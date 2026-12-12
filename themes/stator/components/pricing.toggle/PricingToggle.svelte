<script>
	/**
	 * Pricing with a billing switch. The plans are the same joined panel of columns on shared rows as Pricing (the
	 * first plan with a badge the one lifted recommendation, each plan opening with its name and amount on a phone); the
	 * switch is one segmented control on the panel's start edge, directly above the prices it changes, with an
	 * optional line beside it for what the other period saves. It really swaps every plan's amount and its note, so the
	 * interval is always written beside the price, and a polite status line tells a screen reader which prices now
	 * show. It appears only when some plan has two different amounts; a plan with one amount (or none for the other
	 * period) keeps it whichever period is chosen, so a half-filled plan never loses its price. The prices of the period
	 * not chosen stay in the page with `so-choice-off`, which the theme hides while scripts run: without them every
	 * price shows with its own note, the switch is left out, and a printed page shows the period chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Pricing',
		heading = 'Pay monthly, or once a year for less',
		headingLevel = 'h2',
		lead = 'Every plan includes projects, tasks and shared timelines. The switch changes the amounts below to the billing period you choose.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		switchNote = '',
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The billing period whose prices show: 'monthly' or 'annual'. */
	let billing = $state('monthly');
	/** What the status line says after the switch is used: empty until then, so nothing is announced on load. */
	let announced = $state('');

	/** A plan has two rates when it has an amount for each period; only then does the switch swap its price. */
	const twoRates = (plan) => has(plan.monthlyPrice) && has(plan.annualPrice);
	/** A switch is only offered when choosing a period changes an amount a visitor pays. */
	const differs = $derived(Array.isArray(plans) && plans.some((plan) => twoRates(plan) && plan.annualPrice !== plan.monthlyPrice));
	const monthly = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const annual = $derived(has(annualLabel) ? annualLabel : 'Annual');
	function choose(period) {
		billing = period;
		announced = period === 'annual' ? annual : monthly;
	}

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The first plan with a label is the one recommendation: lifted, with the filled action. Any other label stays a label. */
	const featuredId = $derived(Array.isArray(plans) ? plans.find((plan) => has(plan.badge))?.id : undefined);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet price(plan, period, amount, note, alone = false)}
	{#if has(amount) || has(note)}
		<p class={['billing__price-row', `billing__price-row--${period}`, alone && 'billing__price-row--alone', !alone && billing !== period && 'so-choice-off']}>
			{#if has(amount)}<span data-so-text={so_text?.(`plans.${period}Price`, plan.id)} class={['billing__price', !/\p{N}/u.test(amount) && 'billing__price--word']}>{amount}</span>{/if}
			{#if has(note)}<span data-so-text={so_text?.(`plans.${period}Note`, plan.id)} class="billing__price-note">{note}</span>{/if}
		</p>
	{/if}
{/snippet}

<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['billing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="billing__period" hidden={!has(plans) || !differs}>
			<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
				<SoLink
					data-so-text={so_text?.('monthlyLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'monthly'}
					onclick={() => choose('monthly')}
					class={['billing__option', so_o?.option]}>{monthly}</SoLink
				>
				<SoLink
					data-so-text={so_text?.('annualLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'annual'}
					onclick={() => choose('annual')}
					class={['billing__option', so_o?.option]}>{annual}</SoLink
				>
			</div>
			{#if has(switchNote)}<p data-so-text={so_text?.('switchNote')} class="billing__switch-note">{switchNote}</p>{/if}
			<p class="so-visually-hidden" role="status">{announced}</p>
		</div>
		{#if has(plans)}
			<ul class={['billing__plans', `billing__plans--count-${Math.min(plans.length, 6)}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = plan.id === featuredId}
					<li class={['billing__plan', featured && 'billing__plan--featured', !has(plan.features) && 'billing__plan--lean', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
						{#if has(plan.badge)}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
						{#if differs && twoRates(plan)}
							{@render price(plan, 'monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price(plan, 'annual', plan.annualPrice, plan.annualNote)}
						{:else if has(plan.annualPrice) && !has(plan.monthlyPrice)}
							{@render price(plan, 'annual', plan.annualPrice, plan.annualNote, true)}
						{:else}
							{@render price(plan, 'monthly', plan.monthlyPrice, plan.monthlyNote, true)}
						{/if}
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
						{#if has(plan.actionLabel)}
							<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* The tone sets the ground and the colours the rest reads: muted text, the panel's ground, its hairlines. */
	:where(.billing--tone-default) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: var(--so-color-surface);
		--billing-line: var(--so-color-border);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: var(--so-color-surface);
		--billing-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--billing-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--billing-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--billing-track: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro: one start edge, tight groups, a measured lead. */
	.billing__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-lg);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-muted);
	}
	.billing__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.billing__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.billing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--billing-muted);
	}

	/* The billing period: the switch on the panel's start edge, with what the other period saves beside it. */
	.billing__period {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin-block-end: var(--so-space-lg);
	}
	.billing__period:where([hidden]) { display: none; }
	.billing__switch-note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/*
	 * The billing switch: one segmented control. The theme fills the option that is on; here the track is drawn, and
	 * the options are smaller and squarer than a page button, nested inside it.
	 */
	.billing__switch {
		--so-radius-button: var(--so-radius-sm);
		--so-text-button-size: var(--so-text-small-size);
		display: flex;
		width: fit-content;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		/* The track is the control's one outline, so it takes a control's edge (3:1 on every ground), not a hairline. */
		border: 1px solid var(--so-color-button-secondary-edge, color-mix(in srgb, currentColor 52%, transparent));
		border-radius: var(--so-radius-md);
		background: var(--billing-track);
	}
	:where(.billing__switch) :global(.billing__option) {
		min-height: 2.75rem;
		padding-inline: var(--so-space-lg);
	}
	/* Without scripts the buttons do nothing and every price shows; nor does a printed page need the switch. */
	:where(:root:not(.so-js)) .billing__switch { display: none; }
	@media print { .billing__switch { display: none; } }

	/* The panel: the same joined columns on shared rows as Pricing, with a row for each billing period's price. */
	.billing__plans {
		--billing-cols: 1;
		display: grid;
		grid-template-columns: repeat(var(--billing-cols), minmax(0, 1fr));
		border: 1px solid var(--billing-line);
		border-radius: var(--so-radius-lg);
		background: var(--billing-panel);
	}
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		/* Phones: snug, so the whole offer is a short scroll; wider screens give each plan more air. */
		padding: var(--so-space-lg);
		border-block-start: 1px solid var(--billing-line);
	}
	.billing__plan:where(:first-child) { border-block-start: 0; }

	.billing__badge {
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.billing__name {
		grid-row: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.billing__description {
		grid-row: 3;
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/* The price: large and tabular, its interval and billing note beside it, never apart. */
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-lg);
		font-variant-numeric: tabular-nums;
	}
	/* Whichever amount shows, switched or a plan's one rate, sits on the same row across the panel; without scripts
	   both show, the yearly one on the row below. */
	.billing__price-row { grid-row: 4; }
	:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { grid-row: 5; }
	/* Both prices showing (no scripts): the second sits close under the first, not a section away. */
	:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { margin-block-start: var(--so-space-xs); }
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__price--word {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Beside the amount where it fits (a phone's narrow plan), under it where the plan is a column of its own. */
	.billing__price-note {
		flex: 1 1 9em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--billing-muted);
	}

	:where(.billing__plan) :global(.billing__features) {
		/* The checks are marks, not actions: the plan's ink, not the brand colour (with the secondary button's pair, as
		   every ground that sets its own ink does). */
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		grid-row: 6;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.billing__plan) :global(.billing__action) {
		grid-row: 7;
		align-self: end;
		justify-self: stretch;
		width: auto;
		margin-block-start: var(--so-space-lg);
	}

	/* The recommended plan: the surface colour and the one elevation. */
	.billing__plan--featured {
		position: relative;
		z-index: 1;
		/* Out over the panel's frame and its neighbours' hairlines by their width, so its own edge is the only one. */
		margin: -1px;
		border-block-start-color: transparent;
		border-radius: var(--so-radius-lg);
		/* The product stage in small, as the plan cards have it. */
		--billing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		box-shadow: var(--so-shadow-sm);
	}
	/* The hairline after it would show at its rounded corners: the card's own edge stands in for it. */
	.billing__plan:where(.billing__plan--featured + *) { border-block-start-color: transparent; }

	/* Phones: each plan opens with its name and what it costs on one row, the billing terms under the amount, then
	   who it is for and the action; the panel reads as a short list of prices. */
	@media (max-width: 767.98px) {
		/* A long plan name wraps in its own column; the amount keeps up to just over half the row. */
		.billing__plan { grid-template-columns: minmax(0, 1fr) fit-content(55%); column-gap: var(--so-space-lg); }
		.billing__badge, .billing__description { grid-column: 1 / -1; }
		.billing__name { grid-column: 1; grid-row: 2; align-self: baseline; }
		.billing__price-row { grid-column: 2; grid-row: 2; align-self: baseline; justify-content: end; margin-block-start: 0; text-align: end; }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { grid-row: 3; margin-block-start: var(--so-space-xs); }
		.billing__price-note { flex-basis: 100%; }
		.billing__description { grid-row: 4; }
		:where(.billing__plan) :global(:is(.billing__features, .billing__action)) { grid-column: 1 / -1; }
	}

	/*
	 * Tablet: a plan is a row of the panel, its copy at the start and what it includes at the end. A plan with no list
	 * (its detail is in a comparison) puts its price and action at the end instead.
	 */
	@media (min-width: 768px) {
		.billing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-xl);
			align-items: start;
		}
		.billing__price-note { flex-basis: 100%; }
		.billing__badge, .billing__name, .billing__description, .billing__price-row { grid-column: 1; }
		:where(.billing__plan) :global(.billing__features) { grid-column: 2; grid-row: 1 / span 6; margin-block-start: 0; align-self: start; }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 6; align-self: start; justify-self: start; margin-block-start: var(--so-space-lg); }
		.billing__plan:where(.billing__plan--lean) { grid-template-columns: minmax(0, 1fr) auto; }
		.billing__price-row:where(.billing__plan--lean *) { grid-column: 2; grid-row: 1 / span 3; margin-block-start: 0; justify-content: end; text-align: end; }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(.billing__plan--lean :not(.billing__price-row--alone)) { grid-row: 4; }
		:where(.billing__plan--lean) :global(.billing__action) { grid-column: 2; grid-row: 5; justify-self: end; }
	}

	/* Desktop: columns on shared rows. */
	@media (min-width: 1024px) {
		.billing__intro { margin-block-end: var(--so-space-xl); }
		.billing__plans { --billing-cols: 3; }
		.billing__plans:where(.billing__plans--count-1) { --billing-cols: 1; }
		.billing__plans:where(.billing__plans--count-2) { --billing-cols: 2; }
		.billing__plans:where(.billing__plans--count-4) { --billing-cols: 4; }
		.billing__plans:where(.billing__plans--count-5) { --billing-cols: 5; }
		.billing__plan {
			grid-row: span 7;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			column-gap: 0;
			padding: var(--so-space-xl) var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--billing-line);
		}
		.billing__plan:where(:not(.billing__plans--count-6) > :first-child, .billing__plans--count-6 > :nth-child(3n + 1)) { border-inline-start: 0; }
		.billing__plan:where(.billing__plans--count-6 > :nth-child(n + 4)) { border-block-start: 1px solid var(--billing-line); }
		:where(.billing__plan) :global(.billing__features) { grid-column: 1; grid-row: 6; margin-block-start: var(--so-space-lg); }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 7; align-self: end; justify-self: stretch; margin-block-start: var(--so-space-xl); }
		.billing__price-row:where(.billing__plan--lean *) { grid-column: 1; grid-row: 4; justify-content: start; text-align: start; margin-block-start: var(--so-space-lg); }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(.billing__plan--lean :not(.billing__price-row--alone)) { grid-row: 5; }
		/* One or two plans: two thirds of the width on the start edge, the buttons as wide as their words (as pricing.plans). */
		.billing__plans:where(.billing__plans--count-1, .billing__plans--count-2) { max-width: calc(var(--so-container-content) * 2 / 3); }
		.billing__plans:where(.billing__plans--count-1) { max-width: var(--so-container-reading); }
		:where(.billing__plans--count-1, .billing__plans--count-2) :global(.billing__action) { justify-self: start; }
		.billing__plan:where(.billing__plan--featured, .billing__plan--featured + *) { border-inline-start-color: transparent; }
	}

	/* Product stage: the heading and the switch on the stage colour, the plans' panel coming down off its foot onto the
	   page. */
	:where(.billing--tone-stage) {
		--billing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--billing-panel: var(--so-color-surface);
		--billing-line: var(--so-color-border);
		--billing-track: transparent;
		position: relative;
		isolation: isolate;
		background-color: var(--so-color-background);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.billing:where(.billing--tone-stage)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0 0 calc(var(--so-space-section) + 9rem);
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 88% 110%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.billing__intro:where(.billing--tone-stage *),
	.billing__period:where(.billing--tone-stage *) {
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.billing__switch:where(.billing--tone-stage *) {
		border-color: color-mix(in srgb, currentColor 60%, transparent);
	}
	.billing__heading:where(h1):where(.billing--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.billing__plans:where(.billing--tone-stage *) {
		--billing-muted: var(--so-color-muted);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-lg);
	}
	/* Over the stage the recommended plan takes its soft shade: the full colour would run into the ground behind. */
	.billing__plan--featured:where(.billing--tone-stage *) {
		--billing-muted: color-mix(in srgb, var(--so-color-text) 80%, var(--so-color-stage-soft, var(--so-color-surface-alt)));
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-stage-soft, var(--so-color-surface-alt));
		color: var(--so-color-text);
		box-shadow: none;
	}
</style>
