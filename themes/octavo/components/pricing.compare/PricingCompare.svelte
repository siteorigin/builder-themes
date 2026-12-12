<script>
	/**
	 * Ruled comparison: a table of plans against features, drawn as hairline rows.
	 *
	 * The strong move: no cells, no stripes and no fills. Every row is one hairline, the plan headers are sans with
	 * tabular prices, and the recommended plan is named in its own words above its name and carries a heavier rule over
	 * its column, so it is marked by more than colour. Checks and dashes are the theme's icons, still named for screen
	 * readers. A phone scrolls the table sideways inside its own region with the feature names kept in view.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Membership',
		heading = 'What each level includes',
		headingLevel = 'h2',
		lead = 'Every level reads the whole magazine online. The sample prices here are examples only.',
		planOne = { name: 'Reader', price: 'Free', period: '', actionLabel: '', actionLink: null },
		planTwo = { name: 'Member', price: '$6', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Patron', price: '$18', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Prices are samples. Postage is included in every printed issue.',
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
		<div class="compare__scroll" role="region" tabindex="0" aria-label={has(heading) ? heading : 'Plan comparison'}>
		<table class="compare__table">
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td></td>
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
									<SoLink link={plan.actionLink} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</td>
						{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--compare-rule: var(--so-color-border);
		--compare-muted: var(--so-color-muted);
		--compare-kicker: var(--so-color-brand);
	}
	:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--compare-rule: var(--so-color-border);
		--compare-muted: var(--so-color-muted);
		--compare-kicker: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--compare-rule: color-mix(in srgb, currentColor 30%, transparent);
		--compare-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--compare-kicker: var(--so-color-accent);
	}
	.compare {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.compare__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.compare__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-kicker);
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.compare__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}
	:where(.compare--tone-default) {
		--compare-ground: var(--so-color-background);
	}
	:where(.compare--tone-muted) {
		--compare-ground: var(--so-color-surface-alt);
	}
	:where(.compare--tone-inverse) {
		--compare-ground: var(--so-color-inverse);
	}
	/* A narrow screen scrolls the table inside this region and never the page; the feature names stay in view. */
	.compare__scroll {
		overflow-x: auto;
		max-width: 100%;
	}
	.compare__table {
		width: 100%;
		min-width: 32rem;
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
	}
	:where(.compare__table) :is(th, td) {
		padding-block: var(--so-space-sm);
		padding-inline: 0 var(--so-space-sm);
		text-align: start;
		vertical-align: top;
		font-weight: inherit;
	}
	:where(.compare__table) > :is(thead, tbody, tfoot) > tr > :first-child {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		width: 9rem;
		background-color: var(--compare-ground);
	}
	/* Plan headers: each column hangs from a rule, the recommended one from a three-times heavier rule. */
	.compare__plan {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.compare__plan--highlight {
		border-block-start-width: 3px;
	}
	/* One plan's label opens a line over every plan's name, so the names and prices stay level across the table. */
	.compare__plan:where(.compare__plans:has(.compare__flag) .compare__plan:not(:has(.compare__flag))) {
		padding-block-start: calc(var(--so-space-md) + var(--so-space-xs) + 2px + var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height));
	}
	.compare__flag {
		overflow-wrap: normal;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		margin-block-end: var(--so-space-xs);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-kicker);
	}
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.compare__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
		overflow-wrap: normal;
	}
	/* In the phone's scrolled table a plan's column is narrow: the price steps down a size, so an amount stays whole. */
	@media (max-width: 767.98px) {
		.compare__price {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
		}
	}
	.compare__period, .compare__detail, .compare__value-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}
	.compare__feature-name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-h3-weight);
	}
	.compare__row > :is(th, td) {
		border-block-start: 1px solid var(--compare-rule);
	}
	:where(.compare__row:last-child) > :is(th, td) {
		border-block-end: 1px solid var(--compare-rule);
	}
	:where(.compare__cell) :global(.compare__yes) {
		color: var(--compare-kicker);
	}
	:where(.compare__cell) :global(.compare__no) {
		color: var(--compare-muted);
	}
	.compare__value-note {
		display: block;
	}
	.compare__actions > td {
		padding-block-start: var(--so-space-md);
	}
	:where(.compare__action-cell) :global(.compare__action) {
		width: 100%;
	}
	.compare__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-width: 40em;
		margin-block-start: var(--so-space-md);
		color: var(--compare-muted);
	}
	@media (min-width: 768px) {
		:where(.compare__table) > :is(thead, tbody, tfoot) > tr > :first-child {
			width: 28%;
		}
	}
</style>
