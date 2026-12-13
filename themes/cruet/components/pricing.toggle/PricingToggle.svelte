<script>
	/**
	 * Set menus and packages with a switch between two ways of reading the price (per guest, or for a whole party). The
	 * plans are set like Pricing's: columns hung from a masthead rule that share their rows, the recommended one on a paper
	 * panel. The switch is one near-square track of two choices, the one that is on filled in the brand colour.
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices of the period not chosen stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run: without them every price shows with
	 * its own note, and a printed page shows the price chosen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Catering',
		heading = 'Set menus, priced two ways',
		headingLevel = 'h2',
		lead = 'See the price per person or for a table of twenty. If your guest count changes, we can adjust the quote.',
		monthlyLabel = 'Per guest',
		annualLabel = 'For 20 guests',
		switchLabel = 'Show prices',
		initialPrice = 'monthly',
		showBoth = false,
		missingPrice = 'On request',
		plans,
		wideButtons = false,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The stored keys also support sites that use the two prices for time periods.
	let chosen = $state(null);
	const billing = $derived(chosen ?? initialPrice);
	const first = $derived(has(monthlyLabel) ? monthlyLabel : 'Per guest');
	const second = $derived(has(annualLabel) ? annualLabel : 'For 20 guests');

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A visitor sees the plans with a name or a price; the editor keeps every one to fill in. */
	const shown = $derived((Array.isArray(plans) ? plans : []).filter((plan) => so_editing || has(plan?.name) || has(plan?.monthlyPrice) || has(plan?.annualPrice)));
	const offersFirst = $derived(shown.some((plan) => has(plan.monthlyPrice)));
	const offersSecond = $derived(shown.some((plan) => has(plan.annualPrice)));
	const canSwitch = $derived(offersFirst && offersSecond && !showBoth);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With no plan filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if shown.length || so_editing}
