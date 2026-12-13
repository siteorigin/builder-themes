<script>
	/**
	 * Ruled comparison: a table of plans against features, drawn as hairline rows.
	 *
	 * The strong move: no cells, no stripes and no fills. Every row is one hairline, the plan headers are sans with
	 * tabular prices, and the recommended plan is named in its own words above its name and carries a heavier rule over
	 * its column, so it is marked by more than colour. Checks and dashes are the theme's icons, still named for screen
	 * readers. On narrow pages each feature lists the plans by name.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Membership',
		heading = 'What each level includes',
		headingLevel = 'h2',
		lead = 'Read the magazine online with any plan. Members and patrons also get a copy in the post.',
		planOne = { name: 'Reader', price: 'Free', period: '', actionLabel: '', actionLink: null },
		planTwo = { name: 'Member', price: '$6', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Patron', price: '$18', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Sample prices include postage for all four issues.',
		variant_marks = 'symbols',
		tableLabel = 'Plan comparison',
		emptyLabel = 'Not listed',
		variant_tone = 'default',
		variant_highlight = 'two',
		so_editing,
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
			{ ...planThree, key: 'three' },
			{ ...planFour, key: 'four' }
		].filter((plan) => has(plan.name))
	);
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const actions = $derived(plans.some(linked));
	const included = $derived(has(includedLabel) ? includedLabel : 'Included');
	const excluded = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || plans.length || has(note) || so_editing}
	<section
		class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['compare__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['compare__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if plans.length}
				<table class="compare__table" aria-label={has(heading) ? heading : tableLabel}>
					<thead class="compare__thead">
						<tr class={['compare__plans', so_o?.plans]}>
							<td class="compare__corner"></td>
							{#each plans as plan (plan.key)}
								<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--highlight', so_o?.plan]}>
									{#if plan.key === variant_highlight && has(highlightLabel)}
										<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>
									{/if}
									<p class={['compare__plan-name', so_o?.name]}>{plan.name}</p>
									{#if has(plan.price)}
										<p class={['compare__price', String(plan.price).length > 6 && 'compare__price--long', so_o?.price]}>{plan.price}</p>
										{#if has(plan.period)}<p class={['compare__period', so_o?.period]}>{plan.period}</p>{/if}
									{/if}
								</th>
							{/each}
						</tr>
					</thead>
					{#if has(features)}
						<tbody class="compare__tbody">
							{#each features as row (row.id)}
								{#if has(row.feature)}
									<tr class="compare__row">
										<th scope="row" class="compare__feature">
											<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
											{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
										</th>
										{#each plans as plan (plan.key)}
											{@const value = row[plan.key]}
											{@const noteKey = plan.key + 'Note'}
											{@const valueNote = row[noteKey]}
											{@const status = value === 'included' ? included : value === 'excluded' ? excluded : ''}
											<td class={['compare__cell', so_o?.cell]}>
												<span class="compare__label" aria-hidden="true">{plan.name}</span>
												<div class="compare__value">
													{#if status}
														{#if variant_marks !== 'words'}
															<SoIcon name={value === 'included' ? 'check' : 'minus'}
																label={variant_marks === 'symbols' ? status : ''}
																class={value === 'included' ? 'compare__yes' : 'compare__no'} />
														{/if}
														{#if variant_marks !== 'symbols'}<span>{status}</span>{/if}
													{/if}
													{#if has(valueNote)}
														<span data-so-text={so_text?.('features.' + noteKey, row.id)} class={['compare__value-note', so_o?.valueNote]}>{valueNote}</span>
													{:else if !status && has(emptyLabel)}
														<span class="compare__value-note">{emptyLabel}</span>
													{/if}
												</div>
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
									<td class="compare__action-cell">
										{#if linked(plan)}
											<span class="compare__label" aria-hidden="true">{plan.name}</span>
											<SoLink link={plan.actionLink} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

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
		overflow-wrap: anywhere;
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.compare__inner {
		--compare-density: 100;
		--compare-space: calc(var(--so-space-sm) * var(--compare-density) / 100);
		grid-template-columns: minmax(0, 1fr);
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
	.compare__table {
		width: 100%;
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	:where(.compare__table) :is(th, td) {
		padding-block: var(--compare-space);
		padding-inline: 0 var(--so-space-md);
		text-align: start;
		vertical-align: top;
		font-weight: inherit;
	}
	.compare__corner {
		width: 27%;
	}
	.compare__plan {
		padding-block: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		vertical-align: bottom;
	}
	.compare__plan:where(.compare__plan--highlight) {
		border-block-start: var(--so-border-masthead, 4px solid currentColor);
		border-block-start-color: currentColor;
	}
	.compare__flag {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		margin-block-end: var(--so-space-xs);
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
	}
	.compare__price:where(.compare__price--long) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.compare__period, .compare__detail, .compare__value-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}
	.compare__feature-name, .compare__label, .compare__value {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.compare__feature-name {
		font-weight: var(--so-text-h3-weight);
	}
	:where(.compare__row) > :is(th, td) {
		border-block-start: 1px solid var(--compare-rule);
	}
	:where(.compare__row:last-child) > :is(th, td) {
		border-block-end: 1px solid var(--compare-rule);
	}
	.compare__value {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-xs);
	}
	:where(.compare__cell) :global(.compare__yes) {
		color: var(--compare-kicker);
	}
	:where(.compare__cell) :global(.compare__no) {
		color: var(--compare-muted);
	}
	.compare__value-note {
		flex-basis: 100%;
	}
	.compare__action-cell {
		padding-block-start: var(--so-space-md);
	}
	:where(.compare__action-cell) :global(.compare__action) {
		width: 100%;
		max-inline-size: 100%;
		white-space: normal;
		text-wrap: balance;
	}
	.compare__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-width: 40em;
		color: var(--compare-muted);
	}
	.compare__label {
		display: none;
	}

	/* Leave room under a one-off price for its neighbours’ billing periods. */
	@container (width >= 49rem) {
		:where(.compare__plans:has(.compare__period)) .compare__price:where(:last-child)::after {
			content: '';
			display: block;
			block-size: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		}
	}

	/* Each feature becomes a compact list of plans and answers on narrow pages.
	   The additional labels are visual. The table still has both sets of headers. */
	@container (width < 49rem) {
		.compare__table, :where(.compare__table) :is(thead, tbody, tfoot, tr) {
			display: block;
		}
		:where(.compare__table) :is(th, td) {
			padding-inline: 0;
		}
		/* Keep blank cells in the accessibility tree so the columns still match. */
		.compare__corner, .compare__action-cell:where(:empty) {
			display: block;
			block-size: 0;
			padding: 0;
		}
		.compare__plan, .compare__cell, .compare__action-cell:where(:not(:empty)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-sm);
			align-items: baseline;
		}
		.compare__flag, .compare__plan-name {
			grid-column: 1;
		}
		.compare__price {
			grid-column: 2;
			grid-row: 1;
			margin: 0;
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			text-align: end;
		}
		.compare__price:where(.compare__price--long) {
			font-size: var(--so-text-h3-size);
		}
		.compare__period {
			grid-column: 2;
			grid-row: 2;
			text-align: end;
		}
		.compare__feature {
			display: block;
		}
		.compare__row {
			padding-block-end: var(--compare-space);
		}
		.compare__cell {
			border-block: 0;
			padding-block: var(--so-space-2xs, 0.25rem);
		}
		.compare__label {
			display: block;
		}
		.compare__value {
			justify-content: end;
			text-align: end;
		}
		.compare__action-cell:where(:not(:empty)) {
			border-block-start: 1px solid var(--compare-rule);
			align-items: center;
			padding-block: var(--so-space-md);
		}
	}
</style>
