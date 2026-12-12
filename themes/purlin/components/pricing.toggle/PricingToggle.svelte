<script>
	/**
	 * Pricing with billing switch: an eyebrow, a heading and supporting copy, a Monthly and Annual switch, then a
	 * list of plans, each with its name, a badge, a description, a monthly and an annual price with their billing notes,
	 * what it includes and an action. The plan with a badge is the recommended one: it takes a modifier class, and the
	 * first such plan the primary button (one per section).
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
	/** Every package with a badge is marked, but only the first of them takes the filled action: one primary per section. */
	const leadPlan = $derived((plans ?? []).find((plan) => has(plan.badge))?.id);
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
					{@const lead = plan.id === leadPlan}
					<li class={['billing__plan', 'so-surface', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
						{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
						<div class="billing__prices">
							{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price('annual', plan.annualPrice, plan.annualNote)}
						</div>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
						{#if has(plan.actionLabel)}
							<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={lead ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's packages with a billing switch: the same squared, hairline-ruled columns as the plans section, and above
	 * them a squared segmented switch (Monthly | Annual) whose chosen side is filled in the ground's brand colour. Only the
	 * period chosen shows its price; without scripts every price shows with its own note. No figure here is a claim.
	 */
	:where(.billing--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.billing--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.billing--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.billing { padding-block: var(--so-space-section); align-content: center; }
	.billing__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.billing__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 40rem; min-width: 0; }
	.billing__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.billing__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.billing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.billing__lead { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.billing--tone-inverse) .billing__lead { color: color-mix(in srgb, currentColor 84%, transparent); }

	/* One squared, hairlined track around both options; the base stylesheet fills the chosen one. */
	.billing__switch {
		display: flex;
		width: fit-content;
		max-width: 100%;
		padding: var(--so-space-2xs);
		border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	.billing__switch:where([hidden]) { display: none; }
	:where(.billing__switch) :global(.billing__option) { flex: 1 1 auto; min-width: 7rem; border-radius: var(--so-radius-sm); }
	/* Without scripts the switch would do nothing (every price shows with its own note), and a printed page shows the
	   period chosen, which its note names: either way the switch is left out. */
	:where(:global(:root:not(.so-js))) .billing__switch { display: none; }
	@media print { .billing__switch { display: none; } }

	.billing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Its own light ground on any tone (so-surface gives the buttons inside the light ground's colours). */
	.billing__plan {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.billing__plan--featured { border-color: var(--so-color-brand); }
	.billing__plan--featured::before {
		content: '';
		position: absolute;
		inset-block-start: -1px;
		inset-inline: -1px;
		height: 4px;
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
		background: var(--so-color-brand);
	}
	/* The recommended package's flag: a squared brand tab on its top edge, so every package's text starts at the same line. */
	.billing__badge {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: var(--so-space-lg);
		translate: 0 -50%;
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-on-brand);
	}
	.billing__badge::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-color-accent); }
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.billing__description { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	.billing__price-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--so-space-2xs) var(--so-space-xs); margin-block-start: var(--so-space-xs); }
	.billing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.billing__price-note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	
	:where(.billing__plan) :global(.billing__features) {
		margin-block: var(--so-space-xs) var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.billing__plan) :global(.billing__action) { margin-block-start: auto; width: 100%; }

	@media (max-width: 599.98px) {
		.billing__switch { width: 100%; }
		:where(.billing__switch) :global(.billing__option) { min-width: 0; }
	}
	.billing__prices { display: grid; }
	@media (min-width: 768px) {
		.billing__plans { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
		/* One package is a card of its own width, not a band across the container. */
		.billing__plans:where(:has(> .billing__plan:only-child)) { grid-template-columns: minmax(0, 32rem); }
		/* As in the plans section, packages side by side share their rows, so names, prices, inclusions and actions line
		   up across a row however long one package's description runs. */
		@supports (grid-template-rows: subgrid) {
			.billing__plan { display: grid; grid-row: span 5; grid-template-rows: subgrid; row-gap: var(--so-space-sm); align-content: start; }
			.billing__name { grid-row: 1; align-self: start; }
			.billing__description { grid-row: 2; }
			.billing__prices { grid-row: 3; align-self: start; }
			:where(.billing__plan) :global(.billing__features) { grid-row: 4; align-self: start; }
			:where(.billing__plan) :global(.billing__action) { grid-row: 5; align-self: end; }
		}
	}
	@media (min-width: 1024px) {
		.billing__plans { column-gap: var(--so-grid-gutter); }
		/* Five or six packages go three to a row (3 + 2, 3 + 3), never four narrow ones over a short second row. */
		.billing__plans:where(:has(> .billing__plan:nth-child(5)):not(:has(> .billing__plan:nth-child(7)))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (forced-colors: active) {
		.billing__eyebrow::before, .billing__badge::before { background: Highlight; }
		.billing__plan--featured::before { background: CanvasText; }
	}
</style>
