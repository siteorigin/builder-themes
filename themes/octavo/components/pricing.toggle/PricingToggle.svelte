<script>
	/**
	 * Ruled plans with a billing switch: the plans of Ruled plans, and a Monthly and Annual switch above them.
	 *
	 * The strong move: the switch is one square, hairline-tracked segmented control, and the prices it changes sit in
	 * one row of each plan (the period not chosen is hidden, not moved), so flipping it moves nothing on the page.
	 * Without scripts both prices show with their own notes. Plan columns hang from rules and share rows, as in
	 * Ruled plans; the recommended plan has the heavier rule and its label in words.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Membership',
		heading = 'Pay monthly, or once a year',
		headingLevel = 'h2',
		lead = 'Paying once a year costs two months less. Change how you pay at any time, and the sample prices here are only examples.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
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

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet price(period, amount, note)}
	{#if has(amount) || has(note)}
		<p class={['billing__price-row', billing !== period && 'so-choice-off']}>
			{#if has(amount)}<span class="billing__price">{amount}</span>{/if}
			{#if has(note)}<span class="billing__period">{note}</span>{/if}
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
		{#if has(plans)}
		<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
			<SoLink
				data-so-text={so_text?.('monthlyLabel')}
				link={null}
				appearance="secondary"
				so_control
				aria-pressed={billing === 'monthly'}
				onclick={() => (billing = 'monthly')}
				class={['billing__option', so_o?.option]}>{has(monthlyLabel) ? monthlyLabel : 'Monthly'}</SoLink
			>
			<SoLink
				data-so-text={so_text?.('annualLabel')}
				link={null}
				appearance="secondary"
				so_control
				aria-pressed={billing === 'annual'}
				onclick={() => (billing = 'annual')}
				class={['billing__option', so_o?.option]}>{has(annualLabel) ? annualLabel : 'Annual'}</SoLink
			>
		</div>
		{/if}
		{#if has(plans)}
			<ul class={['billing__plans', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
						{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
						<div class="billing__prices">
							{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price('annual', plan.annualPrice, plan.annualNote)}
						</div>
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
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--billing-rule: var(--so-color-border);
		--billing-muted: var(--so-color-muted);
		--billing-kicker: var(--so-color-brand);
	}
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--billing-rule: var(--so-color-border);
		--billing-muted: var(--so-color-muted);
		--billing-kicker: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--billing-rule: color-mix(in srgb, currentColor 30%, transparent);
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--billing-kicker: var(--so-color-accent);
	}
	.billing {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.billing__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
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
		margin-block-end: var(--so-space-xl);
		border: 1px solid currentColor;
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
	:where(.billing__switch) :global(.billing__option) {
		min-height: 2.75rem;
		padding-inline: var(--so-space-md);
	}
	/* Columns on the site grid's gutter; each plan lays its six rows on the list's rows (subgrid), so names, prices,
	   features and buttons line up across plans whatever each one holds. The list's own row gap is none. */
	.billing__plans {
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
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	/* The recommended plan: its label says so in text, and the whole column is printed on the cover ink. */
	.billing__plan--featured {
		margin-inline: calc(-1 * var(--so-space-xs));
		padding: var(--so-space-md);
		border-block-start-color: transparent;
		background-color: var(--so-color-cover, var(--so-color-brand));
		color: var(--so-color-on-cover, var(--so-color-on-brand));
		--billing-rule: currentColor;
		--billing-muted: currentColor;
		--billing-kicker: currentColor;
		--so-surface-ink: var(--so-color-on-cover, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-cover, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-cover, var(--so-color-on-brand)) 86%, var(--so-color-cover, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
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
		grid-row: 4;
		margin-block-end: var(--so-space-md);
	}
	:where(.billing__price-row) + .billing__price-row {
		margin-block-start: var(--so-space-sm);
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
	.billing__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--billing-muted);
	}
	:where(.billing__plan) :global(.billing__features) {
		grid-row: 5;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.billing__plan) :global(.billing__action) {
		grid-row: 6;
		align-self: end;
		width: 100%;
	}
	@media (min-width: 768px) {
		.billing__plans {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		}
		/* Three plans are always compared side by side, never two and a stray. */
		.billing__plans:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
