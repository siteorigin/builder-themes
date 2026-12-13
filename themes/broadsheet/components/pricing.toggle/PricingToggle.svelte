<script>
	/**
	 * Broadsheet's rates box with a billing switch: the Pricing section's columns of type, parted by thin column rules,
	 * each leading with its rate (the name, then the price for the period chosen in one compact segmented control under
	 * the introduction, then the sentence, the list and the button). The columns are equal (REVIEW.md
	 * D45). The option that is on carries a small check beside its quiet fill.
	 * The recommended plan (the one with a badge) is named in red beside its name; it is not
	 * lifted, widened, boxed or ruled. From tablet the columns share their rows, so names, prices, sentences and buttons line up
	 * across them. One button is filled: the only plan's with a button, else the first recommended plan's.
	 *
	 * Layouts: "Columns" (the default) parts the plans by column rules; "Boxes" sets each in a thin square frame, the
	 * recommended plan's in full ink with its label on the top line (REVIEW.md D47).
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices of the period not chosen stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run: without them every price shows with
	 * its own note and the switch is left out, and a printed page shows the period chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Pay by the month, or by the year and save two months',
		headingLevel = 'h2',
		lead = 'Every rate includes all fourteen issues online. Prices are in US dollars, with postage in the US included.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		variant_layout = 'columns',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const periods = $derived([
		{ id: 'monthly', label: has(monthlyLabel) ? monthlyLabel : 'Monthly', prop: 'monthlyLabel' },
		{ id: 'annual', label: has(annualLabel) ? annualLabel : 'Annual', prop: 'annualLabel' }
	]);
	/** How many columns the plans take: as many as there are up to three on a tablet and four from desktop. */
	const count = $derived(Array.isArray(plans) ? plans.length : 0);
	/** One button is filled: the only plan with a button, else the first recommended plan with one. */
	const primaryId = $derived.by(() => {
		const actionable = Array.isArray(plans) ? plans.filter((plan) => has(plan.actionLabel)) : [];
		return (actionable.length === 1 ? actionable[0] : actionable.find((plan) => has(plan.badge)))?.id;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet price(period, amount, note)}
	{#if has(amount) || has(note)}
		<p class={['billing__price-row', billing !== period && 'so-choice-off']}>
			{#if has(amount)}<span class="billing__price">{amount}</span>{/if}
			{#if has(note)}<span class="billing__price-note">{note}</span>{/if}
		</p>
	{/if}
{/snippet}

<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, `billing--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="billing__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['billing__switch', so_o?.switch]} hidden={!has(plans)} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
			{#each periods as period (period.id)}
				<SoLink
					data-so-text={so_text?.(period.prop)}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === period.id}
					onclick={() => (billing = period.id)}
					class="billing__option">{period.label}</SoLink
				>
			{/each}
		</div>
		{#if has(plans)}
			<ul class={['billing__plans', `billing__plans--${count > 4 ? 'many' : count}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						{#if has(plan.name) || featured}
							<div class="billing__head">
								{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>{/if}
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
							</div>
						{/if}
						<div class="billing__body">
							<div class="billing__prices">
								{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
								{@render price('annual', plan.annualPrice, plan.annualNote)}
							</div>
							<div class="billing__terms">
								{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
								{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
							</div>
						</div>
						{#if has(plan.actionLabel)}
							<div class="billing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={plan.id === primaryId ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.billing {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.billing:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.billing:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.billing__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.billing__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.billing__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The billing switch: one compact segmented control under the introduction, its labels in the button face's small
	 * capitals. The track is the one edge; the option that is on takes a quiet fill and the ink (the theme's own rule
	 * for a pressed secondary button), the other rests in the muted tone and gains an edge under the pointer. */
	.billing__switch {
		/* Two equal tracks, so the options are one width and a long label wraps between words, never inside one. */
		display: inline-grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		justify-self: start;
		max-width: 100%;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		border: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		border-radius: var(--so-radius-button);
	}
	.billing__switch:where([hidden]) {
		display: none;
	}
	/* A block, not a row of flex items, so the check runs in the label's first line and a long label's later lines
	 * take the option's whole width. */
	:where(.billing__switch) :global(.billing__option) {
		display: block;
		align-content: center;
		width: auto;
		min-width: 0;
		min-height: 36px;
		padding-block: 0.5em;
		border-color: transparent;
		overflow-wrap: normal;
		word-break: normal;
		hyphens: manual;
		text-wrap: wrap;
	}
	/* The option that is on carries a small check in its own ink, beside a fill too quiet to mark it alone; the other
	 * keeps the check's room empty, so neither label moves when the choice changes. */
	:where(.billing__switch) :global(.billing__option)::before {
		content: '';
		display: inline-block;
		inline-size: 0.75em;
		block-size: 0.75em;
		margin-inline-end: 0.5em;
		vertical-align: -0.05em;
		background-color: currentColor;
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.5 6.5 4.5 9.5 10.5 2.5' fill='none' stroke='%23000' stroke-width='2'/%3E%3C/svg%3E") center / contain no-repeat;
		visibility: hidden;
	}
	:where(.billing__switch) :global(.billing__option:where([aria-pressed='true']))::before {
		visibility: visible;
	}
	/* On a phone the options take a narrow inset and the check sits close, so a long label wraps cleanly. */
	@media (max-width: 599px) {
		:where(.billing__switch) :global(.billing__option) {
			padding-inline: var(--so-space-xs);
		}
		:where(.billing__switch) :global(.billing__option)::before {
			margin-inline-end: var(--so-space-2xs);
		}
	}
	/* The focus ring is drawn inside the option, space.2xs in from its edge, so a clear gap parts it from the track. */
	:where(.billing__switch) :global(.billing__option:where(:focus-visible)) {
		outline-offset: calc(-1 * (var(--so-space-2xs) + 2px));
	}
	:where(.billing__switch) :global(.billing__option:where([aria-pressed='false'])) {
		--so-btn-fg: var(--so-color-muted);
	}
	:where(.billing--tone-inverse .billing__switch) :global(.billing__option:where([aria-pressed='false'])) {
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	@media (any-pointer: coarse) {
		:where(.billing__switch) :global(.billing__option) {
			min-height: 44px;
		}
	}
	/* With forced colours the fill is lost, so the option that is on gains a bar inside its foot. */
	@media (forced-colors: active) {
		:where(.billing__switch) :global(.billing__option:where([aria-pressed='true'])) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 5px;
		}
	}
	/* Without scripts the switch would do nothing (every price shows, with its own note), and a printed page shows the
	 * period chosen, which its note names: either way the switch is left out. */
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__switch {
			display: none;
		}
	}

	/* The plans: one under another on a phone, parted by space; from tablet, columns parted by column rules. */
	.billing__plans {
		--billing-box-gap-scale: 100; /* The space between the plans in Boxes, as a percentage of its own. */
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A plan's three rows: the name and its badge, the body (the rate first, then the sentence and what it includes), the
	 * button. */
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: repeat(2, auto) 1fr;
		align-content: start;
		min-width: 0;
	}
	/* The badge stands after the name on its line, in the kicker's red capitals, never over it (REVIEW.md D46). */
	.billing__head {
		grid-row: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		min-width: 0;
	}
	.billing__badge {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) .billing__eyebrow,
	:where(.billing--tone-inverse) .billing__badge {
		color: var(--so-color-accent);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The plan's sentence is read: body text in full ink, taking its column (REVIEW.md D4, D8). */
	.billing__description {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* The price at heading size in the headline face, with its billing note on its baseline. Without scripts both
	 * periods' prices show, one under the other. */
	.billing__prices {
		display: grid;
		row-gap: var(--so-space-xs);
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.billing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.billing__price-note {
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		word-break: auto-phrase;
	}

	/* The rate xs under the name, then the sentence and what it includes. From tablet the rate takes a row the plans
	 * share, so their sentences start level (REVIEW.md D45); each list follows its own sentence. */
	.billing__body {
		grid-row: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		margin-block-start: var(--so-space-xs);
	}
	:where(.billing__body) :global(.billing__features) {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/* The button closes the column: full width on a phone, its own width from tablet, level across the plans. */
	.billing__actions {
		grid-row: 3;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: end;
		margin-block-start: var(--so-space-lg);
	}
	:where(.billing__actions) :global(.billing__action) {
		width: 100%;
	}
	:where(.billing--tone-inverse) .billing__price-note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet the opening stands centred over the plans (REVIEW.md D11), the switch centred under it. Two or three equal
	 * columns (two for four or more plans), each plan's name, rate, sentence and button rows shared across its row, so
	 * they line up. Every plan after the first in its row has a column rule in the gutter before it. */
	@media (min-width: 768px) {
		.billing__switch {
			justify-self: center;
		}
		.billing__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.billing__lead {
			text-wrap: balance;
		}
		.billing__plans {
			/* How far the rule stands from the gutter's middle towards the text before it (REVIEW.md D44): the buttons fill
			 * their columns here, so it stands in the middle. */
			--billing-lean: 0px;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
		}
		.billing__plans:where(.billing__plans--3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A plan alone stands on the reading measure under the opening. */
		.billing__plans:where(.billing__plans--1) {
			grid-template-columns: minmax(0, var(--so-container-reading));
			justify-content: center;
		}
		.billing__plan {
			position: relative;
			grid-row: span 4;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		.billing__body {
			grid-row: 2 / span 2;
			grid-template-rows: subgrid;
			align-content: normal;
		}
		.billing__actions {
			grid-row: 4;
		}
		.billing__plan::after {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--billing-lean));
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.billing__plan:where(.billing__plans--2 > :nth-child(2n), .billing__plans--4 > :nth-child(2n), .billing__plans--many > :nth-child(2n))::after,
		.billing__plan:where(.billing__plans--3 > :not(:nth-child(3n + 1)))::after {
			content: '';
		}
		/* A second row of plans stands apart from the first by space, not a rule. */
		.billing__plan:where(.billing__plans--4 > :nth-child(n + 3), .billing__plans--many > :nth-child(n + 3)) {
			margin-block-start: var(--so-space-2xl);
		}
	}

	/* From desktop: as many columns as plans up to four; five or six take three to a row. The buttons no longer
	   fill their columns, so the column rules stand a little nearer the text before them (REVIEW.md D44). */
	@media (min-width: 1024px) {
		.billing__plans {
			--billing-lean: calc(var(--so-grid-gutter) / 7);
		}
		.billing__plans:where(.billing__plans--4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.billing__plans:where(.billing__plans--many) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.billing--layout-columns .billing__actions) :global(.billing__action) {
			width: auto;
		}
		.billing__actions:where(.billing--layout-columns *) {
			align-items: start;
		}
		.billing__plan:where(.billing__plans--4 > :not(:first-child), .billing__plans--many > :not(:nth-child(3n + 1)))::after {
			content: '';
		}
		.billing__plan:where(.billing__plans--many > :nth-child(3n + 1))::after {
			content: none;
		}
		.billing__plan:where(.billing__plans--4 > *, .billing__plans--many > :nth-child(3)) {
			margin-block-start: 0;
		}
	}

	/*
	 * Boxes (REVIEW.md D47): each plan in a thin square frame, `space.lg` apart, its button as wide as the box. The
	 * recommended plan's frame is the full ink and its label stands on the top line, on the section's own ground, which
	 * every box between the two hands down.
	 */
	.billing__inner:where(.billing--layout-boxes *),
	.billing__plans:where(.billing--layout-boxes *),
	.billing__head:where(.billing--layout-boxes *) {
		background-color: inherit;
	}
	.billing__plans:where(.billing--layout-boxes *) {
		--billing-pad: var(--so-space-lg);
		--billing-box-gap: calc(var(--so-space-lg) * var(--billing-box-gap-scale) / 100);
		gap: var(--billing-box-gap);
	}
	.billing__plan:where(.billing--layout-boxes *) {
		position: relative;
		padding: max(var(--billing-pad), var(--so-space-lg)) var(--billing-pad);
		border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		border-radius: var(--so-radius-md);
		background-color: inherit;
	}
	.billing__plan:where(.billing--layout-boxes .billing__plan--featured) {
		border-color: currentColor;
	}
	.billing__plan:where(.billing--layout-boxes *)::after {
		content: none;
	}
	.billing__badge:where(.billing--layout-boxes *) {
		position: absolute;
		inset-block-start: 0;
		margin-inline-start: calc(-1 * var(--so-space-xs));
		max-width: calc(100% - 2 * var(--billing-pad) + 2 * var(--so-space-xs));
		padding-inline: var(--so-space-xs);
		background-color: inherit;
		translate: 0 -50%;
	}
	/* The plans share their rows from tablet, so the space between two rows of boxes is the second row's margin. */
	@media (min-width: 768px) {
		.billing__plans:where(.billing--layout-boxes *) {
			row-gap: 0;
		}
		.billing__plans:where(.billing--layout-boxes .billing__plans--3) {
			--billing-pad: var(--so-space-md);
		}
		.billing__plan:where(.billing--layout-boxes .billing__plans--4 > :nth-child(n + 3), .billing--layout-boxes .billing__plans--many > :nth-child(n + 3)) {
			margin-block-start: var(--billing-box-gap);
		}
	}
	/* Four boxes stay two by two until there is room for four. */
	@media (min-width: 1024px) {
		.billing__plans:where(.billing--layout-boxes *) {
			--billing-pad: var(--so-space-xl);
		}
		.billing__plans:where(.billing--layout-boxes .billing__plans--4) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.billing__plan:where(.billing--layout-boxes .billing__plans--many > :nth-child(3)) {
			margin-block-start: 0;
		}
	}
	@media (min-width: 1280px) {
		.billing__plans:where(.billing--layout-boxes .billing__plans--4) {
			--billing-pad: var(--so-space-lg);
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.billing__plan:where(.billing--layout-boxes .billing__plans--4 > *) {
			margin-block-start: 0;
		}
	}
</style>
