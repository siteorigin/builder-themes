<script>
	/**
	 * Pricing with a billing switch: the Pricing columns, each with a monthly and an annual price, and a square two-option
	 * switch under the heading that shows one period's prices at a time. Ruled columns with the recommended plan alone on
	 * a solid field, prices in display type with their notes in the label face. The prices not chosen stay in the page;
	 * without scripts and in print, every price shows with its period and the switch is left out.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Retainers',
		heading = 'Keep the studio on call',
		headingLevel = 'h2',
		lead = 'Sample prices. Pay month to month, or for the year in one go.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans = [],
		initialPeriod = 'monthly',
		unavailableLabel = 'Not offered',
		variant_display = 'switch',
		so_editing,
		numbered = true,
		variant_highlight = 'solid',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const rated = (plan) => has(plan.monthlyPrice) || has(plan.annualPrice) || has(plan.monthlyNote) || has(plan.annualNote);
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing === true);
	const filled = (plan) => has(plan.name) || has(plan.description) || rated(plan) || has(plan.features) || linked(plan);
	const rows = $derived(plans.filter(filled));
	const monthly = $derived(rows.some((plan) => has(plan.monthlyPrice) || has(plan.monthlyNote)));
	const annual = $derived(rows.some((plan) => has(plan.annualPrice) || has(plan.annualNote)));
	const switching = $derived(variant_display === 'switch' && monthly && annual);
	let billing = $derived(initialPeriod);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each plan's name sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	const periods = $derived([
		{ id: 'monthly', label: has(monthlyLabel) ? monthlyLabel : 'Monthly' },
		{ id: 'annual', label: has(annualLabel) ? annualLabel : 'Annual' }
	]);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!hasIntro && !rows.length && so_editing !== true}
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['billing__inner', so_o?.container]}>
		<div class={['billing__top', !hasIntro && 'billing__top--alone']} hidden={!hasIntro && !switching}>
			{#if hasIntro}
				<div class={['billing__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if switching}
				<div
					class={['billing__switch', 'so-choice-group', so_o?.switch]}
					role="group"
					aria-label={has(switchLabel) ? switchLabel : 'Billing period'}
				>
					{#each periods as period (period.id)}
						<SoLink
							link={null}
							appearance="secondary"
							class={['billing__option', so_o?.option]}
							so_control
							onclick={() => (billing = period.id)}
							aria-pressed={billing === period.id}>{period.label}</SoLink
						>
					{/each}
				</div>
			{/if}
		</div>
		{#if has(plans)}
			<ul
				hidden={!rows.length}
				class={[
					'billing__grid',
					rows.length === 1 && 'billing__grid--one',
					rows.length === 4 && 'billing__grid--four',
					so_o?.grid
				]}
			>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge) && variant_highlight !== 'badge'}
					<li
						hidden={!filled(plan)}
						class={[
							'billing__plan',
							featured && 'billing__plan--featured',
							featured && variant_highlight === 'accent' && 'billing__plan--accent',
							so_o?.plan,
							so_oi?.[plan.id]?.plan
						]}
					>
						<div class="billing__plan-head">
							<div class={['billing__title-row', !numbered && 'billing__title-row--plain']}>
								{#if has(plan.name)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.planName, so_oi?.[plan.id]?.planName]}>{plan.name}</svelte:element>
								{/if}
								{#if has(plan.badge)}<span data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</span>{/if}
							</div>
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>

						{#if rated(plan)}
							<div class={['billing__prices', switching && 'billing__prices--switch']}>
								{#if monthly}
									<p class={['billing__price-row', switching && billing !== 'monthly' && 'so-state-off']}>
										<span class={['billing__period', has(plan.monthlyNote) && 'billing__period--noted']}>{periods[0].label}</span>
										{#if has(plan.monthlyPrice)}
											<span
												data-so-text={so_text?.('plans.monthlyPrice', plan.id)}
												style:--billing-digits={Math.max(String(plan.monthlyPrice).length, 9)}
												class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}
											>{plan.monthlyPrice}</span>
										{/if}
										{#if has(plan.monthlyNote)}
											<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class="billing__price-note">{@render prose(plan.monthlyNote)}</span>
										{:else if !has(plan.monthlyPrice)}
											<span class="billing__price-note">{has(unavailableLabel) ? unavailableLabel : 'Not offered'}</span>
										{/if}
									</p>
								{/if}
								{#if annual}
									<p class={['billing__price-row', switching && billing !== 'annual' && 'so-state-off']}>
										<span class={['billing__period', has(plan.annualNote) && 'billing__period--noted']}>{periods[1].label}</span>
										{#if has(plan.annualPrice)}
											<span
												data-so-text={so_text?.('plans.annualPrice', plan.id)}
												style:--billing-digits={Math.max(String(plan.annualPrice).length, 9)}
												class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}
											>{plan.annualPrice}</span>
										{/if}
										{#if has(plan.annualNote)}
											<span data-so-text={so_text?.('plans.annualNote', plan.id)} class="billing__price-note">{@render prose(plan.annualNote)}</span>
										{:else if !has(plan.annualPrice)}
											<span class="billing__price-note">{has(unavailableLabel) ? unavailableLabel : 'Not offered'}</span>
										{/if}
									</p>
								{/if}
							</div>
						{/if}
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
						{#if has(plan.actionLabel)}
							<div hidden={!linked(plan)} class="billing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}
									>{plan.actionLabel}</SoLink
								>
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.billing:where(.billing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.billing:where(.billing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.billing__top {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xl);
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
	}
	.billing__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.billing__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.billing__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__lead {
		color: var(--so-color-on-inverse);
	}

	/* The billing switch: two square options in one edge of ink, the chosen one filled (the theme's choice group). */
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		gap: 0;
		padding: var(--so-space-2xs);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-button);
	}
	:where(.billing__switch) :global(.billing__option) {
		flex-grow: 1;
	}
	/* Both rates keep a visible label without scripts, in print and when the two rates are shown together. */
	.billing__period {
		flex-basis: 100%;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	@media screen {
		:where(:global(.so-js) .billing__prices--switch) .billing__period:where(.billing__period--noted) {
			display: none;
		}
	}
	.billing__switch {
		min-inline-size: 0;
		max-inline-size: 100%;
	}

	/* The columns: each opens on a heavy rule, and the plans count themselves (the list's own count). */
	.billing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		counter-reset: billing;
	}

	.billing__plan {
		position: relative;
		container-type: inline-size;
		counter-increment: billing;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xl);
		min-width: 0;
		padding-block: var(--so-space-xl);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		color: inherit;
		background: none;
	}
	/* The recommended plan is the page's one solid field: ink on a light page, violet on a dark one. Its buttons and
	   focus ring take the colours drawn on that ground. */
	.billing__plan:where(.billing__plan--featured) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-inline: var(--so-space-xl);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.billing--tone-inverse) .billing__plan:where(.billing__plan--featured) {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.billing__plan-head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* Index and badge on one line of markers, the name beneath. */
	.billing__title-row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas: 'idx badge' 'name name';
		align-items: center;
		gap: var(--so-space-xs);
	}
	.billing__title-row::before {
		grid-area: idx;
		content: counter(billing, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__title-row::before,
	:where(.billing__plan--featured) .billing__title-row::before {
		color: inherit;
	}
	.billing__name {
		grid-area: name;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.25);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	/* One lime mark, square, with ink on it. */
	.billing__badge {
		grid-area: badge;
		justify-self: end;
		/* The badge sits in the marker line without making it taller than the index beside it. */
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		margin-block: calc(var(--so-space-2xs) * -1);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.billing__description {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__description,
	:where(.billing__plan--featured) .billing__description {
		color: inherit;
	}

	/* The amount in display type; the words around it (from, per project, plus GST) small in the label face on its
	   baseline. */
	.billing__prices {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
	}
	.billing__price {
		unicode-bidi: isolate;
		min-width: 0;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-body-size), 156cqi / var(--billing-digits, 9), var(--so-text-h2-size));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.billing__price-note {
		min-width: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
		word-break: auto-phrase;
	}
	:where(.billing--tone-inverse) .billing__price-note,
	:where(.billing__plan--featured) .billing__price-note {
		color: inherit;
	}

	/* A ruled check list: a hairline closes each line. */
	:where(.billing__plan) :global(.billing__features) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.billing__plan) :global(.billing__features > li) {
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}

	/* A full-width button on a phone, its own width from tablet. */
	.billing__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
	}
	:where(.billing__actions) :global(.billing__action) {
		width: 100%;
	}

	@media (min-width: 768px) {
		.billing__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.billing__actions {
			align-items: start;
		}
		:where(.billing__actions) :global(.billing__action) {
			width: fit-content;
		}
	}

	/* From desktop each plan is four rows of the grid (head, price, features, button), shared across the row, and the
	   intro steps: the heading across the first columns, the standfirst in from the far side. */
	@media (min-width: 1024px) {
		.billing__top {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
		}
		.billing__intro {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
		}
		.billing__switch {
			grid-column: 1 / -1;
			justify-self: start;
			max-width: 100%;
		}
		.billing__eyebrow {
			grid-column: 1 / -1;
			justify-self: start;
		}
		.billing__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 8 / 12, 1));
		}
		.billing__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-xs);
		}
		.billing__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(16rem, 27%)), 1fr));
		}
		.billing__grid:where(.billing__grid--one, .billing__grid--four) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.billing__plan-head {
			grid-row: 1;
		}
		.billing__prices {
			grid-row: 2;
		}
		:where(.billing__plan) :global(.billing__features) {
			grid-row: 3;
		}
		.billing__plan {
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		.billing__actions {
			grid-row: 4;
		}
	}
	.billing__title-row:where(.billing__title-row--plain)::before {
		content: none;
	}
	.billing__plan:where(.billing__plan--accent) {
		--so-surface-ink: var(--so-color-inverse);
		--so-surface-ink-text: var(--so-color-on-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-inverse) 88%, var(--so-color-accent));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	:where(.billing__plan--accent) .billing__badge {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(:global(:root:not(.so-js))) .billing__switch,
	:where(:global(:root:not(.so-js))) .billing__top:where(.billing__top--alone) {
		display: none;
	}
	@media print {
		.billing__switch,
		.billing__top:where(.billing__top--alone) {
			display: none;
		}
	}
	.billing:where([hidden]),
	.billing__top:where([hidden]),
	.billing__grid:where([hidden]),
	.billing__plan:where([hidden]),
	.billing__actions:where([hidden]) {
		display: none;
	}
</style>
