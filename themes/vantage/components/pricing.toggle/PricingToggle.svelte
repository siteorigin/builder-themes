<script>
	/**
	 * Vantage's plans with a billing switch: the same directory rows as Pricing (each plan's name on a column of mist,
	 * its price in a disc on the column's edge, what it includes and its action after), and above them a plain switch
	 * between two periods. The disc shows the chosen period's price with its billing note under it. The recommended plan
	 * (the one with a badge) takes an action-blue disc, a rule down its column and the primary button.
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices of the period not chosen stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run: without them both prices show in the
	 * disc, one over the other, and a printed page shows the period chosen. A price too long for the disc is set in
	 * figures under the plan's name instead.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Trade accounts',
		heading = 'Print for the studio, billed as you prefer',
		headingLevel = 'h2',
		lead = 'For designers and small publishers who send work every month. Annual billing takes two months off.',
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
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** How a plan's prices fit the disc: by the longer one's length in characters, three sizes, or none (set as text). */
	const fit = (plan) => {
		const prices = [plan.monthlyPrice, plan.annualPrice].filter(has);
		if (!prices.length) return 'none';
		const length = Math.max(...prices.map((price) => Array.from(String(price).trim()).length));
		return length <= 4 ? 'short' : length <= 6 ? 'medium' : length <= 8 ? 'long' : 'text';
	};
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet price(period, amount, note)}
	{#if has(amount) || has(note)}
		<p class={['billing__price-row', billing !== period && 'so-choice-off']}>
			{#if has(amount)}<span class="billing__price"><bdi>{amount}</bdi></span>{/if}
			{#if has(note)}<span class="billing__price-note">{note}</span>{/if}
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
				{#if has(eyebrow) || has(heading)}
					<div class="billing__intro-title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['billing__switch', 'so-choice-group', so_o?.switch]} hidden={!has(plans)} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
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
		{#if has(plans)}
			<ul class={['billing__plans', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					{@const size = fit(plan)}
					<li class={['billing__plan', featured && 'billing__plan--featured', size !== 'text' && size !== 'none' && 'billing__plan--disc', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="billing__name">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__title">{plan.name}</svelte:element>
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
							{#if size !== 'none'}
								<div class={['billing__prices', `billing__prices--${size}`]}>
									{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
									{@render price('annual', plan.annualPrice, plan.annualNote)}
								</div>
							{/if}
						</div>
						{#if has(plan.features) || has(plan.actionLabel)}
							<div class="billing__body">
								{#if has(plan.features)}
									<div class="billing__includes">
										<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />
									</div>
								{/if}
								{#if has(plan.actionLabel)}
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
								{/if}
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
		--billing-ground: var(--so-color-background);
		--billing-column: var(--so-color-surface-alt);
		--billing-disc: calc(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)) * 1.4);
		--billing-ring: var(--so-space-detail-ring, 6px);
		--billing-rule: var(--so-color-border);
		--billing-disc-fill: var(--so-color-disc, var(--so-color-inverse));
		--billing-disc-text: var(--so-color-on-disc, var(--so-color-on-inverse));
		--billing-mark: var(--so-color-brand);
		--billing-mark-text: var(--so-color-on-brand);
		background-color: var(--billing-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.billing:where(.billing--tone-muted) { --billing-ground: var(--so-color-surface-alt); --billing-column: var(--so-color-background); }
	.billing:where(.billing--tone-inverse) {
		--billing-ground: var(--so-color-inverse);
		--billing-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--billing-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		--billing-disc-fill: var(--so-color-on-inverse);
		--billing-disc-text: var(--so-color-inverse);
		--billing-mark: var(--so-color-accent);
		--billing-mark-text: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.billing__inner {
		--billing-split: 4;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.billing__intro { display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-2xl); }
	.billing__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.billing__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.billing__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	@media (min-width: 768px) {
		.billing__intro { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		.billing__intro-title { grid-column: span 7; }
		.billing__lead { grid-column: span 5; }
		:where(.billing__intro) > .billing__lead:where(:only-child) { grid-column: 1 / -1; }
	}

	/* The directory: a row per plan, the name's column of mist, the price disc on its edge, what it includes after. */
	.billing__plans { margin: 0; padding: 0; list-style: none; }
	.billing__plan { position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); min-width: 0; }
	.billing__name {
		position: relative;
		grid-column: 1 / span var(--billing-split);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-2xs);
		min-height: calc(var(--billing-disc) + 2 * var(--so-space-lg));
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		background: var(--billing-column);
	}
	:where(.billing__plan--disc) > .billing__name { padding-inline-end: calc(var(--billing-disc) / 2 + var(--so-space-lg)); }
	:where(.billing__plan--featured) > .billing__name { border-inline-start: 3px solid var(--billing-mark); }
	.billing__title { margin: 0; font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); text-wrap: balance; }
	.billing__badge { order: -1; margin: 0; color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); line-height: var(--so-text-eyebrow-line-height); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.billing__description { margin: var(--so-space-2xs) 0 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); text-wrap: pretty; }
	:where(.billing--tone-inverse) .billing__description { color: color-mix(in srgb, currentColor 78%, transparent); }

	/* The price of the period chosen: in a disc on the column's edge, its billing note small under it. Without scripts
	   both periods show, one over the other. */
	.billing__prices { margin-block-start: var(--so-space-xs); font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums lining-nums; }
	.billing__price-row { margin: 0; }
	.billing__price { font-size: var(--so-text-h3-size); font-weight: var(--so-text-turn-weight, 750); line-height: 1.1; }
	.billing__price-note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.billing__prices--text) .billing__price-note { margin-inline-start: var(--so-space-2xs); color: var(--so-color-muted); }
	:where(.billing--tone-inverse .billing__prices--text) .billing__price-note { color: color-mix(in srgb, currentColor 78%, transparent); }
	.billing__prices:where(:not(.billing__prices--text)) {
		position: absolute;
		z-index: 1;
		inset-block-start: 50%;
		inset-inline-end: calc(var(--billing-disc) / -2);
		translate: 0 -50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-2xs);
		width: var(--billing-disc);
		aspect-ratio: 1;
		margin: 0;
		padding: calc(var(--billing-disc) * 0.1);
		border-radius: 50%;
		background: var(--billing-disc-fill);
		color: var(--billing-disc-text);
		box-shadow: 0 0 0 var(--billing-ring) var(--billing-ground);
		text-align: center;
	}
	.billing__prices:where(.billing__plan--featured *) { --billing-disc-fill: var(--billing-mark); --billing-disc-text: var(--billing-mark-text); }
	:where(.billing__prices:not(.billing__prices--text)) .billing__price-row { display: flex; flex-direction: column; align-items: center; max-width: 100%; }
	:where(.billing__prices:not(.billing__prices--text)) .billing__price { font-size: calc(var(--billing-disc) * 0.26); line-height: 1.05; letter-spacing: 0; }
	:where(.billing__prices--medium) .billing__price { font-size: calc(var(--billing-disc) * 0.21); }
	:where(.billing__prices--long) .billing__price { font-size: calc(var(--billing-disc) * 0.165); }
	:where(.billing__prices:not(.billing__prices--text)) .billing__price-note {
		max-width: 100%;
		font-family: var(--so-font-body);
		font-size: calc(var(--billing-disc) * 0.105);
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	/* The switch: two options in one track, the chosen one filled. */
	.billing__switch { display: inline-flex; gap: var(--so-space-2xs); margin-block-end: var(--so-space-xl); padding: var(--so-space-2xs); border: 1px solid var(--billing-rule); border-radius: var(--so-radius-md); }
	:global(.billing__option) { min-height: 2.75rem; border-radius: var(--so-radius-sm); }
	:where(.billing__intro + .billing__switch) { margin-block-start: calc(var(--so-space-2xl) * -1 + var(--so-space-lg)); }

	/* What the plan includes and its action, on the page's ground. */
	.billing__body {
		grid-column: calc(var(--billing-split) + 1) / -1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
		min-width: 0;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-xl) 0;
		border-block-end: 1px solid var(--billing-rule);
	}
	:where(.billing__plan--disc) > .billing__body { padding-inline-start: calc(var(--billing-disc) / 2 + var(--so-space-xl)); }
	:where(.billing__plan:last-child) > .billing__body { border-block-end-color: transparent; }
	.billing__includes { display: flex; flex-direction: column; gap: var(--so-space-sm); min-width: 0; max-width: 36em; }
	:global(.billing__features) { min-width: 0; }
	:global(.billing__action) { flex: none; }

	@media (min-width: 1024px) {
		/* A long list of inclusions runs in two columns, so the row stays a row. */
		.billing__includes :global(:where(ul:has(> li:nth-child(5)))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-xl); }
		.billing__includes { max-width: none; flex: 1 1 auto; }
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.billing__inner { --billing-split: 5; }
		.billing__body { flex-direction: column; align-items: flex-start; }
	}

	@media (max-width: 767.98px) {
		/* On a phone the name is a band of mist, the disc on its lower edge at the end, what it includes under it. */
		.billing__plan { grid-template-columns: minmax(0, 1fr); }
		:where(.billing__plan) + .billing__plan { margin-block-start: var(--so-space-lg); }
		.billing__name { grid-column: 1; min-height: 0; padding-block: var(--so-space-md); padding-inline: var(--so-space-md); }
		:where(.billing__plan--disc) > .billing__name { min-height: calc(var(--billing-disc) * 0.8); padding-inline-end: calc(var(--billing-disc) + var(--so-space-lg)); }
		:where(.billing__plan--featured) > .billing__name { border-inline-start: 0; border-block-start: 3px solid var(--billing-mark); }
		.billing__prices:where(:not(.billing__prices--text)) { inset-block-start: 100%; inset-inline-end: var(--so-space-md); }
		.billing__body { grid-column: 1; flex-direction: column; align-items: stretch; padding: var(--so-space-lg) var(--so-space-md) var(--so-space-xl); }
		:where(.billing__plan--disc) > .billing__body { padding-block-start: calc(var(--billing-disc) / 2 + var(--so-space-sm)); padding-inline-start: var(--so-space-md); }
		:global(.billing__action) { align-self: flex-start; }
	}
</style>
