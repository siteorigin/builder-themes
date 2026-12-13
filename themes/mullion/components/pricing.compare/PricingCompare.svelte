<script>
	/**
	 * Service names head the columns of a ruled table. In a narrow column each feature
	 * is followed by a labelled line for each service in the same order.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What each service includes',
		headingLevel = 'h2',
		lead = 'Every service starts with a call about what you need and where the pictures will be used.',
		planOne,
		planTwo,
		planThree,
		planFour,
		showFilter = false,
		filterLabel = 'Differences only',
		so_editing,
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Fees are for one photographer. Travel beyond 40 km and printing are quoted separately.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Values stay keyed to the same plan even when an earlier column is cleared.
	const plans = $derived(
		[
			{ ...planOne, key: 'one' },
			{ ...planTwo, key: 'two' },
			{ ...planThree, key: 'three' },
			{ ...planFour, key: 'four' }
		].filter((plan) => has(plan.name))
	);
	const rows = $derived(features.filter((row) => has(row.feature)));
	const same = (row) => {
		const first = plans[0]?.key;
		const noteFor = (key) => (row[`${key}Note`] ?? '').trim();
		return plans.every(({ key }) => row[key] === row[first] && noteFor(key) === noteFor(first));
	};
	const canFilter = $derived(showFilter && has(filterLabel) && plans.length > 1 && rows.some(same) && rows.some((row) => !same(row)));
	let differences = $state(false);
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
</script>

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, plans.length > 3 && 'compare--four-plans', !so_editing && !hasIntro && !has(plans) && !has(note) && 'compare--empty', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans) || has(note)}
			<div class="compare__body">
				{#if canFilter}
					<button class="compare__filter so-filter__pill" type="button" aria-pressed={differences} disabled={!ready} onclick={() => (differences = !differences)}>
						{filterLabel}
					</button>
				{/if}
				{#if has(plans)}
					<table class="compare__table" aria-label={has(heading) ? heading : undefined}>
						<thead class="compare__head">
							<tr class={['compare__plans', so_o?.plans]}>
								<td class="compare__corner"></td>
								{#each plans as plan (plan.key)}
									{@const highlighted = plan.key === variant_highlight}
									<th scope="col" class={['compare__plan', highlighted && 'compare__plan--highlight', so_o?.plan]}>
										{#if highlighted && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>{/if}
										{#if has(plan.name)}<p class={['compare__plan-name', so_o?.planName]}>{plan.name}</p>{/if}
										{#if has(plan.price)}<p class={['compare__price', so_o?.price]}>{plan.price}</p>{/if}
										{#if has(plan.period)}<p class={['compare__period', so_o?.planNote]}>{plan.period}</p>{/if}
									</th>
								{/each}
							</tr>
						</thead>
						<tbody class="compare__rows">
							{#each features as row (row.id)}
								{#if has(row.feature)}
									<tr class={['compare__row', canFilter && differences && same(row) && 'so-state-off']}>
										<th scope="row" class="compare__feature">
											<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
											{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
										</th>
										{#each plans as plan (plan.key)}
											{@const value = row[plan.key]}
											{@const valueNote = row[`${plan.key}Note`]}
											<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
												<!-- The plan's name labels the value where the columns stack; its column header says it otherwise. -->
												<span class="compare__cell-plan" aria-hidden="true">{plan.name}</span>
												<span class="compare__value">
													{#if value === 'included'}
														<SoIcon name="check" label={has(includedLabel) ? includedLabel : 'Included'} class="compare__yes" />
													{:else if value === 'excluded'}
														<SoIcon name="minus" label={has(excludedLabel) ? excludedLabel : 'Not included'} class="compare__no" />
													{/if}
													{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
												</span>
											</td>
										{/each}
									</tr>
								{/if}
							{/each}
						</tbody>
						<tfoot class="compare__foot">
							<tr class="compare__actions">
								<td class="compare__corner"></td>
								{#each plans as plan (plan.key)}
									<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__action-cell--highlight']}>
										{#if has(plan.actionLabel)}
											<span class="compare__action-name" aria-hidden="true">{plan.name}</span>
											<SoLink link={plan.actionLink} aria-label={plan.actionLabel.includes(plan.name) ? plan.actionLabel : `${plan.actionLabel} — ${plan.name}`} appearance={plan.key === variant_highlight ? 'primary' : 'text'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
										{/if}
									</td>
								{/each}
							</tr>
						</tfoot>
					</table>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.compare {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--compare-rule: var(--so-color-border);
		--compare-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.compare:where(.compare--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		--compare-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--compare-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare__inner {
		container: comparison / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.compare__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--compare-muted);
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
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--compare-muted);
	}
	@container comparison (width >= 42rem) {
		.compare__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.compare__eyebrow,
		.compare__heading {
			grid-column: 1 / 8;
		}
		.compare__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	.compare--empty,
	:where(:global(:root:not(.so-js))) .compare__filter {
		display: none;
	}
	.compare__filter {
		align-self: start;
		min-height: 44px;
		max-width: 100%;
		margin-block-end: var(--so-space-lg);
	}
	.compare__body {
		display: flex;
		flex-direction: column;
	}

	/* On a phone every row stacks. From tablet up
	   the plans' headings share rows across the columns. Its cells start bare. */
	.compare__table {
		display: flex;
		flex-direction: column;
	}
	.compare__head,
	.compare__rows,
	.compare__foot {
		display: flex;
		flex-direction: column;
	}
	.compare__foot:where(:not(:has(:global(.compare__action)))) {
		display: none;
	}
	.compare__corner {
		position: absolute;
		clip-path: inset(50%);
		padding: 0;
	}

	/* Each plan's heading on a hairline: the flag (the recommended plan's only), name, price and period. */
	.compare__plans {
		display: flex;
		flex-direction: column;
	}
	.compare__plan {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg) var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid var(--compare-rule);
		font-weight: inherit;
		text-align: start;
	}
	/* The recommended plan's only mark: a small stone square before its words. */
	.compare__flag {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.compare__flag::before {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		background: var(--so-color-accent);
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
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.compare__period {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}

	/* A feature, then each plan's value under it, labelled with the plan's name. */
	.compare__row {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--compare-rule);
	}
	.compare__feature {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		margin-block-end: var(--so-space-xs);
		padding: 0;
		font-weight: inherit;
		text-align: start;
	}
	.compare__feature-name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.compare__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}
	.compare__cell {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-2xs);
		padding-inline: 0;
	}
	.compare__action-name,
	.compare__cell-plan {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}
	.compare__value {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* A check in the text colour, a dash in the muted one, each a line of text tall. */
	:where(.compare__value) :global(.compare__yes) {
		height: 1lh;
	}
	:where(.compare__value) :global(.compare__no) {
		height: 1lh;
		color: var(--compare-muted);
	}
	.compare__value-note {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	.compare__actions {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--compare-rule);
	}
	.compare__action-cell {
		display: flex;
		flex-direction: column;
		align-items: start;
		padding: 0;
	}
	/* The text action is a line of words, padded to a fingertip's height. */
	:where(.compare__action-cell) :global(.compare__action) {
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		padding-block: max(0px, (2.75rem - 1lh) / 2);
	}

	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--compare-muted);
	}

	/* From tablet, the features take three tenths of the width and the plans share the rest as columns. Each plan's
	   heading is four rows (flag, name, price, period) shared across the plans, so their names and prices line up. */
	@container comparison (width >= 42rem) {
		.compare__plans,
		.compare__row,
		.compare__actions {
			display: grid;
			grid-template-columns: 30%;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
		}
		.compare__plans {
			grid-template-rows: repeat(4, auto);
		}
		.compare__corner {
			position: static;
			clip-path: none;
		}
		:where(.compare__plans) .compare__corner {
			grid-row: span 4;
		}
		/* One hairline across the header, the features' corner included. */
		.compare__plans {
			border-block-start: 1px solid var(--compare-rule);
		}
		.compare__plan {
			display: grid;
			grid-row: span 4;
			grid-template-rows: subgrid;
			padding-block: var(--so-space-lg) var(--so-space-md);
			padding-inline-end: var(--so-space-md);
			border-block-start: none;
		}
		.compare__flag {
			grid-row: 1;
		}
		.compare__plan-name {
			grid-row: 2;
		}
		.compare__price {
			grid-row: 3;
		}
		.compare__period {
			grid-row: 4;
		}

		.compare__row {
			padding-block: 0;
		}
		.compare__feature {
			margin-block-end: 0;
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-lg);
		}
		.compare__cell {
			position: relative;
			display: block;
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-md);
		}
		/* The column header names the plan. */
		.compare__action-name,
		.compare__cell-plan {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.compare__actions {
			padding-block-start: 0;
		}
		.compare__action-cell {
			min-height: var(--so-space-md);
			padding-inline-end: var(--so-space-md);
		}
		:where(.compare__action-cell) :global(.compare__action) {
			margin-block: var(--so-space-md);
		}
	}

	/* Four plans give the features a quarter of the width, so each plan keeps room for its price. */
	@container comparison (width >= 42rem) {
		:where(.compare--four-plans) .compare__plans,
		:where(.compare--four-plans) .compare__row,
		:where(.compare--four-plans) .compare__actions {
			grid-template-columns: 25%;
		}
	}

	/* Printed, a feature stays whole with its values. */
	@media print {
		.compare__filter {
			display: none;
		}
		.compare__row {
			break-inside: avoid;
		}
	}

	/* With the column headings out of sight, say which service each action is for. */
	@container comparison (width < 42rem) {
		.compare__actions {
			gap: var(--so-space-md);
		}
		.compare__action-cell {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			gap: var(--so-space-md);
			align-items: center;
			justify-items: start;
		}
		.compare__action-cell:where(:not(:has(:global(.compare__action)))) {
			display: none;
		}
	}
	@container comparison (width < 22rem) {
		.compare__action-cell {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-2xs);
		}
	}
</style>
