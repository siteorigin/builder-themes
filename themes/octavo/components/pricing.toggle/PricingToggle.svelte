<script>
	/**
	 * Two billing periods on a single ruled grid. A fixed offer appears once. A plan
	 * with both prices changes its amount, note and optional annual destination together.
	 * Both offers remain readable and linked without scripts.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Membership',
		heading = 'Pay monthly, or once a year',
		headingLevel = 'h2',
		lead = 'Choose the monthly rate or pay for ten months and read for a year. Prices are examples.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		actionStyle = 'auto',
		variant_layout = 'columns',
		variant_ink = 'first',
		variant_billing = 'monthly',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const listed = $derived(Array.isArray(plans) ? plans.filter((plan) => has(plan.name)) : []);
	const long = (price) => String(price).trim().length > 7;
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);

	const monthly = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const annual = $derived(has(annualLabel) ? annualLabel : 'Annual');
	const separate = (plan) => has(plan.annualPrice) && has(plan.annualActionLabel) && has(plan.annualActionLink);
	const distinct = (plan) => has(plan.monthlyPrice) && has(plan.annualPrice) &&
		(plan.monthlyPrice !== plan.annualPrice || plan.monthlyNote !== plan.annualNote || separate(plan));
	const switchable = $derived(variant_billing !== 'both' && listed.some(distinct));
	let choice = $state(null);
	const billing = $derived(switchable ? choice ?? variant_billing : 'both');

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || listed.length || so_editing}
	<section
		class={['billing', 'so-section', `billing--tone-${variant_tone}`, `billing--layout-${variant_layout}`, `billing--ink-${variant_ink}`, listed.length === 1 && 'billing--single', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['billing__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['billing__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
						onclick={() => (choice = 'monthly')}
						class={['billing__option', so_o?.option]}>{monthly}</SoLink
					>
					<SoLink
						data-so-text={so_text?.('annualLabel')}
						link={null}
						appearance="secondary"
						so_control
						aria-pressed={billing === 'annual'}
						onclick={() => (choice = 'annual')}
						class={['billing__option', so_o?.option]}>{annual}</SoLink
					>
				</div>
			{/if}
			{#if listed.length}
				<ul role="list" class={['billing__plans', so_o?.grid]}>
					{#each plans as plan (plan.id)}
						{#if has(plan.name)}
							{@const featured = has(plan.badge)}
							{@const appearance = actionStyle === 'auto' ? (featured ? 'primary' : 'secondary') : actionStyle}
							<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
								<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
								{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								{#if has(plan.monthlyPrice) || has(plan.annualPrice)}
									<div class="billing__prices" aria-live={switchable ? 'polite' : undefined} aria-atomic="true">
										{#if has(plan.monthlyPrice)}
											<p class={['billing__price-row', distinct(plan) && billing === 'annual' && 'so-state-off']}>
												<span data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', long(plan.monthlyPrice) && 'billing__price--long', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.monthlyPrice}</span>
												{#if has(plan.monthlyNote)}
													<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class={['billing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.monthlyNote}</span>
												{:else if distinct(plan) || !has(plan.annualPrice)}
													<span class="billing__period">{monthly}</span>
												{/if}
											</p>
										{/if}
										{#if has(plan.annualPrice) && (distinct(plan) || !has(plan.monthlyPrice))}
											<p class={['billing__price-row', distinct(plan) && billing === 'monthly' && 'so-state-off']}>
												<span data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', long(plan.annualPrice) && 'billing__price--long', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.annualPrice}</span>
												{#if has(plan.annualNote)}
													<span data-so-text={so_text?.('plans.annualNote', plan.id)} class={['billing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.annualNote}</span>
												{:else}
													<span class="billing__period">{annual}</span>
												{/if}
											</p>
										{/if}
									</div>
								{/if}
								{#if has(plan.features)}
									<div class={['billing__benefits', so_o?.features, so_oi?.[plan.id]?.features]}>
										<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />
									</div>
								{/if}
								{#if linked(plan) || separate(plan)}
									<div class="billing__actions">
										{#if linked(plan) && !(separate(plan) && !has(plan.monthlyPrice))}
											<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} {appearance}
												class={['billing__action', separate(plan) && billing === 'annual' && 'so-state-off', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
										{/if}
										{#if separate(plan)}
											<SoLink data-so-text={so_text?.('plans.annualActionLabel', plan.id)} link={plan.annualActionLink} {appearance}
												class={['billing__action', distinct(plan) && billing === 'monthly' && 'so-state-off', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.annualActionLabel}</SoLink>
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--billing-muted: var(--so-color-muted);
		--billing-kicker: var(--so-color-brand);
	}
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--billing-muted: var(--so-color-muted);
		--billing-kicker: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--billing-muted: var(--so-color-on-inverse);
		--billing-kicker: var(--so-color-on-inverse);
	}
	.billing {
		container-type: inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.billing__inner {
		display: grid;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.billing__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-kicker);
	}
	.billing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.billing__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}
	/* The switch: one hairline track, square, the open option filled by the theme's choice-group rule. */
	.billing__switch {
		display: inline-flex;
		justify-self: start;
		max-inline-size: 100%;
		flex-wrap: wrap;
		border: 1px solid currentColor;
	}
	/* Print and script-free pages include both periods with their own prices, notes and destinations. */
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__switch {
			display: none;
		}
	}
	:where(.billing__switch) :global(.billing__option) {
		min-height: 2.75rem;
		flex: 1 1 auto;
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
		padding-inline: var(--so-space-md);
	}
	/* Columns on the site grid's gutter; each plan lays its six rows on the list's rows (subgrid), so names, prices,
	   features and buttons line up across plans whatever each one holds. The list's own row gap is none. */
	.billing__plans {
		--billing-scale: 100;
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		margin-block-end: calc(-1 * var(--so-space-xl));
	}
	.billing__plan {
		display: grid;
		grid-row: span 6;
		grid-template-rows: subgrid;
		align-content: start;
		min-width: 0;
		margin-block-end: var(--so-space-xl);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	/* The recommended plan: its label says so in text, and the whole column is printed on the cover ink. */
	:where(.billing--ink-first) {
		--billing-field: var(--so-color-cover, var(--so-color-brand));
		--billing-ink: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	:where(.billing--ink-second) {
		--billing-field: var(--so-color-cover-2, var(--so-color-inverse));
		--billing-ink: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	:where(.billing--ink-third) {
		--billing-field: var(--so-color-cover-3, var(--so-color-accent));
		--billing-ink: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	:where(.billing--ink-rule) .billing__plan--featured {
		border-block-start: var(--so-border-masthead, 4px solid currentColor);
		border-block-start-color: currentColor;
	}
	:where(.billing--ink-first, .billing--ink-second, .billing--ink-third) .billing__plan--featured {
		padding-inline: var(--so-space-md);
		border-block-start-color: transparent;
		background-color: var(--billing-field);
		color: var(--billing-ink);
		--billing-muted: currentColor;
		--billing-kicker: currentColor;
		--so-surface-ink: var(--billing-ink);
		--so-surface-ink-text: var(--billing-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--billing-ink) 88%, var(--billing-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.billing__badge {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-kicker);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		grid-row: 2;
		margin-block-end: var(--so-space-xs);
		text-transform: var(--so-text-h3-transform);
	}
	.billing__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		grid-row: 3;
		max-width: 28em;
		margin-block-end: var(--so-space-md);
		color: var(--billing-muted);
	}
	.billing__prices {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-sm);
		grid-row: 4;
		margin-block-end: var(--so-space-md);
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: calc(var(--so-text-stat-size) * var(--billing-scale) / 100);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.billing__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--billing-muted);
	}
	:where(.billing__plan) .billing__benefits {
		grid-row: 5;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* One to six levels. Four compare in pairs before all four can sit together.
	   A row is the same six fields set across the page, with room for the benefits. */
	@container (min-width: 40rem) {
		:where(.billing--layout-columns) .billing__plans {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 46rem) {
		:where(.billing--layout-columns) .billing__plans:where(:has(> :nth-child(3):last-child, > :nth-child(6))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.billing--layout-columns) .billing__plans:where(:has(> :nth-child(5):last-child)) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.billing--layout-columns .billing__plans:has(> :nth-child(5):last-child)) .billing__plan {
			grid-column: span 2;
		}
		:where(.billing--layout-columns .billing__plans:has(> :nth-child(5):last-child)) .billing__plan:where(:nth-last-child(-n + 2)) {
			grid-column: span 3;
		}
	}
	@container (min-width: 68rem) {
		:where(.billing--layout-columns) .billing__plans:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.billing__plans:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	.billing__actions {
		display: grid;
		grid-row: 6;
		align-self: end;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	.billing__price:where(.billing__price--long) {
		font-size: calc(var(--so-text-h2-size) * var(--billing-scale) / 100);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container (min-width: 58rem) {
		:where(.billing--layout-rows, .billing--single) .billing__plan {
			grid-row: auto;
			padding-inline: var(--so-space-md);
			grid-template-rows: auto auto 1fr;
			grid-template-columns: minmax(0, 3fr) minmax(0, 3fr) minmax(0, 4fr) minmax(0, 2fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.billing--layout-rows, .billing--single) .billing__name,
		:where(.billing--layout-rows, .billing--single) .billing__badge,
		:where(.billing--layout-rows, .billing--single) .billing__description {
			grid-column: 1;
		}
		:where(.billing--layout-rows, .billing--single) .billing__prices {
			grid-row: 1 / -1;
			grid-column: 2;
			margin: 0;
		}
		:where(.billing--layout-rows, .billing--single) .billing__benefits {
			grid-row: 1 / -1;
			grid-column: 3;
			margin: 0;
		}
		:where(.billing--layout-rows, .billing--single) .billing__actions {
			grid-row: 1 / -1;
			grid-column: 4;
			align-self: start;
		}
	}
	:where(.billing__plan) :global(.billing__action) {
		inline-size: 100%;
		max-inline-size: 100%;
		white-space: normal;
		text-wrap: balance;
	}

	:where(.billing__switch) :global(.billing__option:where([aria-pressed='true'])) {
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
</style>
