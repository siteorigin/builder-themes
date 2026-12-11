<script>
	/**
	 * Pricing with a billing switch. The plans are the same joined panel of columns on shared rows as Pricing; the
	 * switch is one segmented control at the end of the intro, and it really swaps every plan's amount and its note,
	 * so the interval is always written beside the price. The prices of the period not chosen stay in the page with
	 * `so-choice-off`, which the theme hides while scripts run: without them every price shows with its own note, the
	 * switch is left out, and a printed page shows the period chosen.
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
		<p class={['billing__price-row', `billing__price-row--${period}`, billing !== period && 'so-choice-off']}>
			{#if has(amount)}<span class={['billing__price', !/\p{N}/u.test(amount) && 'billing__price--word']}>{amount}</span>{/if}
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
			<ul class={['billing__plans', `billing__plans--count-${Math.min(plans.length, 6)}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
						{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
						{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
						{@render price('annual', plan.annualPrice, plan.annualNote)}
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
	/* design-lint-allow-component spacing-budget: the switch track's 4px inset is the control's own, beside the layout's five steps */
	/* The tone sets the ground and the colours the rest reads: muted text, the panel's ground, its hairlines. */
	:where(.billing--tone-default) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: color-mix(in srgb, var(--so-color-surface-alt) 62%, var(--so-color-background));
		--billing-line: var(--so-color-border);
		--billing-lift: var(--so-color-surface);
		--billing-label: var(--so-color-brand);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: color-mix(in srgb, var(--so-color-background) 70%, var(--so-color-surface-alt));
		--billing-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--billing-lift: var(--so-color-surface);
		--billing-label: var(--so-color-brand);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--billing-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--billing-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--billing-lift: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--billing-label: var(--so-color-accent);
		--billing-track: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro, with the switch at its end edge on a wide screen, on the baseline of the lead's last line. */
	.billing__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-lg);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-muted);
	}
	.billing__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.billing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--billing-muted);
	}

	/*
	 * The billing switch: one segmented control. The theme fills the option that is on; here the track is drawn, and
	 * the options are smaller and squarer than a page button, nested inside it.
	 */
	.billing__switch {
		--so-radius-button: var(--so-radius-sm);
		--so-text-button-size: var(--so-text-small-size);
		display: flex;
		width: fit-content;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		margin-block-end: var(--so-space-lg);
		/* The track is the control's one outline, so it takes a control's edge (3:1 on every ground), not a hairline. */
		border: 1px solid var(--so-color-button-secondary-edge, color-mix(in srgb, currentColor 52%, transparent));
		border-radius: var(--so-radius-md);
		background: var(--billing-track);
	}
	.billing__switch:where([hidden]) { display: none; }
	:where(.billing__switch) :global(.billing__option) {
		min-height: 2.75rem;
		padding-inline: var(--so-space-md);
	}
	/* Without scripts the buttons do nothing and every price shows; nor does a printed page need the switch. */
	:where(:root:not(.so-js)) .billing__switch { display: none; }
	@media print { .billing__switch { display: none; } }

	/* The panel: the same joined columns on shared rows as Pricing, with a row for each billing period's price. */
	.billing__plans {
		--billing-cols: 1;
		display: grid;
		grid-template-columns: repeat(var(--billing-cols), minmax(0, 1fr));
		border: 1px solid var(--billing-line);
		border-radius: var(--so-radius-lg);
		background: var(--billing-panel);
	}
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		padding: var(--so-space-xl) var(--so-space-lg);
		border-block-start: 1px solid var(--billing-line);
	}
	.billing__plan:where(:first-child) { border-block-start: 0; }

	.billing__badge {
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-label);
	}
	.billing__name {
		grid-row: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.billing__description {
		grid-row: 3;
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/* The price: large and tabular, its interval and billing note beside it, never apart. */
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-lg);
		font-variant-numeric: tabular-nums;
	}
	.billing__price-row--monthly { grid-row: 4; }
	.billing__price-row--annual { grid-row: 5; }
	/* Both prices showing (no scripts): the second sits close under the first, not a section away. */
	:where(:root:not(.so-js)) .billing__price-row--annual { margin-block-start: var(--so-space-xs); }
	.billing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__price--word {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.billing__price-note {
		flex-basis: 100%;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--billing-muted);
	}

	:where(.billing__plan) :global(.billing__features) {
		grid-row: 6;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.billing__plan) :global(.billing__action) {
		grid-row: 7;
		align-self: end;
		justify-self: stretch;
		width: auto;
		margin-block-start: var(--so-space-xl);
	}

	/* The recommended plan: the surface colour and the one elevation. */
	.billing__plan--featured {
		position: relative;
		z-index: 1;
		border-block-start-color: transparent;
		border-radius: var(--so-radius-lg);
		background: var(--billing-lift);
		box-shadow: var(--so-shadow-md);
	}
	:where(.billing--tone-inverse) .billing__plan--featured { box-shadow: inset 0 0 0 1px var(--billing-line); }

	/* Tablet: a plan is a row of the panel, its copy at the start and what it includes at the end. */
	@media (min-width: 768px) {
		.billing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-xl);
			align-items: start;
		}
		.billing__badge, .billing__name, .billing__description, .billing__price-row { grid-column: 1; }
		:where(.billing__plan) :global(.billing__features) { grid-column: 2; grid-row: 1 / span 6; margin-block-start: 0; align-self: start; }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 6; align-self: start; justify-self: start; margin-block-start: var(--so-space-lg); }
	}

	/* Desktop: columns on shared rows, and the switch rides at the end edge of the intro. */
	@media (min-width: 1024px) {
		.billing__inner { grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--so-space-lg); }
		.billing__intro { grid-column: 1; grid-row: 1; margin-block-end: var(--so-space-2xl); }
		.billing__switch { grid-column: 2; grid-row: 1; align-self: end; margin-block-end: var(--so-space-2xl); }
		.billing__plans { grid-column: 1 / -1; grid-row: 2; }
		.billing__plans { --billing-cols: 3; }
		.billing__plans:where(.billing__plans--count-1) { --billing-cols: 1; }
		.billing__plans:where(.billing__plans--count-2) { --billing-cols: 2; }
		.billing__plans:where(.billing__plans--count-4) { --billing-cols: 4; }
		.billing__plans:where(.billing__plans--count-5) { --billing-cols: 5; }
		.billing__plan {
			grid-row: span 7;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			column-gap: 0;
			padding: var(--so-space-xl) var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--billing-line);
		}
		.billing__plan:where(:not(.billing__plans--count-6) > :first-child, .billing__plans--count-6 > :nth-child(3n + 1)) { border-inline-start: 0; }
		.billing__plan:where(.billing__plans--count-6 > :nth-child(n + 4)) { border-block-start: 1px solid var(--billing-line); }
		:where(.billing__plan) :global(.billing__features) { grid-column: 1; grid-row: 6; margin-block-start: var(--so-space-lg); }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 7; align-self: end; justify-self: stretch; margin-block-start: var(--so-space-xl); }
	}
</style>
