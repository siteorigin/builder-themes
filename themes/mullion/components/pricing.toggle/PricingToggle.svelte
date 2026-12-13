<script>
	/**
	 * Prices on the end of each ruled service row. The two periods can be read together or
	 * compared with a switch. Keep both labelled prices available on paper and without scripts.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Retainers for regular work',
		headingLevel = 'h2',
		lead = 'Regular photography for shops, studios and restaurants. Compare the fee for one month with the cost of booking a year in advance.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		note = '',
		so_editing,
		variant_tone = 'default',
		variant_layout = 'switch',
		initialPeriod = 'monthly',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	let selected = $state(null);
	const billing = $derived(selected ?? initialPeriod);
	const monthly = (plan) => has(plan.monthlyPrice) || has(plan.monthlyNote);
	const annual = (plan) => has(plan.annualPrice) || has(plan.annualNote);
	const shown = (plan) => so_editing || has(plan.name) || has(plan.description) || monthly(plan) || annual(plan) || has(plan.features) || (has(plan.actionLabel) && has(plan.actionLink));
	const hasPlans = $derived(plans?.some(shown));
	const canSwitch = $derived(variant_layout === 'switch' && plans?.some(monthly) && plans.some(annual));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
	const periods = $derived([
		{ id: 'monthly', label: has(monthlyLabel) ? monthlyLabel : 'Monthly' },
		{ id: 'annual', label: has(annualLabel) ? annualLabel : 'Annual' }
	]);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['billing', 'so-section', !(so_editing || hasIntro || hasPlans || has(note)) && 'billing--empty', canSwitch && 'billing--switch', `billing--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['billing__inner', so_o?.container]}>
		{#if hasIntro || canSwitch}
			<div class="billing__top">
				{#if hasIntro}
					<div class={['billing__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if canSwitch}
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
								onclick={() => (selected = period.id)}
								aria-pressed={billing === period.id}>{period.label}</SoLink
							>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul role="list" class={['billing__grid', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', !shown(plan) && 'billing__plan--empty', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="billing__plan-head">
							<div class="billing__title-row">
								{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
								{#if featured}<span data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</span>{/if}
							</div>
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>
						{#if monthly(plan) || annual(plan)}
							<div class="billing__prices">
								{#if monthly(plan)}
									<p class={['billing__price-row', canSwitch && billing !== 'monthly' && 'so-state-off']}>
										<span class="billing__period">{periods[0].label}</span>
										{#if has(plan.monthlyPrice)}
											<span data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.monthlyPrice}</span>
										{/if}
										{#if has(plan.monthlyNote)}
											<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.monthlyNote}</span>
										{/if}
									</p>
								{/if}
								{#if annual(plan)}
									<p class={['billing__price-row', canSwitch && billing !== 'annual' && 'so-state-off']}>
										<span class="billing__period">{periods[1].label}</span>
										{#if has(plan.annualPrice)}
											<span data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.annualPrice}</span>
										{/if}
										{#if has(plan.annualNote)}
											<span data-so-text={so_text?.('plans.annualNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.annualNote}</span>
										{/if}
									</p>
								{/if}
							</div>
						{/if}
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class={['billing__features', so_o?.features]} />{/if}
						{#if has(plan.actionLabel)}
							<div class="billing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'text'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}
									>{plan.actionLabel}</SoLink
								>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['billing__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.billing {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--billing-rule: var(--so-color-border);
		--billing-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.billing:where(.billing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.billing:where(.billing--tone-inverse) {
		--billing-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
		container: rates / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The title and the switch, then the rows a space of their own below. */
	.billing__top {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-2xl);
		width: 100%;
	}
	/* A title in the first columns, its description in the later ones, over the rows. */
	.billing__intro {
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--billing-muted);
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
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--billing-muted);
	}

	.billing__switch {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		max-width: 100%;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.billing__switch) :global(.billing__option) {
		min-width: min(6.5rem, 100%);
		max-width: 100%;
		min-height: 44px;
		border-radius: 0;
	}
	/* A missing rate never borrows the amount from the other period. With no alternative
	   in the whole list, omit the switch and show the one available period by name. */
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media not print {
		:where(:global(.so-js) .billing--switch) .billing__period {
			display: none;
		}
		:where(:global(.so-js)) .billing__prices:where(:not(:has(.billing__price-row:not(.so-state-off)))) {
			display: none;
		}
	}
	@media print {
		.billing__switch {
			display: none;
		}
		.billing__plan {
			break-inside: avoid;
		}
	}
	@container rates (width < 17rem) {
		.billing__switch {
			grid-template-columns: minmax(0, 1fr);
			width: 100%;
		}
	}

	.billing__grid {
		border-block-end: 1px solid var(--billing-rule);
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.billing__grid:where(.billing__top + *) {
		margin-block-start: var(--so-space-lg);
	}

	/* One service on one hairline. A phone stacks its parts; tablet puts the price on the end edge. */
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--billing-rule);
	}

	.billing__plan-head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.billing__title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The recommended plan's only mark: a small stone square before its words. */
	.billing__badge {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}
	.billing__badge::before {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		background: var(--so-color-accent);
	}
	.billing__description {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/* The amount in the heading's weight on a shared baseline, the words around it ("From", "per session") small. */
	.billing__prices {
		display: grid;
		row-gap: var(--so-space-md);
		min-width: 0;
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.billing__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
	}
	.billing__period {
		flex-basis: 100%;
	}
	.billing__period,
	.billing__price-note {
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
		text-wrap: pretty;
		word-break: auto-phrase;
	}

	:where(.billing__plan) :global(.billing__features) {
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	.billing__actions {
		display: flex;
		flex-direction: column;
		align-items: start;
	}
	/* The text action is a line of words: padded to a fingertip's height, and optically level with the list's text. */
	:where(.billing__actions) :global(.billing__action) {
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		padding-block: max(0px, (2.75rem - 1lh) / 2);
	}

	@container rates (width >= 40rem) {
		.billing__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.billing__eyebrow,
		.billing__heading {
			grid-column: 1 / 8;
		}
		.billing__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}

		.billing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.billing__plan-head {
			grid-column: 1;
			grid-row: 1;
		}
		.billing__prices {
			grid-column: 2;
			grid-row: 1;
		}
		.billing__price-row {
			justify-content: flex-end;
			text-align: end;
		}
		:where(.billing__plan) :global(.billing__features) {
			grid-column: 1;
			grid-row: 2;
		}
		.billing__actions {
			grid-column: 2;
			grid-row: 2;
			align-items: end;
		}
	}

	/* From desktop the row is the site's twelve columns: what it is, what it includes, then the price and action. */
	@container rates (width >= 56rem) {
		.billing__plan {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.billing__plan-head {
			grid-column: 1 / 6;
			grid-row: 1 / span 2;
		}
		:where(.billing__plan) :global(.billing__features) {
			grid-column: 6 / 10;
			grid-row: 1 / span 2;
		}
		.billing__prices {
			grid-column: 10 / -1;
		}
		.billing__actions {
			grid-column: 10 / -1;
		}
	}

	.billing--empty,
	.billing__plan--empty,
	.billing__grid:where(:not(:has(> .billing__plan:not(.billing__plan--empty)))),
	.billing__actions:where(:not(:has(:global(.billing__action)))),
	.billing__title-row:where(:not(:has(.billing__name, .billing__badge))),
	.billing__plan-head:where(:not(:has(.billing__name, .billing__badge, .billing__description))) {
		display: none;
	}
	.billing__note {
		max-width: 52em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}
	@container rates (width >= 40rem) {
		:where(.billing__intro:not(:has(.billing__heading, .billing__eyebrow))) .billing__lead {
			grid-column: 1 / -1;
		}
	}
</style>
