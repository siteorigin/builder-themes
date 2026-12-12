<script>
	/**
	 * Pricing comparison: an eyebrow, a heading and supporting copy, then a table with a column for each plan
	 * (its name, price and period, the recommended plan's label above them) and a row for each feature, each cell a
	 * check, a dash or a short note, the plans' actions under them and a note after the table. Its options set the tone and
	 * which plan is recommended (its column is lifted).
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen readers with the
	 * Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence on what every plan has in common.',
		planOne = { name: 'Plan one', price: '$20', period: 'per month', actionLabel: '', actionLink: null },
		planTwo = { name: 'Plan two', price: '$40', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Plan three', price: 'Custom', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'A short note on what the prices leave out.',
		variant_tone = 'default',
		variant_highlight = 'two',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). */
	const plans = $derived(
		[
			{ ...planOne, key: 'one' },
			{ ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const actions = $derived(plans.some((plan) => has(plan.actionLabel)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<table class="compare__table">
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td class="compare__corner"></td>
					{#each plans as plan (plan.key)}
						<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--highlight', so_o?.plan]}>
							{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
							{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
							{#if has(plan.price)}<p class={['compare__price', so_o?.price]}>{plan.price}</p>{/if}
							{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			{#if has(features)}
				<tbody>
					{#each features as row (row.id)}
						<tr class="compare__row">
							<th scope="row" class="compare__feature">
								<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
								{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
							</th>
							{#each plans as plan (plan.key)}
								{@const value = row[plan.key]}
								{@const valueNote = row[`${plan.key}Note`]}
								<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
									{#if value === 'included'}
										<SoIcon name="check" label={has(includedLabel) ? includedLabel : 'Included'} class="compare__yes" />
									{:else if value === 'excluded'}
										<SoIcon name="minus" label={has(excludedLabel) ? excludedLabel : 'Not included'} class="compare__no" />
									{/if}
									{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			{/if}
			{#if actions}
				<tfoot>
					<tr class="compare__actions">
						<td></td>
						{#each plans as plan (plan.key)}
							<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--highlight']}>
								{#if has(plan.actionLabel)}
									<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</td>
						{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's comparison: a squared, ruled table. A heavy rule under the plan names, a hairline between feature rows, the
	 * checks in the brand colour and the dashes muted. The recommended plan's column sits on white with a 4px brand bar
	 * and its marked label above its name. The owner writes every price.
	 */
	:where(.compare--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.compare--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.compare--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.compare { --compare-rule: var(--so-color-border); --compare-lift: var(--so-color-surface); padding-block: var(--so-space-section); align-content: center; }
	.compare--tone-inverse { --compare-rule: color-mix(in srgb, currentColor 24%, transparent); --compare-lift: color-mix(in srgb, currentColor 9%, transparent); }
	.compare__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.compare__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 40rem; min-width: 0; }
	.compare__eyebrow {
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
	.compare__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.compare__lead { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.compare--tone-inverse) .compare__lead { color: color-mix(in srgb, currentColor 84%, transparent); }

	.compare__table { width: 100%; border-collapse: collapse; table-layout: fixed; }
	.compare__plans { --compare-label-width-adjustment: 0; border-block-end: 2px solid currentColor; }
	.compare__plan, .compare__cell, .compare__action-cell { padding: var(--so-space-sm) var(--so-space-xs); text-align: start; vertical-align: top; }
	.compare__plan { padding-block: var(--so-space-md); vertical-align: bottom; font-weight: inherit; overflow-wrap: anywhere; }
	.compare__plan--highlight { box-shadow: inset 0 4px 0 var(--so-color-brand); }
	:where(.compare--tone-inverse) .compare__plan--highlight { box-shadow: inset 0 4px 0 var(--so-color-accent); }
	.compare__plan--highlight, .compare__cell--highlight { background: var(--compare-lift); }
	.compare__flag {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__flag { color: var(--so-color-on-inverse); }
	.compare__flag::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-color-accent); }
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
	}
	.compare__period { margin-block-start: var(--so-space-2xs); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.compare--tone-inverse) .compare__period { color: color-mix(in srgb, currentColor 78%, transparent); }

	.compare__row { border-block-end: 1px solid var(--compare-rule); }
	.compare__feature { padding-block: var(--so-space-sm); padding-inline: 0 var(--so-space-xs); text-align: start; vertical-align: top; font-weight: inherit; overflow-wrap: anywhere; }
	.compare__feature-name { font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); }
	.compare__detail { margin-block-start: var(--so-space-2xs); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.compare--tone-inverse) .compare__detail { color: color-mix(in srgb, currentColor 78%, transparent); }
	.compare__cell { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	.compare__value-note { display: block; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	:where(.compare__cell) :global(.compare__yes) { width: 1.35em; height: 1.35em; color: var(--so-color-brand); }
	:where(.compare--tone-inverse .compare__cell) :global(.compare__yes) { color: var(--so-color-accent); }
	:where(.compare__cell) :global(.compare__no) { width: 1.35em; height: 1.35em; color: var(--so-color-muted); }
	:where(.compare--tone-inverse .compare__cell) :global(.compare__no) { color: color-mix(in srgb, currentColor 62%, transparent); }
	.compare__actions { border-block-end: 1px solid var(--compare-rule); }
	.compare__action-cell { padding-block: var(--so-space-md); }
	:where(.compare__action-cell) :global(.compare__action) { width: 100%; padding-inline: var(--so-space-xs); }
	.compare__note { max-width: 44em; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.compare--tone-inverse) .compare__note { color: color-mix(in srgb, currentColor 78%, transparent); }
	@media (max-width: 1023.98px) {
		/* The label is wider than a narrow column, so it stands over the table, above the plan it marks, with the width of
		   the plans after it to run into; over the last plan it ends with the table. */
		.compare__table:where(:has(.compare__flag)) { margin-block-start: var(--so-space-md); }
		.compare__plan--highlight { position: relative; }
		.compare__flag { position: absolute; inset-block-end: 100%; inset-inline-start: 0; width: max-content; max-width: 200%; overflow-wrap: break-word; }
		.compare__flag:where(:nth-last-child(3) > *) { max-width: 300%; }
		.compare__flag:where(:last-child > *) { inset-inline: auto 0; max-width: 300%; }
	}
	@media (max-width: 599.98px) {
		.compare__plan, .compare__cell, .compare__action-cell { padding-inline: var(--so-space-2xs); }
		.compare__corner { width: calc((34 + var(--compare-label-width-adjustment)) * 1%); }
		.compare__plan-name { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); font-weight: var(--so-text-stat-weight); }
		.compare__price { font-size: var(--so-text-body-size); }
		.compare__period { font-size: 0.85em; }
		:where(.compare__action-cell) :global(.compare__action) { min-height: 2.75rem; padding-inline: var(--so-space-2xs); font-size: 0.85em; }
	}
	@media (min-width: 768px) {
		.compare__plan, .compare__cell, .compare__action-cell { padding-inline: var(--so-space-md); }
		.compare__cell { font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
		.compare__corner { width: calc((30 + var(--compare-label-width-adjustment)) * 1%); }
	}
	/* A price in words, such as Custom, stays whole: the large figures wait for columns wide enough to hold it. */
	@media (max-width: 359.98px) {
		.compare__price { font-size: var(--so-text-small-size); }
	}
	@media (min-width: 1024px) {
		.compare__price { font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
	}
	@media (forced-colors: active) {
		.compare__eyebrow::before, .compare__flag::before { background: Highlight; }
		.compare__plan--highlight { box-shadow: inset 0 4px 0 CanvasText; }
	}
</style>
