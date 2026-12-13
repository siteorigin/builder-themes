<script>
	/**
	 * Ruled plans: membership plans as hairline columns, the recommended one marked in words and by a field of cover ink.
	 *
	 * The strong move: no cards and no shadows. Each plan is a column hung from a rule (the recommended plan set on a
	 * field of ink, with its label above the name), with the same six rows in every column on the grid's own
	 * rows (a subgrid), so names, prices, features and buttons line up. Prices are tabular figures in the statistic style;
	 * buttons are the theme's square ones, the recommended plan's the primary.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Membership',
		heading = 'Support the magazine',
		headingLevel = 'h2',
		lead = 'Membership pays for reporting, printing and postage. These sample plans show what each reader receives.',
		plans,
		actionStyle = 'auto',
		variant_layout = 'columns',
		variant_ink = 'first',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const listed = $derived(Array.isArray(plans) ? plans.filter((plan) => has(plan.name)) : []);
	const long = (price) => String(price).trim().length > 7;
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || listed.length || so_editing}
	<section
		class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, `pricing--ink-${variant_ink}`, listed.length === 1 && 'pricing--single', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['pricing__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['pricing__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['pricing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if listed.length}
				<ul role="list" class={['pricing__plans', so_o?.grid]}>
					{#each plans as plan (plan.id)}
						{#if has(plan.name)}
							{@const featured = has(plan.badge)}
							{@const appearance = actionStyle === 'auto' ? (featured ? 'primary' : 'secondary') : actionStyle}
							<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
								<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
								{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								{#if has(plan.price)}
									<p class="pricing__price-row">
										{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class={['pricing__prefix', so_o?.prefix, so_oi?.[plan.id]?.prefix]}>{plan.pricePrefix}</span>{/if}
										<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', long(plan.price) && 'pricing__price--long', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
										{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class={['pricing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.period}</span>{/if}
										{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span>{/if}
									</p>
								{/if}
								{#if has(plan.features)}
									<div class={['pricing__benefits', so_o?.features, so_oi?.[plan.id]?.features]}>
										<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />
									</div>
								{/if}
								{#if linked(plan)}
									<div class="pricing__actions">
										<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} {appearance}
											class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--pricing-muted: var(--so-color-muted);
		--pricing-kicker: var(--so-color-brand);
	}
	:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--pricing-muted: var(--so-color-muted);
		--pricing-kicker: var(--so-color-brand);
	}
	:where(.pricing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pricing-muted: var(--so-color-on-inverse);
		--pricing-kicker: var(--so-color-on-inverse);
	}

	.pricing {
		container-type: inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.pricing__inner {
		display: grid;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.pricing__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-kicker);
	}
	.pricing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.pricing__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/* Columns on the site grid's gutter; each plan lays its six rows on the list's rows (subgrid), so names, prices,
	   features and buttons line up across plans whatever each one holds. The list's own row gap is none. */
	.pricing__plans {
		--pricing-scale: 100;
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		margin-block-end: calc(-1 * var(--so-space-xl));
	}
	.pricing__plan {
		display: grid;
		grid-row: span 6;
		grid-template-rows: subgrid;
		align-content: start;
		min-width: 0;
		margin-block-end: var(--so-space-xl);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	/* The recommended plan: its label says so in text, and the whole column is printed on the cover ink. */
	:where(.pricing--ink-first) {
		--pricing-field: var(--so-color-cover, var(--so-color-brand));
		--pricing-ink: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	:where(.pricing--ink-second) {
		--pricing-field: var(--so-color-cover-2, var(--so-color-inverse));
		--pricing-ink: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	:where(.pricing--ink-third) {
		--pricing-field: var(--so-color-cover-3, var(--so-color-accent));
		--pricing-ink: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	:where(.pricing--ink-rule) .pricing__plan--featured {
		border-block-start: var(--so-border-masthead, 4px solid currentColor);
		border-block-start-color: currentColor;
	}
	:where(.pricing--ink-first, .pricing--ink-second, .pricing--ink-third) .pricing__plan--featured {
		padding-inline: var(--so-space-md);
		border-block-start-color: transparent;
		background-color: var(--pricing-field);
		color: var(--pricing-ink);
		--pricing-muted: currentColor;
		--pricing-kicker: currentColor;
		--so-surface-ink: var(--pricing-ink);
		--so-surface-ink-text: var(--pricing-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--pricing-ink) 88%, var(--pricing-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.pricing__badge {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-kicker);
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		grid-row: 2;
		margin-block-end: var(--so-space-xs);
		text-transform: var(--so-text-h3-transform);
	}
	.pricing__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		grid-row: 3;
		max-width: 28em;
		margin-block-end: var(--so-space-md);
		color: var(--pricing-muted);
	}

	.pricing__price-row {
		grid-row: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-md);
	}
	.pricing__price {
		font-family: var(--so-text-stat-family);
		font-size: calc(var(--so-text-stat-size) * var(--pricing-scale) / 100);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.pricing__prefix, .pricing__period, .pricing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pricing-muted);
	}
	.pricing__price-note {
		flex-basis: 100%;
	}
	:where(.pricing__plan) .pricing__benefits {
		grid-row: 5;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* One to six levels. Four compare in pairs before all four can sit together.
	   A row is the same six fields set across the page, with room for the benefits. */
	@container (min-width: 40rem) {
		:where(.pricing--layout-columns) .pricing__plans {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 46rem) {
		:where(.pricing--layout-columns) .pricing__plans:where(:has(> :nth-child(3):last-child, > :nth-child(6))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.pricing--layout-columns) .pricing__plans:where(:has(> :nth-child(5):last-child)) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.pricing--layout-columns .pricing__plans:has(> :nth-child(5):last-child)) .pricing__plan {
			grid-column: span 2;
		}
		:where(.pricing--layout-columns .pricing__plans:has(> :nth-child(5):last-child)) .pricing__plan:where(:nth-last-child(-n + 2)) {
			grid-column: span 3;
		}
	}
	@container (min-width: 68rem) {
		:where(.pricing--layout-columns) .pricing__plans:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.pricing__plans:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	.pricing__actions {
		display: grid;
		grid-row: 6;
		align-self: end;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	.pricing__price:where(.pricing__price--long) {
		font-size: calc(var(--so-text-h2-size) * var(--pricing-scale) / 100);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container (min-width: 58rem) {
		:where(.pricing--layout-rows, .pricing--single) .pricing__plan {
			grid-row: auto;
			padding-inline: var(--so-space-md);
			grid-template-rows: auto auto 1fr;
			grid-template-columns: minmax(0, 3fr) minmax(0, 3fr) minmax(0, 4fr) minmax(0, 2fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.pricing--layout-rows, .pricing--single) .pricing__name,
		:where(.pricing--layout-rows, .pricing--single) .pricing__badge,
		:where(.pricing--layout-rows, .pricing--single) .pricing__description {
			grid-column: 1;
		}
		:where(.pricing--layout-rows, .pricing--single) .pricing__price-row {
			grid-row: 1 / -1;
			grid-column: 2;
			margin: 0;
		}
		:where(.pricing--layout-rows, .pricing--single) .pricing__benefits {
			grid-row: 1 / -1;
			grid-column: 3;
			margin: 0;
		}
		:where(.pricing--layout-rows, .pricing--single) .pricing__actions {
			grid-row: 1 / -1;
			grid-column: 4;
			align-self: start;
		}
	}
	:where(.pricing__plan) :global(.pricing__action) {
		inline-size: 100%;
		max-inline-size: 100%;
		white-space: normal;
		text-wrap: balance;
	}
</style>
