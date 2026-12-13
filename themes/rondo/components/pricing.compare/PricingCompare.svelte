<script>
	/**
	 * Pricing comparison: up to four plans compared feature by feature, as a ruled table. From tablet up the plans are
	 * columns beside the features, each opened by a heavy rule with its name and price in display type and its period in
	 * the label face; the recommended one is the page's solid field, ink from its name down to its button. On a phone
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
		lead = 'Sample packages and prices. Every package starts with the same conversation, and fees are agreed in writing before any work begins.',
		planOne = { name: 'Identity sprint', price: '$4,000', period: 'From, fixed fee', actionLabel: '', actionLink: null },
		planTwo = { name: 'Brand system', price: '$9,500', period: 'Fixed fee', actionLabel: '', actionLink: null },
		planThree = { name: 'Brand and site', price: 'Custom', period: 'Quoted after a call', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		filter = true,
		filterLabel = 'Show differences only',
		sticky = false,
		variant_values = 'icons',
		so_editing,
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
	// Keep the key with its plan. Removing the second name must never shift the third plan's values.
	const plans = $derived([
		{ ...planOne, key: 'one' },
		{ ...planTwo, key: 'two' },
		{ ...planThree, key: 'three' },
		{ ...planFour, key: 'four' }
	].filter((plan) => has(plan.name)));
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing === true);
	const hasActions = $derived(plans.some(linked));
	const rows = $derived((features ?? []).filter((row) => has(row.feature) || has(row.detail)));
	const included = $derived(has(includedLabel) ? includedLabel : 'Included');
	const excluded = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
	const noteFor = (row, key) => String(row[key + 'Note'] ?? '').trim();
	const same = (row) => plans.every(({ key }) =>
		(row[key] ?? 'text') === (row[plans[0].key] ?? 'text') && noteFor(row, key) === noteFor(row, plans[0].key)
	);
	const canFilter = $derived(filter && plans.length > 1 && rows.some(same) && rows.some((row) => !same(row)));
</script>

<section
	hidden={!hasIntro && !plans.length && !has(note) && so_editing !== true}
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, sticky && 'compare--sticky', plans.length > 3 && 'compare--four-plans', so_o?.root, className]}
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
		<div class="compare__body" hidden={!plans.length && !has(note)}>
			{#if canFilter}
				<label class="compare__filter">
					<input type="checkbox" class="compare__toggle" />
					<span aria-hidden="true" class="compare__box"><SoIcon name="check" class="compare__tick" /></span>
					{has(filterLabel) ? filterLabel : 'Show differences only'}
				</label>
			{/if}
			<table class="compare__table" hidden={!plans.length} aria-label={has(heading) ? heading : has(eyebrow) ? eyebrow : undefined}>
				<thead class="compare__head">
					<tr class={['compare__plans', so_o?.plans]}>
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							{@const highlighted = plan.key === variant_highlight}
							<th scope="col" class={['compare__plan', highlighted && 'compare__plan--highlight', so_o?.plan]}>
								{#if highlighted && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
								{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
								{#if has(plan.price)}<p style:--compare-digits={Math.max(6, String(plan.price).length)} class={['compare__price', so_o?.price]}>{plan.price}</p>{/if}
								{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody class="compare__rows">
					{#each features ?? [] as row (row.id)}
						<tr hidden={!has(row.feature) && !has(row.detail)} class={['compare__row', canFilter && same(row) && 'compare__row--shared']}>
							<th scope="row" class="compare__feature">
								{#if has(row.feature)}<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>{/if}
								{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
							</th>
							{#each plans as plan (plan.key)}
								{@const value = row[plan.key]}
								{@const valueNote = row[`${plan.key}Note`]}
								<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
									<!-- The plan's name labels the value where the columns stack; its column header says it otherwise. -->
									<span class="compare__cell-plan" aria-hidden="true">{plan.name}</span>
									<span class={['compare__value', variant_values === 'words' && 'compare__value--words', so_o?.value]}>
										{#if value === 'included'}
											{#if variant_values === 'words'}<span>{included}</span>{:else}<SoIcon name="check" label={included} class="compare__yes" />{/if}
										{:else if value === 'excluded'}
											{#if variant_values === 'words'}<span>{excluded}</span>{:else}<SoIcon name="minus" label={excluded} class="compare__no" />{/if}
										{/if}
										{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
									</span>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
				<tfoot class="compare__foot" hidden={!hasActions}>
					<tr class="compare__actions">
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__action-cell--highlight']}>
								{#if linked(plan)}
									<span class="compare__cell-plan" aria-hidden="true">{plan.name}</span>
									<SoLink link={plan.actionLink} aria-label={plan.actionLabel + ', ' + plan.name} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
	.compare__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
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
		position: absolute;
		inline-size: 0;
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
		container-type: inline-size;
		min-inline-size: 0;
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
		font-size: clamp(var(--so-text-body-size), 14cqi, var(--so-text-h3-size));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-body-size), 155cqi / var(--compare-digits, 6), var(--so-text-h2-size) * 0.9);
		unicode-bidi: isolate;
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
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
	}
	@media (min-width: 768px) {
		:where(.compare__cell--highlight .compare__value) :global(.compare__yes) {
			color: var(--so-color-accent);
		}
		:where(.compare__cell--highlight .compare__value) :global(.compare__no) {
			color: inherit;
		}
	}
	.compare__value-note {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	.compare__value:where(.compare__value--words) {
		flex-direction: column;
		gap: var(--so-space-2xs);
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
		margin-block: var(--so-space-xs);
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
			position: static;
			inline-size: auto;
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
			position: relative;
			min-height: var(--so-space-xs);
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

	/* Trim the insets of four narrow columns. */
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
	}

	@media (min-width: 1024px) {
		.compare__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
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
	/* A local, native checkbox narrows this comparison even on a page served without scripts. */
	.compare__filter {
		position: relative;
		display: flex;
		align-items: center;
		align-self: start;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-weight: var(--so-text-eyebrow-weight);
		cursor: pointer;
	}
	.compare__toggle {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.compare__box {
		display: grid;
		place-items: center;
		flex: none;
		inline-size: 1.4em;
		block-size: 1.4em;
		border: var(--so-space-rule, 2px) solid currentColor;
		pointer-events: none;
	}
	:where(.compare__toggle:not(:checked) + .compare__box) :global(.compare__tick) {
		visibility: hidden;
	}
	:where(.compare__toggle:checked) + .compare__box {
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	:where(.compare__toggle:focus-visible) + .compare__box {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	:where(.compare--tone-inverse .compare__toggle:focus-visible) + .compare__box {
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		:where(.compare__toggle:checked) + .compare__box {
			color: CanvasText;
			border-color: CanvasText;
		}
	}
	@media screen {
		:where(.compare__body:has(.compare__toggle:checked)) .compare__row:where(.compare__row--shared) {
			display: none;
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 44rem) {
		:where(.compare--sticky) .compare__head {
			position: sticky;
			inset-block-start: var(--so-header-offset, 0px);
			z-index: 1;
			background: var(--so-color-background);
		}
		:where(.compare--sticky.compare--tone-inverse) .compare__head {
			background: var(--so-color-inverse);
		}
		:where(.compare--sticky.compare--tone-muted) .compare__head {
			background: var(--so-color-surface-alt);
		}
	}
	.compare:where([hidden]),
	.compare__body:where([hidden]),
	.compare__table:where([hidden]),
	.compare__foot:where([hidden]),
	.compare__row:where([hidden]) {
		display: none;
	}
	@media print {
		.compare__filter {
			display: none;
		}
	}
</style>
