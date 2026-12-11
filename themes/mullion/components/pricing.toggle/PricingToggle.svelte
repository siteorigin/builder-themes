<script>
	/**
	 * Pricing with a billing switch, as service rows: the same hairline rows as Pricing, each with a monthly and an annual
	 * price on its end edge, and a square-cornered segmented switch above them that shows one period's prices at a time.
	 * The prices not chosen stay in the page; without scripts every price shows with its own note and the switch is left
	 * out, and a printed page shows the period chosen. The recommended plan carries a small square mark, not a lift.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Retainers for regular work',
		headingLevel = 'h2',
		lead = 'For shops, studios and restaurants that need new pictures through the year. Pay monthly, or once for the year and save a tenth.',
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
	// An item's heading sits a level under the section's; with no section heading shown, it takes the section's own
	// level, so a page title followed straight by these items keeps an unbroken outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
					<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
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
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'text'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}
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
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--billing-rule: var(--so-color-border);
		--billing-muted: var(--so-color-muted);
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
		--billing-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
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

	/* One track around both options, square-cornered; the theme's choice group fills the one chosen. */
	.billing__switch {
		display: flex;
		border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.billing__switch) :global(.billing__option) {
		min-width: 6.5rem;
		border-radius: 0;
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
	.billing__plan:where(:last-child) {
		border-block-end: 1px solid var(--billing-rule);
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
	.billing__prefix,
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
		padding-block: calc((2.75rem - 1lh) / 2);
	}

	@media (min-width: 768px) {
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
	@media (min-width: 1024px) {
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
</style>
