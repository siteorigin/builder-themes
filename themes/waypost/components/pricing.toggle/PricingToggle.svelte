<script>
	/**
	 * A rate sheet with a switch between two ways of pricing the same plans (by the night or by the week, low or high
	 * season): a ruled list where each plan is one row, with its name and description at the start, what it includes in
	 * the middle, and its price for the period chosen and its action at the end. A plan with a badge is the recommended
	 * one: its rule is marked with a short heavier bar and its action is the primary button.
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
		heading = 'Rates by the night or the week',
		headingLevel = 'h2',
		lead = 'Illustrative rates for Alder House. Choose how you want to see them.',
		monthlyLabel = 'By the night',
		annualLabel = 'By the week',
		switchLabel = 'Show rates',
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

	/** The pricing whose rates show: 'monthly' (the first option) or 'annual' (the second). */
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
			<div class="billing__intro-cell">
				<div class={['billing__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="billing__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		<div class={['billing__switch', 'so-choice-group', so_o?.switch]} hidden={!has(plans)} role="group" aria-label={has(switchLabel) ? switchLabel : 'Show rates'}>
			<SoLink
				data-so-text={so_text?.('monthlyLabel')}
				link={null}
				appearance="secondary"
				so_control
				aria-pressed={billing === 'monthly'}
				onclick={() => (billing = 'monthly')}
				class={['billing__option', so_o?.option]}>{has(monthlyLabel) ? monthlyLabel : 'By the night'}</SoLink
			>
			<SoLink
				data-so-text={so_text?.('annualLabel')}
				link={null}
				appearance="secondary"
				so_control
				aria-pressed={billing === 'annual'}
				onclick={() => (billing = 'annual')}
				class={['billing__option', so_o?.option]}>{has(annualLabel) ? annualLabel : 'By the week'}</SoLink
			>
		</div>
		{#if has(plans)}
			<div class="billing__plans-cell">
				<ul class={['billing__plans', so_o?.grid]}>
					{#each plans as plan (plan.id)}
						{@const featured = has(plan.badge)}
						<li class={['billing__plan', featured && 'billing__plan--featured', !has(plan.features) && 'billing__plan--bare', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							<div class={['billing__head', so_o?.planHeader, so_oi?.[plan.id]?.planHeader]}>
								<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
								{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
							</div>
							<div class={['billing__buy', so_o?.purchaseStack, so_oi?.[plan.id]?.purchaseStack]}>
								{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
								{@render price('annual', plan.annualPrice, plan.annualNote)}
								{#if has(plan.actionLabel)}
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</div>
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>

<style>
	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--billing-rule: var(--so-color-border);
		--billing-strong: var(--so-color-text);
		--billing-muted: var(--so-color-muted);
		--billing-accent: var(--so-color-brand);
	}
	.billing:where(.billing--tone-muted) {
		background: var(--so-color-surface-alt);
		--billing-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.billing:where(.billing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--billing-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--billing-strong: var(--so-color-on-inverse);
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--billing-accent: var(--so-color-accent);
	}

	.billing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.billing__intro-cell,
	.billing__plans-cell {
		min-inline-size: 0;
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--billing-accent);
	}
	.billing__heading {
		max-width: 24ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.billing__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--billing-muted);
	}

	/*
	 * The switch: one square track holding both options, the theme's choice group filling the one chosen. Without
	 * scripts it would do nothing (every price shows with its own note), and a printed page shows the one chosen: either
	 * way it is left out.
	 */
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		inline-size: fit-content;
		max-inline-size: 100%;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		border: 1px solid var(--billing-rule);
		border-radius: var(--so-radius-button);
	}
	.billing__switch:where([hidden]) {
		display: none;
	}
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	@media print {
		.billing__switch {
			display: none;
		}
	}

	/* The rate sheet: a strong rule over the list, a hairline under every row. */
	.billing__plans {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--billing-strong);
	}
	.billing__plan {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--billing-rule);
	}
	/* The recommended plan: a short, heavier bar over the start of its rule. */
	.billing__plan:where(.billing__plan--featured)::before {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-2xs) / -2);
		inset-inline-start: 0;
		inline-size: var(--so-space-3xl);
		block-size: var(--so-space-2xs);
		background: var(--billing-accent);
	}

	.billing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--billing-accent);
	}
	/* A small square mark and a text label: the recommendation never rests on colour alone. */
	.billing__badge::before {
		content: '';
		display: inline-block;
		inline-size: 0.6em;
		block-size: 0.6em;
		margin-inline-end: 0.6em;
		background: currentColor;
	}
	.billing__description {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--billing-muted);
	}

	.billing__buy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-2xs);
		margin: 0;
	}
	.billing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.billing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--billing-muted);
	}

	:where(.billing__plan) :global(.billing__features) {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	@media (min-width: 768px) {
		.billing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.billing__plan) :global(.billing__features) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.billing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr);
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-2xl);
		}
		.billing__plan:where(.billing__plan--bare) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
		.billing__inner {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		.billing__intro-cell {
			grid-column: 1;
		}
		.billing__switch {
			grid-column: 2;
		}
		.billing__plans-cell {
			grid-column: 1 / -1;
		}
		.billing__head {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.billing__plan) :global(.billing__features) {
			grid-column: 2;
			grid-row: 1;
		}
		.billing__buy {
			grid-column: 3;
			grid-row: 1;
		}
		:where(.billing__plan--bare) .billing__buy {
			grid-column: 2;
		}
	}
</style>
