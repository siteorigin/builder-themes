<script>
	/**
	 * Memberships with a billing switch, as plain, softly framed panels: a switch between two ways of paying (monthly
	 * and annual by default), then each plan with its name, description, the price for the period chosen with its note
	 * beside it (how it is billed, how to cancel), what it includes and an action. The plan with a badge is the one the
	 * owner marked as most chosen: it takes a brand edge and the primary button; nothing is marked unless they do.
	 *
	 * The switch is a pair of toggle buttons (aria-pressed) in a named group. The prices of the period not chosen stay
	 * in the page with `so-choice-off`, which the theme hides while scripts run: without them every price shows with
	 * its own note, and a printed page shows the period chosen.
	 */

	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Memberships',
		headingLevel = 'h2',
		lead = 'Choose when to pay. You can compare the monthly and annual prices for each membership.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans,
		variant_tone = 'default',
		variant_layout = 'auto',
		variant_period = 'monthly',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Keep single-period offers visible when their neighbours switch.
	const monthly = (plan) => has(plan?.monthlyPrice) || has(plan?.monthlyNote);
	const annual = (plan) => has(plan?.annualPrice) || has(plan?.annualNote);
	const both = (plan) => monthly(plan) && annual(plan);
	const usable = (plan) =>
		has(plan?.name) || has(plan?.description) || monthly(plan) || annual(plan) || has(plan?.features) ||
		(has(plan?.actionLabel) && has(plan?.actionLink));
	const shown = $derived((Array.isArray(plans) ? plans : []).filter((plan) => so_editing || usable(plan)));
	const choose = $derived(variant_period !== 'both' && shown.some(both));
	const uid = $props.id();
	let picked = $state(null);
	const billing = $derived(picked ?? variant_period);
	const month = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const year = $derived(has(annualLabel) ? annualLabel : 'Annual');
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const stack = $derived(variant_layout === 'stack' || shown.length === 1);
	const columns = $derived(variant_layout === 'pairs' ? 2 : shown.length === 4 ? 4 : Math.min(shown.length, 3));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet price(plan, period, amount, note)}
	{#if has(amount) || has(note)}
		{@const switches = choose && both(plan)}
		<div class={['billing__period', switches && billing !== period && 'so-choice-off']}>
			<span class={['billing__label', switches && 'billing__label--switch']}>{period === 'monthly' ? month : year}</span>
			{#if has(amount)}<p class="billing__price-row"><bdi class={['billing__price', String(amount).length > 6 && 'billing__price--long', so_o?.price]}>{amount}</bdi></p>{/if}
			{#if has(note)}<p class={['billing__price-note', so_o?.note]}>{note}</p>{/if}
		</div>
	{/if}
{/snippet}

{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['billing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if choose}
			<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
				<SoLink
					data-so-text={so_text?.('monthlyLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-controls={uid}
					aria-pressed={billing === 'monthly'}
					onclick={() => (picked = 'monthly')}
					class={['billing__option', so_o?.option]}>{month}</SoLink
				>
				<SoLink
					data-so-text={so_text?.('annualLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-controls={uid}
					aria-pressed={billing === 'annual'}
					onclick={() => (picked = 'annual')}
					class={['billing__option', so_o?.option]}>{year}</SoLink
				>
			</div>
		{/if}
		{#if shown.length}
			<ul id={uid} class={['billing__plans', stack ? 'billing__plans--stack' : 'billing__plans--rows', so_o?.grid]} style:--billing-count={columns}>
				{#each plans ?? [] as plan (plan.id)}
					{#if shown.includes(plan)}
						{@const featured = has(plan.badge)}
						<li class={['billing__plan', variant_tone !== 'inverse' && 'so-surface', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || featured}
								<div class="billing__top">
									{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
									{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
								</div>
							{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
							{#if monthly(plan) || annual(plan)}
								<div class="billing__cost">
									{@render price(plan, 'monthly', plan.monthlyPrice, plan.monthlyNote)}
									{@render price(plan, 'annual', plan.annualPrice, plan.annualNote)}
								</div>
							{/if}
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
							{#if has(plan.actionLabel) && has(plan.actionLink)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink}
									aria-label={has(plan.name) && !plan.actionLabel.includes(plan.name) ? [plan.actionLabel, plan.name].join(' · ') : undefined}
									appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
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
	:where(.billing) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.billing {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.billing__inner {
		container: billing / inline-size;
	}
	.billing__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.billing__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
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
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The switch: one segmented control, the period chosen filled in the ground's brand colour. */
	.billing__switch {
		display: inline-grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		max-width: 100%;
		gap: var(--so-space-xs);
		padding: var(--so-space-xs);
		margin-block-end: var(--so-space-lg);
		border: 1px solid var(--sx-rule);
		border-radius: calc(var(--so-radius-button) + var(--so-space-xs));
		background-color: var(--sx-panel);
	}
	.billing__label {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	.billing__label--switch {
		display: none;
	}
	@media (scripting: none), print {
		.billing__switch {
			display: none;
		}
		.billing__label--switch {
			display: block;
		}
	}
	:global(.billing__option) {
		min-height: 2.75rem;
		width: 100%;
		min-width: 0;
		border-radius: var(--so-radius-button);
	}

	/* The panels: softly framed, flat, one to four across; each spans five shared rows so its parts sit level. */
	.billing__plans {
		display: grid;
		gap: var(--so-space-lg);
		align-items: stretch;
	}
	.billing__plan {
		display: grid;
		row-gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border: 1px solid var(--sx-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--sx-panel);
		color: inherit;
	}
	.billing__plan--featured {
		border-color: var(--so-surface-ink, var(--so-color-brand));
		box-shadow: inset 0 0 0 1px var(--so-surface-ink, var(--so-color-brand));
	}
	.billing__top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	/* Said in words, not colour alone: the owner's own label for the plan they mark. */
	.billing__badge {
		padding: 2px var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 14%, transparent);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.billing__description {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.billing__cost {
		container-type: inline-size;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--sx-rule);
		font-variant-numeric: tabular-nums;
	}
	.billing__period {
		display: grid;
		gap: var(--so-space-xs);
	}
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__price-note {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.billing__features) {
		align-self: start;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.billing__action) {
		align-self: end;
		width: 100%;
	}

	.billing__plans:where(.billing__plans--stack) {
		max-width: 36rem;
	}
	/* Across a row align the prices and actions. A stacked plan follows its own content. */
	@container billing (min-width: 40rem) {
		:where(.billing__plans--rows) .billing__plan {
			grid-template-rows: subgrid;
			grid-row: span 5;
		}
		:where(.billing__plans--rows) .billing__top {
			grid-row: 1;
		}
		:where(.billing__plans--rows) .billing__description {
			grid-row: 2;
		}
		:where(.billing__plans--rows) .billing__cost {
			grid-row: 3;
		}
		:where(.billing__plans--rows) :global(.billing__features) {
			grid-row: 4;
		}
		:where(.billing__plans--rows) :global(.billing__action) {
			grid-row: 5;
		}
		.billing__plans:where(.billing__plans--rows) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.billing__plan:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container billing (min-width: 56rem) {
		.billing__plans:where(.billing__plans--rows) {
			grid-template-columns: repeat(var(--billing-count, 3), minmax(0, 1fr));
		}
		.billing__plan:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
	}

	/* A narrow plan leaves less room for prices with a prefix, a separator or cents. */
	@container (max-width: 16rem) {
		.billing__price {
			font-size: var(--so-text-h2-size);
		}
		.billing__price:where(.billing__price--long) {
			font-size: var(--so-text-h3-size);
		}
	}
</style>
