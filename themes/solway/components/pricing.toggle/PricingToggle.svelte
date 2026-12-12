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
		lead = 'Pay monthly, or once a year. Either way you can come as often as the plan allows.',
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
		<div class={['billing__period', billing !== period && 'so-choice-off']}>
			{#if has(amount)}<p class="billing__price-row"><bdi class="billing__price">{amount}</bdi></p>{/if}
			{#if has(note)}<p class="billing__price-note">{note}</p>{/if}
		</div>
	{/if}
{/snippet}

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
			<ul class={['billing__plans', so_o?.grid]} style:--billing-count={Math.min(plans.length, 4)}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['billing__plan', variant_tone !== 'inverse' && 'so-surface', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="billing__top">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="billing__name">{plan.name}</svelte:element>
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="billing__badge">{plan.badge}</p>{/if}
						</div>
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="billing__description">{@render prose(plan.description)}</p>{/if}
						<div class="billing__cost">
							{@render price('monthly', plan.monthlyPrice, plan.monthlyNote)}
							{@render price('annual', plan.annualPrice, plan.annualNote)}
						</div>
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
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The switch: one segmented control, the period chosen filled in the ground's brand colour. */
	.billing__switch {
		display: inline-flex;
		gap: var(--so-space-xs);
		padding: var(--so-space-xs);
		margin-block-end: var(--so-space-xl);
		border: 1px solid var(--sx-rule);
		border-radius: calc(var(--so-radius-button) + var(--so-space-xs));
		background-color: var(--sx-panel);
	}
	.billing__switch:where([hidden]) {
		display: none;
	}
	:global(.billing__option) {
		min-height: 2.75rem;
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
		grid-template-rows: subgrid;
		grid-row: span 5;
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
		grid-row: 1;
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
		grid-row: 2;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.billing__cost {
		grid-row: 3;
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
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.billing__features) {
		grid-row: 4;
		align-self: start;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.billing__action) {
		grid-row: 5;
		align-self: end;
		width: 100%;
	}

	@media (min-width: 768px) {
		.billing__plans {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* An odd one out runs the full width rather than leaving a hole. */
		.billing__plan:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.billing__plans {
			grid-template-columns: repeat(var(--billing-count, 3), minmax(0, 1fr));
		}
		.billing__plan:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
	}
	/* A phone: the panels stack, and each keeps its own natural rows. */
	@media (max-width: 767.98px) {
		.billing__plans {
			grid-auto-rows: auto;
		}
		.billing__plan {
			grid-template-rows: none;
			grid-row: auto;
		}
		.billing__top,
		.billing__description,
		.billing__cost,
		:global(.billing__features),
		:global(.billing__action) {
			grid-row: auto;
		}
	}
</style>
