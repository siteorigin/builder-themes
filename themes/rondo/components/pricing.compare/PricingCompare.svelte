<script>
	/**
	 * Pricing comparison: two to four plans compared feature by feature, as a ruled table. From tablet up the plans are
	 * columns beside the features, each opened by a heavy rule with its name and price in display type and its period in
	 * the marker face; the recommended one is the page's solid field, ink from its name down to its button. On a phone
	 * each feature stacks its plans' values under it, each labelled with its plan, and only the recommended plan keeps
	 * its field and flag.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Compare packages',
		heading = 'What each package includes',
		headingLevel = 'h2',
		lead = 'Sample packages and prices: replace them with your own. Every package starts with the same conversation, and fees are agreed in writing before any work begins.',
		planOne = { name: 'Identity sprint', price: '$4,000', period: 'From, fixed fee', actionLabel: '', actionLink: null },
		planTwo = { name: 'Brand system', price: '$9,500', period: 'Fixed fee', actionLabel: '', actionLink: null },
		planThree = { name: 'Brand and site', price: 'Custom', period: 'Quoted after a call', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Fees exclude printing, stock photography and licensed fonts, which are quoted separately.',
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
	/**
	 * The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). The third
	 * and fourth each show only while they have a name.
	 */
	const plans = $derived(
		[
			{ ...planOne, key: 'one' },
			{ ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
</script>

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, plans.length > 3 && 'compare--four-plans', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="compare__body">
			<table class="compare__table">
				<thead class="compare__head">
					<tr class={['compare__plans', so_o?.plans]}>
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							{@const highlighted = plan.key === variant_highlight}
							<th scope="col" class={['compare__plan', highlighted && 'compare__plan--highlight', so_o?.plan]}>
								{#if highlighted && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
								{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
								{#if has(plan.price)}<p class={['compare__price', so_o?.price]}>{plan.price}</p>{/if}
								{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody class="compare__rows">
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
									<!-- The plan's name labels the value where the columns stack; its column header says it otherwise. -->
									<span class="compare__cell-plan" aria-hidden="true">{plan.name}</span>
									<span class="compare__value">
										{#if value === 'included'}
											<SoIcon name="check" label={has(includedLabel) ? includedLabel : undefined} class="compare__yes" />
										{:else if value === 'excluded'}
											<SoIcon name="minus" label={has(excludedLabel) ? excludedLabel : undefined} class="compare__no" />
										{/if}
										{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
									</span>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
				<tfoot class="compare__foot">
					<tr class="compare__actions">
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__action-cell--highlight']}>
								{#if has(plan.actionLabel)}
									<SoLink link={plan.actionLink} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</td>
						{/each}
					</tr>
				</tfoot>
			</table>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.compare:where(.compare--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.compare__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.compare__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.compare__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__eyebrow::before {
		background: var(--so-color-accent);
	}
	.compare__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.compare__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.compare__body {
		display: flex;
		flex-direction: column;
	}

	/* The table is laid out with flex and grid rather than as a table: on a phone every row stacks, and from tablet up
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
	.compare__corner {
		display: none;
		padding: 0;
	}

	/* The recommended plan is the one solid field, ink on a light page and violet on a dark one: its heading on a phone,
	   and from tablet up its values and button cell as well (below). Each sets the colours drawn on that ground, so
	   buttons and focus rings follow. */
	.compare__plan:where(.compare__plan--highlight) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.compare--tone-inverse) .compare__plan:where(.compare__plan--highlight) {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* Each plan's heading under a heavy rule: the flag (the recommended plan's only), name, price and period. */
	.compare__plans {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.compare__plan {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		font-weight: inherit;
		text-align: start;
	}
	.compare__plan:where(.compare__plan--highlight) {
		padding-inline: var(--so-space-md);
	}
	.compare__flag {
		justify-self: start;
		width: fit-content;
		margin-block-end: var(--so-space-xs);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.compare__plan-name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: break-word;
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-stat-family);
		font-size: calc(var(--so-text-h2-size) * 0.9);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: break-word;
	}
	.compare__period {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__period,
	:where(.compare__plan--highlight) .compare__period {
		color: inherit;
		opacity: 0.72;
	}

	/* A feature, then each plan's value under it, labelled with the plan's name. */
	.compare__row {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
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
		font-weight: var(--so-text-button-weight, 600);
		letter-spacing: var(--so-text-body-tracking);
	}
	.compare__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__detail {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.compare__cell {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--so-space-xs);
		padding-block: var(--so-space-2xs);
		padding-inline: 0;
	}
	.compare__cell-plan {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__cell-plan {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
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
	/* A check in the brand colour (lime on a dark ground), a dash in the muted one, each a line of text tall. */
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
		color: inherit;
		opacity: 0.6;
	}
	@media (min-width: 768px) {
		:where(.compare__cell--highlight .compare__value) :global(.compare__yes) {
			color: var(--so-color-accent);
		}
		:where(.compare__cell--highlight .compare__value) :global(.compare__no) {
			color: inherit;
			opacity: 0.6;
		}
	}
	.compare__value-note {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	.compare__actions {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.compare__action-cell {
		display: flex;
		flex-direction: column;
		padding: 0;
	}
	:where(.compare__action-cell) :global(.compare__action) {
		width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	/* The recommended plan's button filled in the colours drawn on its field. */
	:where(.compare__action-cell--highlight) :global(.compare__action) {
		--so-btn-bg: var(--so-surface-ink, var(--so-color-brand));
		--so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
		--so-btn-bg-hover: initial;
		/* Filled, with a hairline edge: none of a secondary button's heavier edge to take out of its padding. */
		--so-btn-edge-give: 0px;
		border: 1px solid transparent;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	@media (hover: hover) {
		:where(.compare__action-cell--highlight) :global(.compare__action:where(:hover)) {
			--so-btn-bg: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			--so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			background: var(--so-btn-bg);
		}
	}
	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__note {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* From tablet, the features take three tenths of the width and the plans share the rest as columns. Each plan's
	   heading is four rows (flag, name, price, period) shared across the plans, so their names and prices line up. The
	   recommended plan's field runs unbroken from its heading to its button, its rows ruled by faint hairlines. */
	@media (min-width: 768px) {
		.compare__plans,
		.compare__row,
		.compare__actions {
			display: grid;
			grid-template-columns: 30%;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
			gap: 0;
		}
		.compare__plans {
			grid-template-rows: repeat(4, auto);
		}
		.compare__corner {
			display: block;
		}
		:where(.compare__plans) .compare__corner {
			grid-row: span 4;
		}
		.compare__plan {
			display: grid;
			grid-row: span 4;
			grid-template-rows: subgrid;
			padding-block: var(--so-space-md) var(--so-space-md);
			padding-inline: var(--so-space-md);
		}
		.compare__plan:where(:first-of-type) {
			padding-inline-start: 0;
		}
		.compare__plan:where(.compare__plan--highlight) {
			padding-inline: var(--so-space-md);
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

		.compare__cell:where(.compare__cell--highlight),
		.compare__action-cell:where(.compare__action-cell--highlight) {
			--so-surface-ink: var(--so-color-on-inverse);
			--so-surface-ink-text: var(--so-color-inverse);
			--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
			background: var(--so-color-inverse);
			color: var(--so-color-on-inverse);
		}
		:where(.compare--tone-inverse) :is(.compare__cell--highlight, .compare__action-cell--highlight) {
			--so-surface-ink: var(--so-color-on-brand);
			--so-surface-ink-text: var(--so-color-brand-strong);
			--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
		.compare__row {
			padding-block: 0;
		}
		.compare__feature {
			margin-block-end: 0;
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-md);
		}
		.compare__cell {
			position: relative;
			display: block;
			padding: var(--so-space-md);
		}
		/* The field covers the row's hairline, and has a fainter one of its own. */
		.compare__cell:where(.compare__cell--highlight) {
			margin-block-start: -1px;
			border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}
		/* The column header names the plan. */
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
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		.compare__action-cell:where(.compare__action-cell--highlight) {
			margin-block-start: -1px;
		}
		/* No button for the recommended plan: its field ends with the last row. */
		.compare__action-cell:where(.compare__action-cell--highlight:not(:has(*))) {
			min-height: 0;
			background: none;
		}
		:where(.compare__action-cell) :global(.compare__action) {
			margin-block: var(--so-space-md);
		}
	}

	/* Four plans give the features a quarter of the width, so each plan keeps room for its price. */
	@media (min-width: 768px) {
		:where(.compare--four-plans) .compare__plans,
		:where(.compare--four-plans) .compare__row,
		:where(.compare--four-plans) .compare__actions {
			grid-template-columns: 25%;
		}
	}

	/* On a tablet's narrower columns the prices step down to the third heading's size, and four plans keep to
	   tighter insets. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.compare--four-plans) .compare__plan,
		:where(.compare--four-plans) .compare__cell,
		:where(.compare--four-plans) .compare__action-cell {
			padding-inline: var(--so-space-xs);
		}
		:where(.compare--four-plans) .compare__feature {
			padding-inline-end: var(--so-space-md);
		}
		/* The cell's class outweighs the base stylesheet's button padding, whichever loads first. */
		:where(.compare--four-plans) .compare__action-cell :global(:where(.compare__action)) {
			padding-inline: max(0px, calc(0.75em - var(--so-btn-edge-give, 0px)));
		}
		.compare__price {
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}
	}

	/* Four plans keep the third heading's size for their prices until the columns are wide enough for more. */
	@media (min-width: 1024px) and (max-width: 1279.98px) {
		:where(.compare--four-plans) .compare__price {
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}
	}

	@media (min-width: 1024px) {
		.compare__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.compare__eyebrow {
			grid-column: 1 / -1;
			justify-self: start;
		}
		.compare__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 8 / 12, 1));
		}
		.compare__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* Printed, a feature stays whole with its values. */
	@media print {
		.compare__row {
			break-inside: avoid;
		}
	}
</style>
