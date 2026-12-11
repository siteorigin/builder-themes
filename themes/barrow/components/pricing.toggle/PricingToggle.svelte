<script>
	/**
	 * Pricing with a billing switch: the Pricing cards, each with a monthly and an annual price, and a segmented control
	 * under the heading that shows one period's prices at a time. The prices not chosen stay in the page; without
	 * scripts every price shows with its own note and the switch is left out, and a printed page shows the period chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans = [],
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
	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const periods = $derived([
		{ id: 'monthly', label: has(monthlyLabel) ? monthlyLabel : 'Monthly' },
		{ id: 'annual', label: has(annualLabel) ? annualLabel : 'Annual' }
	]);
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

<section class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['billing__inner', so_o?.container]}>
		<div class="billing__top">
			{#if hasIntro}
				<div class={['billing__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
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
		</div>
		{#if has(plans)}
			<ul class={['billing__grid', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', 'so-surface', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="billing__plan-head">
							<div class="billing__title-row">
								<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
								{#if featured}<span data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</span>{/if}
							</div>
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
						</div>
						<div class="billing__prices">
							{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price('annual', plan.annualPrice, plan.annualNote)}
						</div>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
						{#if has(plan.actionLabel)}
							<div class="billing__actions">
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
		max-width: 760px;
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) .billing__eyebrow {
		color: var(--so-color-accent);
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
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* One track around both options, its corners the buttons'; the theme's choice group fills the one chosen. */
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		border-radius: var(--so-radius-button);
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	:where(.billing__switch) :global(.billing__option) {
		flex-grow: 1;
	}
	/* Without scripts the switch would do nothing (every price shows, with its own note), and a printed page shows the
	   period chosen, which its note names: either way the switch is left out. */
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__switch {
			display: none;
		}
	}

	.billing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}

	/* A light card on any tone: so-surface gives its buttons the light ground's colours. */
	.billing__plan {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* The recommended plan's mark: a two-pixel brand edge over the card's own, behind its content. Flat, as every
	   surface in Barrow is: a shadow is kept for what floats over the page. */
	.billing__plan:where(.billing__plan--featured)::before {
		content: '';
		position: absolute;
		inset: -1px;
		z-index: -1;
		border: 2px solid var(--so-color-brand);
		border-radius: var(--so-radius-lg);
	}

	/* On a dark section the edge is drawn in the accent, so the recommended plan still stands out from its neighbours. */
	:where(.billing--tone-inverse) .billing__plan:where(.billing__plan--featured)::before {
		border-color: var(--so-color-accent);
	}

	.billing__plan-head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.billing__title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.billing__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.billing__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}

	.billing__prices {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The amount large, what it covers ("per month", "per year, billed once") on its baseline in body text. */
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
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
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
		text-wrap: pretty;
		word-break: auto-phrase;
	}

	:where(.billing__plan) :global(.billing__features) {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* A full-width button on a phone, its own width from tablet. */
	.billing__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		margin-block-start: var(--so-space-xs);
	}
	:where(.billing__actions) :global(.billing__action) {
		width: 100%;
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.billing__plan {
			padding: var(--so-space-xl);
		}
		.billing__actions {
			align-items: start;
		}
		:where(.billing__actions) :global(.billing__action) {
			width: fit-content;
		}
	}

	/* From desktop each card is four rows of the grid (head, prices, features, button), shared across the row. */
	@media (min-width: 1024px) {
		.billing__lead {
			margin-block-start: var(--so-space-md);
		}
		.billing__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		}
		/* A single plan is a card's width at the start edge, not the whole container's. */
		.billing__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 26rem);
		}
		.billing__plan {
			grid-row: span 4;
			grid-template-rows: subgrid;
			padding: var(--so-space-xl);
		}
		.billing__actions {
			grid-row: 4;
		}
	}
</style>
