<script>
	/**
	 * Pricing plans: the strong move is ruled plan rows hung from one ink rule beside the heading rail, each row a name,
	 * description and price in a start column and its inclusions and action in the next, with the one recommended plan
	 * lifted onto the dark ground (onto white when the section itself is dark). No cards, no resting shadow.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'Fixed fees, agreed before work begins',
		headingLevel = 'h2',
		lead = 'We agree the fee in writing. If the work changes, you decide whether to go ahead at the new price.',
		plans,
		variant_tone = 'default',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	const hasSummary = (plan) => has(plan.name) || has(plan.description) || has(plan.badge) || has(plan.price) || has(plan.priceNote);
	const hasAction = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const shown = $derived(Array.isArray(plans) ? plans.filter((plan) => hasSummary(plan) || has(plan.features) || hasAction(plan)) : []);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || has(shown) || so_editing}
<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', !hasIntro && 'pricing__inner--bare', so_o?.container]}>
		<div class={['pricing__split', so_o?.split]}>
			{#if hasIntro}
				<div class={['pricing__rail', so_o?.rail]}>
					<div class={['pricing__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if has(shown)}
				<ul role="list" class={['pricing__plans', so_o?.grid]}>
					{#each plans as plan (plan.id)}
						{#if shown.includes(plan)}
							{@const featured = has(plan.badge)}
							<li class={['pricing__plan', featured && 'pricing__plan--featured', featured && variant_tone === 'inverse' && 'so-surface', so_o?.plan, so_oi?.[plan.id]?.plan]}>
								{#if hasSummary(plan)}
									<div class="pricing__summary">
										{#if has(plan.name)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
										{/if}
										{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
										{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
										{#if has(plan.price) || has(plan.priceNote)}
											<p class="pricing__price-row">
												{#if has(plan.price) && has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
												{#if has(plan.price)}<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.price}</bdi></span>{/if}
												{#if has(plan.price) && has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
												{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
											</p>
										{/if}
									</div>
								{/if}
								{#if has(plan.features) || hasAction(plan)}
									<div class="pricing__detail">
										{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
										{#if hasAction(plan)}
											<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.pricing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading and the plans: how many of twelve columns the heading takes, from desktop up. The space between them
	   is the container's. */
	.pricing__split {
		--pricing-heading-share: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	/* The rail. */
	.pricing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
	}
	.pricing__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.pricing--tone-inverse) .pricing__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.pricing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.pricing__lead {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The plans hang from one ink rule; each row is ruled below with a hairline. The list is the container its rows lay
	   themselves out against, so a row is two columns wherever the column has room, not only at a wide screen. */
	.pricing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	.pricing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	@container (min-width: 34rem) {
		.pricing__plan:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
	}

	/* The recommended plan: the dark ground, set a step out so its text keeps the rows' edge. On a dark section it is
	   white instead, and its buttons take the white ground's colours through so-surface. */
	.pricing__plan:where(.pricing__plan--featured:not(.so-surface)) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	.pricing__plan:where(.pricing__plan--featured) {
		margin-inline: calc(var(--so-space-md) * -1);
		padding-inline: var(--so-space-md);
		border-block-end-color: transparent;
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pricing__plan:where(.pricing__plan--featured.so-surface) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	@media (min-width: 1024px) {
		.pricing__plan:where(.pricing__plan--featured) {
			margin-inline: calc(var(--so-space-lg) * -1);
			padding-inline: var(--so-space-lg);
		}
	}

	.pricing__summary {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The badge reads above the name, as a small label: gold on the dark ground, the brand colour on the light ones. */
	.pricing__badge {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-accent);
	}
	:where(.pricing__plan--featured.so-surface) .pricing__badge {
		color: var(--so-color-brand);
	}
	.pricing__description {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.pricing__plan--featured) .pricing__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.pricing__plan--featured.so-surface) .pricing__description {
		color: var(--so-color-muted);
	}

	/* The price: a display figure in tabular numerals, its words around it small. */
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	.pricing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.pricing__prefix,
	.pricing__period,
	.pricing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) :is(.pricing__prefix, .pricing__period, .pricing__price-note),
	:where(.pricing__plan--featured) :is(.pricing__prefix, .pricing__period, .pricing__price-note) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.pricing__plan--featured.so-surface) :is(.pricing__prefix, .pricing__period, .pricing__price-note) {
		color: var(--so-color-muted);
	}

	.pricing__detail {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.pricing__detail) :global(.pricing__features) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* From desktop the heading takes its share of twelve columns (four by default) and the rest stands beside it; with no
	   heading it keeps to the container. */
	@media (min-width: 1024px) {
		.pricing__split:where(:has(> .pricing__rail + *)) {
			flex-direction: row;
			align-items: flex-start;
		}
		.pricing__rail:where(:not(:only-child)) {
			flex: var(--pricing-heading-share) 1 0;
			min-width: 0;
		}
		:where(.pricing__rail) + .pricing__plans {
			flex: calc(12 - var(--pricing-heading-share)) 1 0;
			min-width: 0;
		}
	}
</style>