<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, `billing--layout-${variant_layout}`, wideButtons && 'billing--wide', so_o?.root, className]}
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
		{#if canSwitch}
			<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Show prices'}>
				<SoLink link={null} appearance="secondary" so_control aria-pressed={billing === 'monthly'}
					onclick={() => (chosen = 'monthly')} class={['billing__option', so_o?.option]}>
					<span data-so-text={so_text?.('monthlyLabel')}>{first}</span>
				</SoLink>
				<SoLink link={null} appearance="secondary" so_control aria-pressed={billing === 'annual'}
					onclick={() => (chosen = 'annual')} class={['billing__option', so_o?.option]}>
					<span data-so-text={so_text?.('annualLabel')}>{second}</span>
				</SoLink>
			</div>
		{/if}
		{#if shown.length}
			<ul class={['billing__plans', `billing__plans--${shown.length}`, so_o?.grid]} role="list">
				{#each plans ?? [] as plan (plan.id)}
					{#if shown.includes(plan)}
						{@const featured = has(plan.badge)}
						<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || so_editing}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
							{#if offersFirst && (has(plan.monthlyPrice) || (has(plan.annualPrice) && has(missingPrice)))}
								<p class={['billing__price-row', canSwitch && billing !== 'monthly' && 'so-choice-off']}>
									{#if has(plan.monthlyPrice)}
										<bdi data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.monthlyPrice}</bdi>
										<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{has(plan.monthlyNote) ? plan.monthlyNote : first}</span>
									{:else}
										<span class="billing__price-note">{first} · {missingPrice}</span>
									{/if}
								</p>
							{/if}
							{#if offersSecond && (has(plan.annualPrice) || (has(plan.monthlyPrice) && has(missingPrice)))}
								<p class={['billing__price-row', 'billing__price-row--second', canSwitch && billing !== 'annual' && 'so-choice-off']}>
									{#if has(plan.annualPrice)}
										<bdi data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.annualPrice}</bdi>
										<span data-so-text={so_text?.('plans.annualNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{has(plan.annualNote) ? plan.annualNote : second}</span>
									{:else}
										<span class="billing__price-note">{second} · {missingPrice}</span>
									{/if}
								</p>
							{/if}
							{#if has(plan.features)}
								<div class={['billing__features', so_o?.features, so_oi?.[plan.id]?.features]}><SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} /></div>
							{/if}
							{#if has(plan.actionLabel)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.billing {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.billing) {
		--billing-rule: color-mix(in srgb, currentColor 38%, transparent);
		--billing-quiet: var(--so-color-muted);
		--billing-label: var(--so-color-brand);
		--billing-mark: var(--so-color-olive, var(--so-color-muted));
		--billing-panel: var(--so-color-surface);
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
		--billing-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--billing-label: var(--so-color-accent);
		--billing-mark: var(--so-color-accent);
		--billing-panel: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing__inner {
		container-type: inline-size;
		min-inline-size: 0;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.billing__intro {
		display: flex;
		flex-direction: column;
		margin-block-end: var(--so-space-2xl);
	}
	.billing__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-label);
	}
	.billing__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.billing__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--billing-quiet);
		text-wrap: balance;
	}

	/* The switch: one near-square track holding two choices; the one that is on is filled in the brand colour. */
	.billing__switch {
		display: inline-flex;
		max-inline-size: 100%;
		flex-wrap: wrap;
		align-items: stretch;
		margin-block-end: var(--so-space-xl);
		padding: var(--so-space-2xs);
		border: 1px solid var(--billing-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--billing-panel);
	}
	:global(:where(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	:where(.billing__switch) :global(.billing__option) {
		flex: 1 1 auto;
		min-inline-size: 0;
		min-block-size: 44px;
		border-radius: var(--so-radius-sm);
	}

	/* The plans: columns that share their rows, so every price and action sits level. */
	.billing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: max(var(--so-space-xl), calc(var(--so-grid-gutter, var(--so-space-lg)) + var(--so-space-md)));
		row-gap: 0;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	/* Leave four packages in pairs until all four fit, and keep a single column easy to read. */
	:where(.billing:not(.billing--layout-rows)) .billing__plans--1 {
		max-inline-size: 38rem;
	}
	:where(.billing__plans) .billing__plan:where(:nth-child(n + 2)) {
		margin-block-start: var(--so-space-xl);
	}
	@container (min-width: 37rem) {
		:where(.billing:not(.billing--layout-rows)) .billing__plans:where(:not(.billing__plans--1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.billing:not(.billing--layout-rows)) .billing__plan:where(:nth-child(2)) {
			margin-block-start: 0;
		}
	}
	@container (min-width: 54rem) {
		:where(.billing--layout-default) .billing__plans:where(.billing__plans--3, .billing__plans--5, .billing__plans--6) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.billing--layout-default .billing__plans:is(.billing__plans--3, .billing__plans--5, .billing__plans--6)) .billing__plan:where(:nth-child(3)) {
			margin-block-start: 0;
		}
	}
	@container (min-width: 72rem) {
		:where(.billing--layout-default) .billing__plans--4 {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.billing--layout-default .billing__plans--4) .billing__plan {
			margin-block-start: 0;
		}
	}
	/* Seven rows: the badge, the name, the description, the price for each way of reading it (only one shows while scripts run), the inclusions and the action. */
	.billing__plan {
		display: grid;
		grid-row: span 7;
		grid-template-rows: subgrid;
		row-gap: 0;
		align-content: start;
		min-inline-size: 0;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-lg) var(--so-space-xl);
		/* The masthead rule: a heavy line over a light one. */
		border-block-start: 2px solid currentColor;
		background: linear-gradient(var(--billing-rule), var(--billing-rule)) 0 3px / 100% 1px no-repeat;
	}
	/* The recommended plan: a paper panel reaching a little into the gutters, so its text keeps the other columns' edges. */
	.billing__plan--featured {
		--inset: min(var(--so-space-md), var(--so-container-gutter));
		margin-inline: calc(-1 * var(--inset));
		padding-inline: var(--inset);
		background-color: var(--billing-panel);
		border-inline: 1px solid var(--billing-rule);
		border-block-end: 1px solid var(--billing-rule);
		border-start-start-radius: var(--so-radius-sm);
		border-start-end-radius: var(--so-radius-sm);
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}

	.billing__badge {
		grid-row: 1;
		max-inline-size: 100%;
		justify-self: start;
		align-self: start;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin: 0 0 var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-label);
	}
	.billing__badge::before {
		content: '';
		flex: none;
		inline-size: var(--so-space-2xs);
		block-size: var(--so-space-2xs);
		background-color: var(--billing-mark);
	}
	.billing__name {
		grid-row: 2;
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.billing__description {
		grid-row: 3;
		margin: var(--so-space-xs) 0 var(--so-space-lg);
		max-inline-size: 26em;
		color: var(--billing-quiet);
	}

	/* The price: the display face, tabular figures, the words around it small. */
	.billing__price-row {
		grid-row: 4 / span 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		align-content: start;
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--billing-rule);
	}
	.billing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.billing__price-note {
		color: var(--billing-quiet);
	}
	.billing__price-row--second {
		grid-row: 5;
	}

	/* What is included: a short ruled list, like the lines of a menu. */
	:where(.billing__plan) .billing__features {
		grid-row: 6;
		align-self: start;
	}
	:where(.billing__plan) .billing__features :global(li) {
		padding-block: var(--so-space-xs);
		border-block-start: 1px dotted var(--billing-rule);
	}
	:where(.billing__plan) .billing__features :global(li::before),
	:where(.billing__plan) .billing__features :global(li::after) {
		translate: 0 var(--so-space-xs);
	}
	:where(.billing__plan) .billing__features > :global(:where(.so-rich > :first-child)) {
		margin-block-start: 0;
	}
	:where(.billing__plan) :global(.billing__action) {
		grid-row: 7;
		justify-self: start;
		align-self: end;
		margin-block-start: var(--so-space-lg);
	}
	:where(.billing--wide) :global(.billing__action) {
		inline-size: 100%;
		justify-self: stretch;
	}
	@container (width < 37rem) {
		:where(.billing__plan) :global(.billing__action) {
			inline-size: 100%;
			justify-self: stretch;
		}
	}

	/* In rows the inclusions sit beside the price, both still under the same rule. */
	@container (min-width: 37rem) {
		:where(.billing--layout-rows) .billing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.billing--layout-rows) .billing__features {
			grid-column: 2;
			grid-row: 1 / 4;
		}
		:where(.billing--layout-rows) :global(.billing__action) {
			grid-column: 2;
			grid-row: 4 / -1;
		}
	}
</style>
