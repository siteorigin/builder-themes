<script>
	/** A ruled comparison table. Every visible column is keyed to its own plan, including when the owner clears the one before it. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Care visits',
		heading = 'Which garden visit fits?',
		headingLevel = 'h2',
		lead = 'Choose the work you need done. We price the visit after a walk through the garden.',
		planOne = { name: 'Quick tidy', price: '', period: '', actionLabel: '', actionLink: null },
		planTwo = { name: 'Regular care', price: '', period: '', actionLabel: '', actionLink: null },
		planThree = { name: 'Seasonal work', price: '', period: '', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		wordLabels = false,
		unknownLabel = 'Ask us',
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'A first visit includes time to measure beds and check access for equipment.',
		variant_tone = 'default',
		variant_highlight = 'two',
		so_text,
		so_editing,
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
			has(planOne?.name) && { ...planOne, key: 'one' },
			has(planTwo?.name) && { ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const linked = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink?.href));
	const actions = $derived(plans.some(linked));
	const named = (row) => has(row.feature) || has(row.detail);
	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Digits and currency signs have no strong direction. Keep a range in the order it was entered.
	const numeric = (value) => /\p{Nd}/u.test(value) && !/\p{L}/u.test(value);
</script>

{#if has(plans) || so_editing}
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
		<table class="compare__table" aria-label={has(heading) ? heading : has(eyebrow) ? eyebrow : 'Package comparison'}>
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td class="compare__corner"></td>
					{#each plans as plan (plan.key)}
						<th scope="col" id={uid + '-' + plan.key} class={['compare__plan', plan.key === variant_highlight && 'compare__plan--highlight', so_o?.plan]}>
							{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
							{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
							{#if has(plan.price)}<p dir="auto" class={['compare__price', so_o?.price]}>{#if numeric(plan.price)}<bdo dir="ltr">{plan.price}</bdo>{:else}{plan.price}{/if}</p>{/if}
							{#if has(plan.period) && has(plan.price)}<p class="compare__period">{plan.period}</p>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			{#if features?.some(named)}
				<tbody>
					{#each features as row, index (row.id)}
						{#if named(row)}
							<tr class="compare__row">
								<th scope="row" id={uid + '-feature-' + index} class="compare__feature">
									{#if has(row.feature)}<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>{/if}
									{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
								</th>
								{#each plans as plan (plan.key)}
									{@const value = row[plan.key]}
									{@const valueNote = row[`${plan.key}Note`]}
									<td headers={uid + '-feature-' + index + ' ' + uid + '-' + plan.key} class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
										<span class="compare__reference" aria-hidden="true">{plan.name}</span>
										<span class="compare__answer">
											{#if value === 'included' || value === 'excluded'}
												{@const yes = value === 'included'}
												{@const label = yes ? (has(includedLabel) ? includedLabel : 'Included') : (has(excludedLabel) ? excludedLabel : 'Not included')}
												<SoIcon name={yes ? 'check' : 'minus'} label={wordLabels ? '' : label} class={yes ? 'compare__yes' : 'compare__no'} />
												{#if wordLabels}<span>{label}</span>{/if}
											{/if}
											{#if has(valueNote)}
												<span class="compare__value-note">{valueNote}</span>
											{:else if value !== 'included' && value !== 'excluded' && has(unknownLabel)}
												<span class="compare__value-note">{unknownLabel}</span>
											{/if}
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
						<td class="compare__spacer"></td>
						{#each plans as plan (plan.key)}
							<td headers={uid + '-' + plan.key} class={['compare__action-cell', !linked(plan) && 'compare__action-cell--empty', plan.key === variant_highlight && 'compare__cell--highlight']}>
								{#if linked(plan)}
									<span class="compare__reference" aria-hidden="true">{plan.name}</span>
									<SoLink link={plan.actionLink} aria-label={plan.actionLabel + ' · ' + plan.name} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
{/if}

<style>
	/*
	 * Purlin's comparison: a squared, ruled table. A heavy rule under the plan names, a hairline between feature rows, the
	 * checks in the brand colour and the dashes muted. The recommended plan's column sits on white with a 4px brand bar
	 * and its marked label above its name. The owner writes every price.
	 */
	:where(.compare--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.compare--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.compare--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.compare { --compare-rule: var(--so-color-border); --compare-lift: var(--so-color-surface); padding-block: var(--so-space-section); overflow-wrap: anywhere; container: comparison / inline-size; align-content: center; }
	.compare--tone-inverse { --compare-rule: color-mix(in srgb, currentColor 24%, transparent); --compare-lift: color-mix(in srgb, currentColor 9%, transparent); }
	.compare__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
	.compare__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.compare__lead { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.compare--tone-inverse) .compare__lead { color: color-mix(in srgb, currentColor 84%, transparent); }

	.compare__table { width: 100%; border-collapse: collapse; table-layout: fixed; }
	.compare__plans { --compare-label-width-adjustment: 0; border-block-end: 2px solid currentColor; }
	.compare__plan, .compare__cell, .compare__action-cell { padding: var(--so-space-sm) var(--so-space-xs); text-align: start; vertical-align: top; }
	.compare__plan { padding-block: var(--so-space-md); vertical-align: bottom; font-weight: inherit; overflow-wrap: anywhere; }
	.compare__plan--highlight { border-block-start: 4px solid var(--so-color-brand); }
	:where(.compare--tone-inverse) .compare__plan--highlight { border-block-start-color: var(--so-color-accent); }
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
	.compare__reference { display: none; }
	.compare__answer { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-2xs) var(--so-space-xs); }
	/* Keep the real table and its header associations. Narrow screens name the plan on every line
	   so the reader can follow a long comparison without scrolling back to its head. */
	@container comparison (max-width: 767.98px) {
		.compare__table, :where(.compare__table) :is(thead, tbody, tfoot),
		.compare__plans, .compare__actions, .compare__row { display: block; }
		.compare__corner, .compare__spacer, .compare__action-cell--empty { display: none; }
		.compare__plan {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(46%);
			column-gap: var(--so-space-sm);
			align-items: baseline;
			border-block-start: 1px solid var(--compare-rule);
		}
		.compare__plan--highlight { border-block-start-width: 4px; border-block-start-color: var(--so-surface-ink, var(--so-color-brand)); }
		.compare__flag { grid-column: 1 / -1; }
		.compare__price, .compare__period { grid-column: 2; text-align: end; margin: 0; }
		.compare__plan-name:where(:only-child, :last-child) { grid-column: 1 / -1; }
		.compare__feature { display: block; padding-block: var(--so-space-md) var(--so-space-xs); }
		.compare__row { padding-block-end: var(--so-space-sm); }
		.compare__cell, .compare__action-cell:where(:not(.compare__action-cell--empty)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: center;
		}
		.compare__cell { padding-block: var(--so-space-xs); }
		.compare__answer { justify-content: end; text-align: end; }
		.compare__reference { display: block; min-width: 0; font-variant-numeric: tabular-nums; }
		.compare__action-cell { padding-block: var(--so-space-sm); }
	}
	@container comparison (min-width: 768px) {
		.compare__plan, .compare__cell, .compare__action-cell { padding-inline: var(--so-space-md); }
		.compare__cell { font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
		.compare__corner { width: calc((30 + var(--compare-label-width-adjustment)) * 1%); }
	}
	@container comparison (min-width: 768px) and (max-width: 1120px) {
		.compare__plan, .compare__cell, .compare__action-cell { padding-inline: var(--so-space-xs); }
		.compare__flag { font-size: var(--so-text-small-size); text-transform: none; letter-spacing: normal; }
		.compare__plan-name { font-size: var(--so-text-body-size); }
	}
	@container comparison (min-width: 1121px) {
		.compare__price { font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
	}
	@media (forced-colors: active) {
		.compare__eyebrow::before, .compare__flag::before { background: Highlight; }
		.compare__plan--highlight { border-block-start-color: CanvasText; }
	}
</style>
