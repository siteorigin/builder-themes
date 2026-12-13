<script>
	/** Compare named options by feature. At narrow widths each value carries its column name. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Which workshop suits you?',
		headingLevel = 'h2',
		lead = 'Compare the space, tools and time with a maker in each membership.',
		planOne = { name: 'At home', price: '£8', period: 'per month', actionLabel: '', actionLink: null },
		planTwo = { name: 'Workshop', price: '£24', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'One to one', price: '£48', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		filterLabel = 'Show differences only',
		initialDifferences = false,
		variant_marks = 'icons',
		so_eager = false,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Bring the piece you want to work on. We’ll help you choose a thread to match.',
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

	const plans = $derived([
		{ ...planOne, key: 'one' },
		{ ...planTwo, key: 'two' },
		{ ...planThree, key: 'three' },
		{ ...planFour, key: 'four' }
	].filter((plan) => has(plan.name)));
	const yes = $derived(has(includedLabel) ? includedLabel : 'Included');
	const no = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
	const linked = (plan) => has(plan.actionLabel) && has(plan.actionLink);

	// Keep the field keys when a column in the middle is cleared. Only compare what is still shown.
	function useful(row) {
		return has(row.feature) && plans.some(({ key }) => row[key] === 'included' || row[key] === 'excluded' || has(row[key + 'Note']));
	}

	function differs(row) {
		const first = plans[0].key;
		const noteFor = (key) => (row[key + 'Note'] || '').trim();
		return plans.some(({ key }) => row[key] !== row[first] || noteFor(key) !== noteFor(first));
	}

	// Don't offer a control that would change nothing or remove every feature.
	const rows = $derived(features.filter(useful));
	const namesOnly = $derived(rows.length > 0 && plans.every((plan) =>
		!has(plan.price) && !has(plan.image) && !(plan.key === variant_highlight && has(highlightLabel))
	));
	const canFilter = $derived(has(filterLabel) && plans.length > 1 && rows.some(differs) && rows.some((row) => !differs(row)));
</script>

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--marks-${variant_marks}`, plans.length > 3 && 'compare--four-plans', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['compare__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['compare__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['compare__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if plans.length}
			<div class="compare__body">
				{#if canFilter}
					<label class={['compare__filter', so_o?.filter]}>
						<input type="checkbox" class="compare__toggle" checked={initialDifferences} />
						<span class="compare__box" aria-hidden="true"><SoIcon name="check" class="compare__tick" /></span>
						<span data-so-text={so_text?.('filterLabel')}>{filterLabel}</span>
					</label>
				{/if}
				<table class={['compare__table', so_o?.comparison]}>
					{#if has(heading)}<caption class="so-visually-hidden">{heading}</caption>{/if}
					<thead class={['compare__head', namesOnly && 'compare__head--names']}>
						<tr class={['compare__plans', so_o?.plans]}>
							<td class="compare__corner"></td>
							{#each plans as plan (plan.key)}
								{@const highlighted = plan.key === variant_highlight}
								<th scope="col" class={['compare__plan', highlighted && 'compare__plan--highlight', so_o?.plan]}>
									{#if has(plan.image)}
										<div class={['compare__frame', so_o?.frame]}>
											<SoImage image={plan.image} eager={so_eager} class={['compare__picture', so_o?.picture]} fallbackAlt="" sizes="auto, 25vw" />
										</div>
									{/if}
									{#if highlighted && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>{/if}
									<p class={['compare__plan-name', so_o?.name]}>{plan.name}</p>
									{#if has(plan.price)}
										<p class={['compare__price', so_o?.price]}><bdi>{plan.price}</bdi></p>
										{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
									{/if}
								</th>
							{/each}
						</tr>
					</thead>
					<tbody class="compare__rows">
						{#each features as row (row.id)}
							{#if useful(row)}
								<tr class={['compare__row', !differs(row) && 'compare__row--shared']}>
									<th scope="row" class="compare__feature">
										<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
										{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
									</th>
									{#each plans as plan (plan.key)}
										{@const value = row[plan.key]}
										{@const valueNote = row[plan.key + 'Note']}
										<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
											<span class="compare__cell-plan" aria-hidden="true">{plan.name}</span>
											<span class="compare__value">
												{#if value === 'included' || value === 'excluded'}
													{@const included = value === 'included'}
													{@const label = included ? yes : no}
													{#if variant_marks === 'words'}
														<span class="compare__meaning">{label}</span>
													{:else}
														<SoIcon name={included ? 'check' : 'minus'} label={label} class={included ? 'compare__yes' : 'compare__no'} />
													{/if}
												{/if}
												{#if has(valueNote)}<span class={['compare__value-note', so_o?.value]}>{valueNote}</span>{/if}
											</span>
										</td>
									{/each}
								</tr>
							{/if}
						{/each}
					</tbody>
					{#if plans.some(linked)}
						<tfoot class="compare__foot">
							<tr class="compare__actions">
								<td class="compare__corner"></td>
								{#each plans as plan (plan.key)}
									<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__action-cell--highlight']}>
										{#if linked(plan)}
											<span class="compare__action-plan">{plan.name}</span>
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
		{/if}
	</div>
</section>

<style>
	.compare {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.compare:where(.compare--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .compare:where(:not(:has(.compare__inner > *))) {
		display: none;
	}
	.compare__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: compare-offers / inline-size;
	}
	.compare__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__eyebrow {
		color: var(--so-color-accent);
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.compare__body {
		display: flex;
		flex-direction: column;
	}

	/* The table is laid out with flex and grid rather than as a table: on a phone every row stacks, and from tablet up
	   the plans' headings share rows across the columns. Its cells start bare. The Comparison part: its variable scales
	   the features' column from tablet up. */
	.compare__table {
		width: 100%;
		--compare-feature-scale: 100;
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

	/* Each plan's heading on a hairline: the flag (the recommended plan's only), name, price and period. */
	.compare__plans {
		display: flex;
		flex-direction: column;
	}
	.compare__plan {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		font-weight: inherit;
		text-align: start;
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
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.compare__period {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__period {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/* A feature, then each plan's value under it, labelled with the plan's name. */
	.compare__row {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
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
		font-weight: var(--so-text-h3-weight);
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
		opacity: 0.84;
	}
	.compare__cell {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--so-space-xs);
		padding-block: var(--so-space-2xs);
		padding-inline: 0;
	}
	.compare__cell-plan {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__cell-plan {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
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
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.compare__value-note {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	.compare__actions {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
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
	/* On a phone the plans' names are far above, so each button carries its plan's name over it. */
	.compare__action-plan {
		margin-block-start: var(--so-space-md);
		font-weight: var(--so-text-h3-weight);
	}
	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__note {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/* From tablet, the features take three tenths of the width and the plans share the rest as columns. Each plan's
	   heading is five rows (picture, flag, name, price, period) shared across the plans, so their names and prices line up. The
	   recommended plan is shaded and edged from its heading down to its button. */
	@container compare-offers (min-width: 46rem) {
		.compare__plans,
		.compare__row,
		.compare__actions {
			display: grid;
			grid-template-columns: calc(30% * var(--compare-feature-scale) / 100);
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
		}
		.compare__plans {
			grid-template-rows: repeat(5, auto);
		}
		.compare__corner {
			display: block;
		}
		:where(.compare__plans) .compare__corner {
			grid-row: span 5;
		}
		.compare__plan {
			display: grid;
			grid-row: span 5;
			grid-template-rows: subgrid;
			padding-block: var(--so-space-lg) var(--so-space-md);
			padding-inline: var(--so-space-md);
			border-block-start: 2px solid transparent;
		}
		.compare__plan:where(.compare__plan--highlight) {
			border-block-start-color: currentColor;
			background: color-mix(in srgb, currentColor 5%, transparent);
		}
		.compare__frame {
			grid-row: 1;
			align-self: start;
		}
		.compare__flag {
			grid-row: 2;
		}
		.compare__plan-name {
			grid-row: 3;
		}
		.compare__price {
			grid-row: 4;
		}
		.compare__period {
			grid-row: 5;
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
			padding: var(--so-space-md);
		}
		.compare__cell:where(.compare__cell--highlight) {
			background: color-mix(in srgb, currentColor 5%, transparent);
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

		/* From a tablet each button sits under its plan's own column, which names it. */
		.compare__action-plan {
			display: none;
		}
		.compare__actions {
			padding-block-start: 0;
		}
		.compare__action-cell {
			min-width: 0;
			padding-inline: var(--so-space-md);
		}
		.compare__action-cell:where(.compare__action-cell--highlight) {
			background: color-mix(in srgb, currentColor 5%, transparent);
		}
		:where(.compare__action-cell) :global(.compare__action) {
			margin-block: var(--so-space-lg);
		}
	}

	/* Four plans give the features a quarter of the width, so each plan keeps room for its price. */
	@container compare-offers (min-width: 46rem) {
		:where(.compare--four-plans) .compare__plans,
		:where(.compare--four-plans) .compare__row,
		:where(.compare--four-plans) .compare__actions {
			grid-template-columns: calc(25% * var(--compare-feature-scale) / 100);
		}
	}

	/* On a tablet's narrower columns, the prices step down to the third heading's size, in the heading face, and four
	   plans keep to tighter insets. */
	@container compare-offers (46rem <= width < 64rem) {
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
			font-family: var(--so-font-display);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
		}
	}

	/* Four plans keep the third heading's size for their prices until the columns are wide enough for the second's. */
	@container compare-offers (64rem <= width < 80rem) {
		:where(.compare--four-plans) .compare__price {
			font-family: var(--so-font-display);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
		}
	}

	.compare__filter {
		position: relative;
		display: flex;
		align-items: center;
		align-self: start;
		min-height: 44px;
		max-width: 100%;
		margin-block-end: var(--so-space-md);
		gap: var(--so-space-xs);
		font-weight: var(--so-text-h3-weight);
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
		flex-shrink: 0;
		width: 1.25rem;
		height: 1.25rem;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-button);
	}
	:where(.compare__filter:not(:has(:checked))) :global(.compare__tick) {
		visibility: hidden;
	}
	:where(.compare__box) :global(.compare__tick) {
		width: 100%;
		height: 100%;
	}
	.compare__filter:where(:has(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.compare__body:has(.compare__toggle:checked)) .compare__row:where(.compare__row--shared) {
		display: none;
	}
	.compare__frame {
		position: relative;
		width: 100%;
		overflow: hidden;
		aspect-ratio: 4 / 3;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
		margin-block-end: var(--so-space-md);
	}
	:where(.compare__frame) :global(.compare__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.compare__meaning {
		font-weight: var(--so-text-h3-weight);
		max-width: 100%;
	}
	:where(.compare--marks-words) .compare__value {
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	@container compare-offers (width < 46rem) {
		/* In the stacked view each value already names its column. Keep the headings for table navigation. */
		.compare__head:where(.compare__head--names) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.compare__plan:where(:has(.compare__frame)) {
			display: grid;
			grid-template-columns: minmax(0, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-content: center;
		}
		.compare__frame {
			grid-row: 1 / span 4;
			margin: 0;
		}
		:where(.compare__plan:has(.compare__frame)) .compare__plan-name,
		:where(.compare__plan:has(.compare__frame)) .compare__flag,
		:where(.compare__plan:has(.compare__frame)) .compare__price,
		:where(.compare__plan:has(.compare__frame)) .compare__period {
			grid-column: 2;
		}
	}
	@media print {
		.compare__row {
			break-inside: avoid;
		}
	}
</style>
