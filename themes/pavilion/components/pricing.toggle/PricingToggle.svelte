<script>
	/**
	 * The switch compares like with like. A plan sold for one period keeps that price and its
	 * label throughout. Both rates show without scripts, or when the owner requests both.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Workshop membership',
		headingLevel = 'h2',
		lead = 'Choose how often to pay for workshop access. Ask the team for the current membership rates.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		variant_tone = 'default',
		variant_layout = 'columns',
		variant_emphasis = 'brand',
		initialPeriod = 'monthly',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * Each plan's name sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const offer = (plan) => has(plan.name) || has(plan.description) || has(plan.badge) || has(plan.features)
		|| (has(plan.actionLabel) && has(plan.actionLink)) || has(plan.monthlyPrice) || has(plan.annualPrice);
	const offers = $derived(plans?.filter(offer) ?? []);
	const columns = $derived(variant_layout === 'rows' ? 'rows'
		: offers.length === 1 ? 'single' : offers.length === 2 || offers.length === 4 ? 'pairs' : 'threes');
	const featuredId = $derived(offers.find((plan) => has(plan.badge))?.id);
	const shown = $derived(hasIntro || offers.length > 0 || !!so_editing);

	let chosen = $state(null);
	const billing = $derived(chosen ?? initialPeriod);
	const month = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const year = $derived(has(annualLabel) ? annualLabel : 'Annual');
	const hasBoth = (plan) => has(plan.monthlyPrice) && has(plan.annualPrice);
	const switchable = $derived(variant_layout !== 'both' && month.trim() !== year.trim() && offers.some(hasBoth));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]}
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
			<div class={['billing__switch', 'so-surface', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
				<SoLink
					data-so-text={so_text?.('monthlyLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'monthly'}
					onclick={() => (chosen = 'monthly')}
					class={['billing__option', so_o?.option]}>{month}</SoLink
				>
				<SoLink
					data-so-text={so_text?.('annualLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'annual'}
					onclick={() => (chosen = 'annual')}
					class={['billing__option', so_o?.option]}>{year}</SoLink
				>
			</div>
			<p class="so-visually-hidden" role="status">{#if chosen}{billing === 'monthly' ? month : year}{/if}</p>
		{/if}
		{#if offers.length}
			<ul class={['billing__plans', `billing__plans--${columns}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if offer(plan)}
						{@const featured = plan.id === featuredId && has(plan.badge)}
						{@const brand = featured && variant_emphasis === 'brand'}
						<li class={['billing__plan', 'so-surface', brand && 'billing__plan--tone-brand', featured && variant_emphasis === 'tint' && 'billing__plan--tint', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || has(plan.badge) || has(plan.description)}
								<div class="billing__head">
									{#if has(plan.name)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.planName, so_oi?.[plan.id]?.planName]}>{plan.name}</svelte:element>
									{/if}
									{#if has(plan.badge)}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
									{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								</div>
							{/if}
							{#if has(plan.monthlyPrice) || has(plan.annualPrice)}
								<div class="billing__prices">
									{#if has(plan.monthlyPrice)}
										<p class={['billing__price-row', switchable && hasBoth(plan) && billing === 'annual' && 'so-choice-off']}>
											<span class="billing__period">{month}</span>
											<bdi data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.monthlyPrice}</bdi>
											{#if has(plan.monthlyNote)}<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class="billing__price-note">{plan.monthlyNote}</span>{/if}
										</p>
									{/if}
									{#if has(plan.annualPrice)}
										<p class={['billing__price-row', switchable && hasBoth(plan) && billing === 'monthly' && 'so-choice-off']}>
											<span class="billing__period">{year}</span>
											<bdi data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.annualPrice}</bdi>
											{#if has(plan.annualNote)}<span data-so-text={so_text?.('plans.annualNote', plan.id)} class="billing__price-note">{plan.annualNote}</span>{/if}
										</p>
									{/if}
								</div>
							{/if}
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
							{#if has(plan.actionLabel) && has(plan.actionLink)}
								<SoLink
									data-so-text={so_text?.('plans.actionLabel', plan.id)}
									link={plan.actionLink}
									appearance={brand ? 'light' : featured && variant_emphasis === 'tint' ? 'primary' : 'secondary'}
									class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink
								>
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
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
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	/* The eyebrow close over the heading, the lead a step further, as the theme's other section intros. */
	.billing__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	/*
	 * The plans are one ruled panel: a white surface on one hairline, divided by hairlines. Plans stack as rows on a
	 * phone and sit in columns from tablet (pairs) or desktop (threes). Each rule below draws a plan's own start and
	 * top edge where it has a neighbour before it.
	 */
	.billing__plans {
		display: grid;
		container-type: inline-size;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* One plan keeps a short measure. */
	.billing__plans:where(.billing__plans--single) {
		max-width: min(100%, 27rem);
	}
	.billing__plan {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: clamp(var(--so-space-md), 3cqi, var(--so-space-xl));
		break-inside: avoid;
	}
	.billing__plan:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.billing__plan:where(.billing__plan--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.billing__plan:where(.billing__plan--tint) {
		background: var(--so-color-surface-alt);
	}
	@container (min-width: 40rem) {
		:where(.billing__plans--pairs) .billing__plan {
			grid-column: span 6;
		}
		:where(.billing__plans--pairs) .billing__plan:where(:nth-child(even)) {
			border-inline-start: var(--so-border-default);
		}
		:where(.billing__plans--pairs) .billing__plan:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
	}
	/*
	 * Threes: each plan four of twelve tracks, so a last row that does not fill the panel shares it equally. Two left
	 * over take half each; one left over turns the last four plans into two pairs (seven as three, two and two), so no
	 * plan is stretched across the panel alone. The second of each such pair draws the line before it; the first
	 * of the last pair, which starts its row, does not.
	 */
	@container (min-width: 55rem) {
		:where(.billing__plans--threes) .billing__plan {
			grid-column: span 4;
		}
		:where(.billing__plans--threes) .billing__plan:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
		:where(.billing__plans--threes) .billing__plan:where(:nth-child(3n + 2), :nth-child(3n + 3), :last-child:nth-child(3n + 4)) {
			border-inline-start: var(--so-border-default);
		}
		:where(.billing__plans--threes) .billing__plan:where(:nth-child(3n + 3):nth-last-child(2)) {
			border-inline-start: 0;
		}
		:where(.billing__plans--threes) .billing__plan:where(:nth-child(-n + 3)) {
			border-block-start: 0;
		}
	}
	.billing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* A label in the highlight also distinguishes the offer without its background. */
	.billing__badge {
		align-self: start;
		max-width: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.billing__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.billing__prices {
		display: grid;
		gap: var(--so-space-lg);
		align-content: start;
	}
	.billing__period {
		flex-basis: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		align-content: start;
		gap: var(--so-space-2xs) var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__period,
	.billing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.billing__price-note {
		flex-basis: 100%;
	}
	:where(.billing__plan--tone-brand) :is(.billing__description, .billing__period, .billing__price-note) {
		color: var(--so-color-on-brand);
	}
	/* What the plan includes keeps the theme's check list, set a step smaller than the body. */
	:where(.billing__plan) :global(.billing__features) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The action rests at the foot of its plan, so plans of different lengths keep their actions level across a row. */
	:where(.billing__plan) :global(.billing__action) {
		margin-block-start: auto;
	}

	/* Share the four tracks only where there are columns. Empty tracks take no space. */
	@supports (grid-template-rows: subgrid) {
		@container (min-width: 40rem) {
			:where(.billing__plans--pairs) .billing__plan {
				display: grid;
				grid-template-rows: subgrid;
				grid-row: span 4;
				row-gap: 0;
			}
		}
		@container (min-width: 55rem) {
			:where(.billing__plans--threes) .billing__plan {
				display: grid;
				grid-template-rows: subgrid;
				grid-row: span 4;
				row-gap: 0;
			}
		}
		:where(.billing__plans--pairs, .billing__plans--threes) .billing__head {
			grid-row: 1;
		}
		:where(.billing__plans--pairs, .billing__plans--threes) .billing__prices {
			grid-row: 2;
		}
		:where(.billing__plans--pairs, .billing__plans--threes) :global(.billing__features) {
			grid-row: 3;
		}
		:where(.billing__plans--pairs, .billing__plans--threes) :global(.billing__action) {
			grid-row: 4;
			justify-self: start;
		}
		@container (min-width: 40rem) {
			:where(.billing__plans--pairs) .billing__plan > :global(:where(:not(:first-child))) {
				margin-block-start: var(--so-space-lg);
			}
		}
		@container (min-width: 55rem) {
			:where(.billing__plans--threes) .billing__plan > :global(:where(:not(:first-child))) {
				margin-block-start: var(--so-space-lg);
			}
		}
	}

	/* Across the board, give the name, fee and inclusions their own columns. The action
	   follows the copy in the first column and remains last in reading order. */
	@container (min-width: 49rem) {
		:where(.billing__plans--rows) .billing__plan {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			align-items: start;
		}
		:where(.billing__plans--rows) .billing__prices {
			grid-area: 1 / 2 / 3;
		}
		:where(.billing__plans--rows) :global(.billing__features) {
			grid-area: 1 / 3 / 3;
		}
		:where(.billing__plans--rows) :global(.billing__action) {
			grid-column: 1;
			justify-self: start;
		}
	}

	/* The switch: a tinted track the two periods sit in, the chosen one marked by the pressed state. Without
	   scripts it would do nothing (every price shows, with its own note), and a printed page shows the period chosen,
	   which its note names: either way it is left out. */
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		width: fit-content;
		max-width: 100%;
		padding: var(--so-space-2xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.billing__switch) :global(.billing__option) {
		flex-grow: 1;
	}
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__switch {
			display: none;
		}
	}
</style>
