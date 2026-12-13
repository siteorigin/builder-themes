<script>
	/**
	 * Pricing with a billing switch: the ruled plan rows of Pricing plans, with a square segmented Monthly / Annual
	 * switch that swaps every price and its note at once when the plans have both prices. The recommended plan sits on the
	 * dark ground. Without scripts every price shows with its own note and the switch is left out, and a printed page
	 * shows the period chosen.
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices for the other period stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Payment options',
		heading = 'Advice throughout the year',
		headingLevel = 'h2',
		lead = 'We agree how often we meet and how you pay before the first call.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		variant_tone = 'default',
		variant_period = 'monthly',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const listId = `${uid}-plans`;
	let choice = $state(null);
	const billing = $derived(choice?.initial === variant_period ? choice.value : variant_period);
	const choose = (value) => { choice = { initial: variant_period, value }; };
	const month = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const year = $derived(has(annualLabel) ? annualLabel : 'Annual');

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	const hasPrices = (plan) => has(plan.monthlyPrice) || has(plan.annualPrice) || has(plan.monthlyNote) || has(plan.annualNote);
	const hasSummary = (plan) => has(plan.name) || has(plan.description) || has(plan.badge) || hasPrices(plan);
	const hasAction = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const shown = $derived(Array.isArray(plans) ? plans.filter((plan) => hasSummary(plan) || has(plan.features) || hasAction(plan)) : []);
	// A plan sold for one period must never look like the price for another. Keep the available
	// prices together when the list is mixed or the author chooses to show both.
	const priced = $derived(shown.filter(hasPrices));
	const switchable = $derived(variant_period !== 'both' && has(priced) && priced.every((plan) => has(plan.monthlyPrice) && has(plan.annualPrice)));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || has(shown) || so_editing}
<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', so_o?.container]}>
		<div class={['billing__split', so_o?.split]}>
			{#if hasIntro || switchable}
				<div class={['billing__rail', so_o?.rail]}>
					{#if hasIntro}
						<div class={['billing__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if switchable}
						<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
							<SoLink
								data-so-text={so_text?.('monthlyLabel')}
								link={null}
								appearance="secondary"
								so_control
								aria-pressed={billing === 'monthly'}
								aria-controls={listId}
								onclick={() => choose('monthly')}
								class={['billing__option', so_o?.option]}>{month}</SoLink
							>
							<SoLink
								data-so-text={so_text?.('annualLabel')}
								link={null}
								appearance="secondary"
								so_control
								aria-pressed={billing === 'annual'}
								aria-controls={listId}
								onclick={() => choose('annual')}
								class={['billing__option', so_o?.option]}>{year}</SoLink
							>
						</div>
					{/if}
				</div>
			{/if}
			{#if has(shown)}
				<ul role="list" id={listId} class={['billing__plans', so_o?.grid]}>
					{#each plans as plan (plan.id)}
						{#if shown.includes(plan)}
							{@const featured = has(plan.badge)}
							<li class={['billing__plan', featured && 'billing__plan--featured', featured && variant_tone === 'inverse' && 'so-surface', so_o?.plan, so_oi?.[plan.id]?.plan]}>
								{#if hasSummary(plan)}
									<div class="billing__summary">
										{#if has(plan.name)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
										{/if}
										{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
										{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
										{#if hasPrices(plan)}
											<div class="billing__prices">
												{#if has(plan.monthlyPrice) || has(plan.monthlyNote)}
													<p class={['billing__price-row', switchable && billing !== 'monthly' && 'so-choice-off']}>
														{#if has(plan.monthlyPrice)}
															<span data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.monthlyPrice}</bdi></span>
														{/if}
														{#if has(plan.monthlyNote)}
															<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class="billing__price-note">{plan.monthlyNote}</span>
														{:else}
															<span class="billing__price-note">{month}</span>
														{/if}
													</p>
												{/if}
												{#if has(plan.annualPrice) || has(plan.annualNote)}
													<p class={['billing__price-row', switchable && billing !== 'annual' && 'so-choice-off']}>
														{#if has(plan.annualPrice)}
															<span data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.annualPrice}</bdi></span>
														{/if}
														{#if has(plan.annualNote)}
															<span data-so-text={so_text?.('plans.annualNote', plan.id)} class="billing__price-note">{plan.annualNote}</span>
														{:else}
															<span class="billing__price-note">{year}</span>
														{/if}
													</p>
												{/if}
											</div>
										{/if}
									</div>
								{/if}
								{#if has(plan.features) || hasAction(plan)}
									<div class="billing__detail">
										{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
										{#if hasAction(plan)}
											<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.billing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading and the plans: how many of twelve columns the heading takes, from desktop up. The space between them
	   is the container's. */
	.billing__split {
		--billing-heading-share: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	/* The rail. */
	.billing__rail {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
	}
	.billing__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) .billing__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.billing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.billing__lead {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The plans hang from one ink rule; each row is ruled below with a hairline. The list is the container its rows lay
	   themselves out against, so a row is two columns wherever the column has room, not only at a wide screen. */
	.billing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	@container (min-width: 34rem) {
		.billing__plan:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
	}

	/* The recommended plan: the dark ground, set a step out so its text keeps the rows' edge. On a dark section it is
	   white instead, and its buttons take the white ground's colours through so-surface. */
	.billing__plan:where(.billing__plan--featured:not(.so-surface)) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	.billing__plan:where(.billing__plan--featured) {
		margin-inline: calc(var(--so-space-md) * -1);
		padding-inline: var(--so-space-md);
		border-block-end-color: transparent;
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.billing__plan:where(.billing__plan--featured.so-surface) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	@media (min-width: 1024px) {
		.billing__plan:where(.billing__plan--featured) {
			margin-inline: calc(var(--so-space-lg) * -1);
			padding-inline: var(--so-space-lg);
		}
	}

	.billing__summary {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The badge reads above the name, as a small label: gold on the dark ground, the brand colour on the light ones. */
	.billing__badge {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-accent);
	}
	:where(.billing__plan--featured.so-surface) .billing__badge {
		color: var(--so-color-brand);
	}
	.billing__description {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.billing__plan--featured) .billing__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.billing__plan--featured.so-surface) .billing__description {
		color: var(--so-color-muted);
	}

	/* The price: a display figure in tabular numerals, its billing note beside it small. */
	.billing__prices {
		display: grid;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.billing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__price-note,
	:where(.billing__plan--featured) .billing__price-note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.billing__plan--featured.so-surface) .billing__price-note {
		color: var(--so-color-muted);
	}

	/* The switch: one hairline track, the same corners as other controls, the chosen period filled by the theme's choice
	   group. Without scripts it would do nothing, and a printed page shows the period chosen: either way it is left out. */
	.billing__switch {
		display: inline-flex;
		max-width: 100%;
		gap: 2px;
		padding: 2px;
		border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
		border-radius: var(--so-radius-button);
	}
	:where(.billing__switch) :global(.billing__option) {
		min-width: 0;
	}
	:where(:global(:root:not(.so-js))) .billing__rail:where(:has(> .billing__switch:only-child)),
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__rail:where(:has(> .billing__switch:only-child)),
		.billing__switch {
			display: none;
		}
	}

	.billing__detail {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.billing__detail) :global(.billing__features) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* From desktop the heading takes its share of twelve columns (four by default) and the rest stands beside it; with no
	   heading it keeps to the container. */
	@media (min-width: 1024px) {
		.billing__split:where(:has(> .billing__rail + *)) {
			flex-direction: row;
			align-items: flex-start;
		}
		.billing__rail:where(:not(:only-child)) {
			flex: var(--billing-heading-share) 1 0;
			min-width: 0;
		}
		:where(.billing__rail) + .billing__plans {
			flex: calc(12 - var(--billing-heading-share)) 1 0;
			min-width: 0;
		}
	}
</style>
