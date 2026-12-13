<script>
	/**
	 * Pricing comparison: the strong move is a ruled table hung from one ink rule, with the recommended plan's whole
	 * column set on the dark ground from its name down to its button (white when the section itself is dark). Everything
	 * is flush to the start edge; figures are tabular so prices and notes line up. On a phone the table stacks: each
	 * plan's heading, then each feature with its values labelled by plan.
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen
	 * readers with the Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'Compare engagements',
		headingLevel = 'h2',
		lead = 'Every engagement starts with the same conversation. The fee is agreed in writing before any work begins.',
		planOne = { name: 'Business review', price: '$1,800', period: 'fixed fee', actionLabel: 'Discuss a review', actionLink: { type: 'email', target: 'hello@northline.example' } },
		planTwo = { name: 'Quarterly advisory', price: '$2,400', period: 'per quarter', actionLabel: 'Discuss advisory', actionLink: { type: 'email', target: 'hello@northline.example' } },
		planThree = { name: 'Partner', price: '$4,800', period: 'per quarter', actionLabel: 'Discuss Partner', actionLink: { type: 'email', target: 'hello@northline.example' } },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Fees exclude taxes. Each engagement is confirmed in writing before work begins.',
		variant_tone = 'default',
		variant_highlight = 'two',
		variant_layout = 'default',
		variant_values = 'icons',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const headingId = `${uid}-title`;
	const hasAction = (plan) => has(plan?.actionLabel) && (has(plan?.actionLink) || so_editing);
	const hasPlan = (plan) => has(plan?.name) || has(plan?.price) || has(plan?.period) || hasAction(plan);
	const label = (plan) => [plan.name, plan.price, plan.period, plan.actionLabel].find(has);
	const yes = $derived(has(includedLabel) ? includedLabel : 'Included');
	const no = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
	const rows = $derived(Array.isArray(features) ? features.filter((row) => has(row.feature) || has(row.detail)) : []);

	/** The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). */
	const plans = $derived(
		[
			hasPlan(planOne) && { ...planOne, key: 'one' },
			hasPlan(planTwo) && { ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const actions = $derived(plans.some(hasAction));
	// Use the same scale across the row, including when one amount has another group of digits.
	const measure = (price) => String(price ?? '').split(/[ \n]+/).reduce((n, word) => Math.max(n, Array.from(word).length), 1);
	const priceMeasure = $derived(Math.max(1, ...plans.map(plan => measure(plan.price))));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The recommended plan's column, set on the dark ground (white on a dark section, through so-surface). */
	const flat = (plan) => plan.key === variant_highlight;
	const lift = (plan) => (flat(plan) ? ['compare__lift', variant_tone === 'inverse' && 'so-surface'] : []);
</script>

{#if hasIntro || has(plans) || has(note) || so_editing}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, (plans.length > 3 || variant_layout === 'wide') && 'compare--wide', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', !hasIntro && 'compare__inner--bare', so_o?.container]}>
		<div class={['compare__split', so_o?.split]}>
			{#if hasIntro}
				<div class={['compare__rail', so_o?.rail]}>
					<div class={['compare__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} id={headingId} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if has(plans) || has(note)}
				<div class={['compare__body', so_o?.body]}>
					{#if has(plans)}
						<table class="compare__table" style:--compare-amount={priceMeasure} aria-labelledby={has(heading) ? headingId : undefined}>
							<thead>
								<tr class={['compare__plans', so_o?.plans]}>
									<td class="compare__corner"></td>
									{#each plans as plan (plan.key)}
										<th scope="col" class={['compare__plan', ...lift(plan), so_o?.plan]}>
											<div class="compare__summary">
												{#if flat(plan) && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
												{#if has(plan.name)}<p class={['compare__plan-name', so_o?.planName]}>{plan.name}</p>{/if}
												{#if has(plan.price)}<p class={['compare__price', so_o?.price]}><bdi>{plan.price}</bdi></p>{/if}
												{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
											</div>
										</th>
									{/each}
								</tr>
							</thead>
							{#if has(rows)}
								<tbody>
									{#each features as row (row.id)}
										{#if rows.includes(row)}
											<tr class="compare__row">
												<th scope="row" class="compare__feature">
													{#if has(row.feature)}<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>{/if}
													{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
												</th>
												{#each plans as plan (plan.key)}
													{@const value = row[plan.key]}
													{@const valueNote = row[`${plan.key}Note`]}
													<td class={['compare__cell', ...lift(plan), flat(plan) && !actions && row === rows.at(-1) && 'compare__cell--last', so_o?.cell]}>
														<!-- On a phone the table stacks, and each value is labelled with its plan's name. -->
														<span class="compare__cell-plan" aria-hidden="true">{label(plan)}</span>
														<span class={['compare__value', variant_values === 'words' && 'compare__value--words']}>
															{#if value === 'included' || value === 'excluded'}
																{@const included = value === 'included'}
																{#if variant_values === 'words'}
																	<span>{included ? yes : no}</span>
																{:else if included}
																	<SoIcon name="check" label={yes} class="compare__yes" />
																{:else}
																	<SoIcon name="minus" label={no} class="compare__no" />
																{/if}
															{/if}
															{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
														</span>
													</td>
												{/each}
											</tr>
										{/if}
									{/each}
								</tbody>
							{/if}
							{#if actions}
								<tfoot>
									<tr class="compare__actions">
										<td class="compare__corner"></td>
										{#each plans as plan (plan.key)}
											<td class={['compare__action-cell', ...lift(plan), flat(plan) && 'compare__cell--last']}>
												{#if hasAction(plan)}
													<span class="compare__cell-plan" aria-hidden="true">{label(plan)}</span>
													<SoLink link={plan.actionLink} appearance={flat(plan) ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
												{/if}
											</td>
										{/each}
									</tr>
								</tfoot>
							{/if}
						</table>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.compare__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading and the comparison: how many of twelve columns the heading takes, from desktop up. The space between them
	   is the container's. */
	.compare__split {
		--compare-heading-share: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	/* The rail. */
	.compare__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
	}
	.compare__eyebrow {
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
	:where(.compare--tone-inverse) .compare__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.compare__lead {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.compare__body {
		min-width: 0;
	}
	@media (min-width: 768px) {
		.compare__body {
			container: comparison / inline-size;
		}
	}

	/* On a phone the table is laid out as blocks: each plan's heading, then each feature with its values. */
	.compare__table {
		display: block;
		width: 100%;
		font-variant-numeric: tabular-nums;
		text-align: start;
	}
	.compare__table :where(thead, tbody, tfoot, tr) {
		display: block;
	}
	.compare__corner {
		display: none;
		padding: 0;
	}

	/* Each plan's heading: the flag (the recommended plan's only), name, price and period. */
	.compare__plans {
		border-block-start: 1px solid currentColor;
	}
	.compare__plan {
		display: block;
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-weight: inherit;
		text-align: start;
	}
	.compare__summary {
		container: plan / inline-size;
	}
	.compare__flag {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__flag {
		color: var(--so-color-accent);
	}
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		font-size: clamp(var(--so-text-body-size), 160cqi / var(--compare-amount), var(--so-text-h2-size));
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
	}
	.compare__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__period {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* A feature, then each plan's value under it, labelled with the plan's name. */
	.compare__row {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.compare__feature {
		display: block;
		margin-block-end: var(--so-space-xs);
		padding: 0;
		font-weight: inherit;
		text-align: start;
	}
	.compare__feature-name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.compare__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__detail {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.compare__cell,
	.compare__action-cell {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		column-gap: var(--so-space-sm);
		padding-block: 2px;
		padding-inline: 0;
	}
	.compare__cell-plan {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__cell-plan {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.compare__value {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* A check in the brand colour, a dash in the muted one, each a line of text tall. */
	:where(.compare__value) :global(.compare__yes) {
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse .compare__value) :global(.compare__yes) {
		color: var(--so-color-accent);
	}
	:where(.compare__value) :global(.compare__no) {
		height: 1lh;
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse .compare__value) :global(.compare__no) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.compare__value:where(.compare__value--words) {
		flex-direction: column;
	}
	.compare__value-note {
		min-width: 0;
	}

	.compare__actions {
		padding-block-start: var(--so-space-sm);
	}
	:where(.compare__action-cell) :global(.compare__action) {
		grid-column: 2;
		justify-self: start;
		margin-block: var(--so-space-xs);
	}
	/* Without a plan's name beside it, a button takes the whole row. */
	:where(.compare__action-cell:not(:has(.compare__cell-plan))) :global(.compare__action) {
		grid-column: 1 / -1;
	}

	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The recommended plan's heading on a phone: the dark ground (white on a dark section), set a step out. */
	.compare__plan:where(.compare__lift) {
		margin-inline: calc(var(--so-space-md) * -1);
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.compare__plan:where(.compare__lift.so-surface) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.compare__lift) .compare__period {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.compare__lift.so-surface) .compare__period {
		color: var(--so-color-muted);
	}
	:where(.compare__lift) .compare__flag {
		color: var(--so-color-accent);
	}
	:where(.compare__lift.so-surface) .compare__flag {
		color: var(--so-color-brand);
	}

	/* Only spread the columns across the page once the table itself has room for them. */
	@container comparison (min-width: 36rem) {
		.compare__table {
			display: table;
			table-layout: fixed;
			border-collapse: separate;
			border-spacing: 0;
		}
		.compare__table :where(thead) {
			display: table-header-group;
		}
		.compare__table :where(tbody) {
			display: table-row-group;
		}
		.compare__table :where(tfoot) {
			display: table-footer-group;
		}
		.compare__table :where(tr) {
			display: table-row;
		}
		.compare__corner {
			display: table-cell;
			width: 30%;
		}
		.compare__plans {
			border-block-start: 0;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell,
		.compare__feature {
			display: table-cell;
			vertical-align: top;
		}
		.compare__plan {
			/* Keep the figures level when the recommendation adds an extra line above one of them. */
			vertical-align: bottom;
			padding-block: var(--so-space-lg) var(--so-space-md);
			padding-inline: var(--so-space-md);
			border-block-start: 1px solid currentColor;
		}
		.compare__corner,
		.compare__feature {
			padding-inline: 0 var(--so-space-md);
		}
		.compare__row {
			padding-block: 0;
			border-block-end: 0;
		}
		.compare__feature,
		.compare__cell {
			padding-block: var(--so-space-md);
			border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
		.compare__feature {
			margin-block-end: 0;
		}
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-md);
		}
		.compare__action-cell {
			padding-block: var(--so-space-md);
		}
		.compare__cell-plan {
			display: none;
		}
		:where(.compare__action-cell) :global(.compare__action) {
			margin-block: 0;
		}

		/* The recommended plan's column, from its heading to its button, in one ground. */
		.compare__plan:where(.compare__lift) {
			margin-inline: 0;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
			border-block-start-color: transparent;
		}
		.compare__cell:where(.compare__lift),
		.compare__action-cell:where(.compare__lift) {
			background: var(--so-color-inverse);
			color: var(--so-color-on-inverse);
		}
		.compare__cell:where(.compare__lift.so-surface),
		.compare__action-cell:where(.compare__lift.so-surface) {
			background: var(--so-color-surface);
			color: var(--so-color-text);
		}
		.compare__cell:where(.compare__cell--last),
		.compare__action-cell:where(.compare__cell--last) {
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
			border-block-end-color: transparent;
		}
		.compare__action-cell:where(.compare__lift) {
			border-block-end: 0;
		}
		.compare__cell:where(.compare__lift:not(.so-surface)),
		.compare__action-cell:where(.compare__lift:not(.so-surface)) {
			--so-surface-ink: var(--so-color-on-inverse);
			--so-surface-ink-text: var(--so-color-inverse);
			--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		}
		:where(.compare__lift) :global(.compare__yes) {
			color: var(--so-color-accent);
		}
		:where(.compare__lift.so-surface) :global(.compare__yes) {
			color: var(--so-color-brand);
		}
		:where(.compare__lift) :global(.compare__no) {
			color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		}
		:where(.compare__lift.so-surface) :global(.compare__no) {
			color: var(--so-color-muted);
		}
	}

	/* From desktop, up to three plans sit in the wide column beside the heading rail. Four plans, or no heading, take the
	   whole width. */
	@media (min-width: 1024px) {
		.compare__split:where(:not(.compare--wide .compare__split, .compare__inner--bare .compare__split)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(:not(.compare--wide) > .compare__inner:not(.compare__inner--bare)) .compare__rail {
			flex: var(--compare-heading-share) 1 0;
			min-width: 0;
		}
		:where(:not(.compare--wide) > .compare__inner:not(.compare__inner--bare)) .compare__body {
			flex: calc(12 - var(--compare-heading-share)) 1 0;
		}
	}

	/* A heading rail, a narrow container or four plans can all leave a narrow measure. Keep the
	   amounts on their own line, with the row labels a little closer to the column edges. */
	@container comparison (min-width: 36rem) and (max-width: 59.99rem) {
		.compare__corner {
			width: 24%;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-sm);
		}
		:where(.compare__action-cell) :global(.compare__action) {
			padding-inline: var(--so-space-sm);
		}
	}
	@container plan (max-width: 13rem) {
		.compare__plan-name {
			font-size: var(--so-text-lead-size);
		}
	}
	@container plan (max-width: 7rem) {
		.compare__plan-name {
			font-size: var(--so-text-body-size);
		}
	}
</style>
