<script>
	/**
	 * A ruled fee schedule with a switch between two ways of paying (monthly or yearly by default): under an ink rule,
	 * each fee a row with its serif name, a line on what it is for, its price for the period chosen in tabular figures,
	 * what it includes and an action, a hairline between rows. The switch is one small segmented control above the
	 * schedule, the period chosen filled. The plan with a badge is the recommended one: its badge stands over its name,
	 * its fee takes the link colour and its action is the primary button. Never plan cards.
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices of the period not chosen stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run: without them every price shows with
	 * its own note, and a printed page shows the period chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'Ongoing advice, paid the way that suits you',
		headingLevel = 'h2',
		lead = 'Pay monthly or once a year; the service is the same. Either can be stopped with a month’s notice.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Yearly',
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
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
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
					<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="billing__service">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>
						<div class="billing__cost">
							{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price('annual', plan.annualPrice, plan.annualNote)}
						</div>
						{#if has(plan.features) || has(plan.actionLabel)}
							<div class={['billing__detail', so_o?.detail]}>
								{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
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
	:where(.billing) {
		--billing-rule: var(--so-color-border);
		--billing-edge: var(--so-color-text);
		--billing-mark: var(--so-color-brand);
		--billing-quiet: var(--so-color-muted);
		--billing-ink: var(--so-color-text);
		--billing-line: color-mix(in srgb, currentColor 40%, transparent);
	}
	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		--billing-rule: color-mix(in srgb, currentColor 22%, transparent);
		--billing-edge: currentColor;
		--billing-mark: var(--so-color-accent);
		--billing-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--billing-ink: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.billing__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--billing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.billing__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.billing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The schedule: an ink rule above, a hairline between fees. */
	.billing__plans {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--billing-edge);
	}
	.billing__plan {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
		align-items: start;
		padding-block: var(--so-space-xl);
	}
	:where(.billing__plan + *).billing__plan {
		border-block-start: 1px solid var(--billing-rule);
	}

	.billing__service {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The recommended fee's badge: a small mark in the link colour, standing over the name. */
	.billing__badge {
		order: -1;
		margin-block-end: var(--so-space-xs);
		color: var(--billing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.billing__description {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		color: var(--billing-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* The fee: tabular figures, the words around it small and quiet. */
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		align-content: flex-start;
		gap: 0 var(--so-space-xs);
		color: var(--billing-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.billing__price {
		color: var(--billing-ink);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.billing__plan--featured) .billing__price {
		color: var(--billing-mark);
	}
	.billing__cost {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}

	/* The switch: one quiet track, the period chosen filled. */
	.billing__switch {
		display: inline-flex;
		align-self: flex-start;
		border: 1px solid var(--billing-line);
		border-radius: var(--so-radius-sm);
	}
	.billing__switch:where([hidden]) {
		display: none;
	}
	:where(.billing__switch) :global(.billing__option) {
		min-height: 2.75rem;
		border-radius: calc(var(--so-radius-sm) - 1px);
	}

	.billing__detail {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.billing__detail) :global(.billing__features) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* Phones: the primary action spans the row. */
	@media (max-width: 767.98px) {
		:where(.billing__detail) :global(.billing__action) {
			align-self: stretch;
			width: 100%;
		}
	}

	/* Tablet up: the service and its fee side by side, what it includes under them. */
	@media (min-width: 768px) {
		.billing__plan {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		.billing__detail {
			grid-column: 1 / -1;
		}
	}

	/* Desktop: the row reads across, the service, the fee, then what it includes and the action. */
	@media (min-width: 1024px) {
		.billing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 3fr) minmax(0, 4fr);
		}
		.billing__detail {
			grid-column: auto;
		}
	}
</style>
