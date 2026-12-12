<script>
	/**
	 * Broadsheet's rates compared as a plain table: the plans' names in the headline face with their prices at heading
	 * size over the columns, a full-ink line under them, then the features in rows parted by hairlines, with a check, a
	 * dash or a short note under each plan (REVIEW.md D48). Groups of features are marked by extra space and a
	 * small-capitals label. Under the last line the note stands at the start edge with the plans' buttons beside it. The
	 * recommended plan is named in red under it and its button is filled; its column is not shaded or boxed.
	 *
	 * A feature whose every plan is "Note only" with no note is a group's label: it heads the features under it, in a
	 * row group of its own. On a phone each feature stacks its plans' values under it, each named by its plan.
	 *
	 * The first two plans always show, named "First plan" and "Second plan" until they are given names, in the column
	 * header and beside each value alike; the third and fourth each show only while they have a name. A check or a dash is an icon named for screen
	 * readers with the Included and Not included labels.
	 */
	import { has, itemKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What each subscription brings',
		headingLevel = 'h2',
		lead = 'Every subscription includes the online archive.',
		planOne = { name: 'Online', price: '$6', period: 'a month', actionLabel: 'Subscribe online', actionLink: { type: 'email', target: 'hello@example.com' } },
		planTwo = { name: 'Print and online', price: '$80', period: 'a year', actionLabel: 'Subscribe in print', actionLink: { type: 'email', target: 'hello@example.com' } },
		planThree = { name: 'Gift', price: '$80', period: 'for one year', actionLabel: 'Give a year', actionLink: { type: 'email', target: 'hello@example.com' } },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Prices are in US dollars. An online subscription can be cancelled any month; print is refunded for any issue not yet posted.',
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
	/** Ids for the table's headers, so each value names its plan, its feature and its group wherever the cells stack. */
	const uid = $props.id();
	const planId = (plan) => `${uid}-plan-${plan.key}`;
	const featureId = (row) => `${uid}-feature-${itemKey(row.id)}`;
	const cellHeaders = (plan, row, group) => [planId(plan), featureId(row), group.label && featureId(group.label)].filter(Boolean).join(' ');
	/** The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). */
	const plans = $derived(
		[
			{ ...planOne, name: has(planOne?.name) ? planOne.name : 'First plan', key: 'one' },
			{ ...planTwo, name: has(planTwo?.name) ? planTwo.name : 'Second plan', key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const actions = $derived(plans.some((plan) => has(plan.actionLabel)));
	/** A feature with nothing under any plan (every one "Note only", with no note) labels the group of features under it. */
	const isLabel = (row) => plans.every((plan) => row?.[plan.key] === 'text' && !has(row?.[`${plan.key}Note`]));
	/** The features in their groups: those before the first label form a group without one. */
	const groups = $derived.by(() => {
		const list = [];
		for (const row of Array.isArray(features) ? features : []) {
			if (isLabel(row)) list.push({ id: row.id, label: row, rows: [] });
			else {
				if (!list.length) list.push({ id: '', label: null, rows: [] });
				list[list.length - 1].rows.push(row);
			}
		}
		return list;
	});
</script>

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, plans.length > 3 && 'compare--four-plans', plans.length < 4 && 'compare--side-by-side', plans.length === 3 && 'compare--three-plans', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="compare__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="compare__body">
			<table class="compare__table" role="table">
				<thead class="compare__head" role="rowgroup">
					<tr class={['compare__plans', so_o?.plans]} role="row">
						<td class="compare__corner" role="cell"></td>
						{#each plans as plan (plan.key)}
							{@const highlighted = plan.key === variant_highlight}
							<th scope="col" role="columnheader" id={planId(plan)} class={['compare__plan', highlighted && 'compare__plan--highlight', so_o?.planHeader]}>
								{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
								{#if has(plan.price) || has(plan.period)}
									<p class="compare__price-row">
										{#if has(plan.price)}<span class={['compare__price', so_o?.price]}>{plan.price}</span>{/if}
										{#if has(plan.period)}<span class="compare__period">{plan.period}</span>{/if}
									</p>
								{/if}
								{#if highlighted && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				{#each groups as group (group.id)}
					<tbody class={['compare__group', group.label && 'compare__group--labelled']} role="rowgroup">
						{#if group.label}
							<tr class="compare__group-row" role="row">
								<th scope="rowgroup" role="rowheader" id={featureId(group.label)} colspan={plans.length + 1} class="compare__group-head">
									<p data-so-text={so_text?.('features.feature', group.label.id)} class={['compare__group-label', so_o?.feature]}>{group.label.feature}</p>
									{#if has(group.label.detail)}<p data-so-text={so_text?.('features.detail', group.label.id)} class="compare__detail">{group.label.detail}</p>{/if}
								</th>
							</tr>
						{/if}
						{#each group.rows as row (row.id)}
							<tr class="compare__row" role="row">
								<th scope="row" role="rowheader" id={featureId(row)} class="compare__feature">
									<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature]}>{row.feature}</p>
									{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
								</th>
								{#each plans as plan (plan.key)}
									{@const value = row[plan.key]}
									{@const valueNote = row[`${plan.key}Note`]}
									<td class="compare__cell" role="cell" headers={cellHeaders(plan, row, group)}>
										<!-- The plan's name labels the value where the columns stack, and is read with it at every width, so a check
										     is always "Online, Included"; from tablet the column header shows it instead. -->
										<span class="compare__cell-plan">{plan.name}</span>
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
						{/each}
					</tbody>
				{/each}
				{#if actions}
					<tfoot class="compare__foot" role="rowgroup">
						<tr class="compare__actions" role="row">
							<td class={['compare__corner', has(note) && 'compare__corner--note']} role="cell">
								{#if has(note)}<p data-so-text={so_text?.('note')} class="compare__note">{note}</p>{/if}
							</td>
							{#each plans as plan (plan.key)}
								<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__action-cell--highlight']} role="cell" headers={planId(plan)}>
									{#if has(plan.actionLabel)}
										<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
									{/if}
								</td>
							{/each}
						</tr>
					</tfoot>
				{/if}
			</table>
			{#if has(note) && !actions}<p data-so-text={so_text?.('note')} class="compare__note">{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	.compare {
		align-content: center;
		--compare-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.compare:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.compare__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.compare__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.compare__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.compare__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The body measures its own width for the phone layout below, in the small style's characters. */
	.compare__body {
		min-width: 0;
		container: compare-body / inline-size;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}
	/* Laid out as blocks on a phone, where each feature stacks its plans' values; a real table's columns from tablet. */
	.compare__table {
		display: block;
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
	}
	.compare__head,
	.compare__group,
	.compare__foot,
	.compare__plans {
		display: block;
	}
	.compare__corner {
		display: none;
		padding: 0;
	}

	/* The plans' heads: on a phone one under another, closed by a full-ink line. */
	.compare__head {
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid currentColor;
	}
	/* On a phone each plan's head is one compact line, the name at the start and the price at the end, with its
	 * terms wrapping beneath. */
	.compare__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		padding-inline: 0;
		font-weight: inherit;
		text-align: start;
		vertical-align: bottom;
	}
	/* The label stands after the name in the kicker's red capitals, never over it (REVIEW.md D46): on a phone on the line under the
	 * name, from tablet under the price and its terms, so the plans' names and prices stay level. */
	.compare__flag {
		grid-column: 1 / -1;
		order: 1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__eyebrow,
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
		text-wrap: balance;
	}
	.compare__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	/* On a phone, where the plans' heads stack, the price is the second heading's face at the third heading's size;
	 * from tablet, the second heading's size too (from desktop with four plans). */
	.compare__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.compare__period,
	.compare__detail,
	.compare__cell-plan,
	.compare__value,
	.compare__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.compare__period,
	.compare__detail,
	.compare__cell-plan,
	.compare__note {
		color: var(--so-color-muted);
	}
	/* On a phone the price joins its plan's line, and the terms wrap beneath it on the end edge. */
	.compare__price-row:where(.compare__plan > *) {
		display: contents;
	}
	.compare__period:where(.compare__plan *) {
		grid-column: 1 / -1;
		order: 2;
		justify-self: end;
		text-align: end;
	}
	/* The recommended plan's label shares the line of the price's terms, so the terms stay under their price. */
	@media (max-width: 767.98px) {
		.compare__plan:where(:has(> .compare__flag)) {
			grid-template-columns: minmax(0, 1fr) fit-content(50%);
		}
		.compare__flag {
			grid-column: 1;
		}
		.compare__price:where(.compare__plan *) {
			justify-self: end;
		}
		.compare__period:where(.compare__plan:has(> .compare__flag) *) {
			grid-column: 2;
		}
	}

	/* A group's label: extra space above it and the small capitals, with no line between it and its first row. */
	.compare__group-row {
		display: block;
	}
	.compare__group-head {
		display: block;
		padding-block: var(--so-space-xl) var(--so-space-xs);
		padding-inline: 0;
		font-weight: inherit;
		text-align: start;
	}
	.compare__group-head:where(.compare__group:first-of-type *) {
		padding-block-start: var(--so-space-lg);
	}
	.compare__group-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* A feature, then each plan's value under it, named by the plan, over a hairline (REVIEW.md D48). */
	.compare__row {
		display: block;
		padding-block: var(--so-space-sm);
		border-block-end: var(--compare-rule);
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
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.compare__cell {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		column-gap: var(--so-space-sm);
		padding: 0;
		vertical-align: top;
	}
	.compare__value {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	/* A check in the ink, a dash in the muted tone, each a line of text tall. */
	:where(.compare__value) :global(.compare__yes) {
		height: 1lh;
	}
	:where(.compare__value) :global(.compare__no) {
		height: 1lh;
		color: var(--so-color-muted);
	}
	.compare__value-note {
		min-width: 0;
	}

	/* Under the last line, the buttons; on a phone the note follows them. */
	.compare__foot {
		padding-block-start: var(--so-space-lg);
	}
	.compare__actions {
		display: flex;
		flex-direction: column;
	}
	.compare__corner:where(.compare__corner--note) {
		display: block;
		order: 1;
	}
	.compare__action-cell {
		display: block;
		padding: 0;
	}
	:where(.compare__action-cell) :global(.compare__action) {
		width: 100%;
		margin-block-start: var(--so-space-sm);
	}
	/* The note is the table's small print: from tablet in the column of the features' names, beside the buttons; as wide as
	 * the table where there are none (REVIEW.md D48). */
	.compare__note {
		margin-block-start: var(--so-space-lg);
		font-style: italic;
		text-wrap: pretty;
	}
	:where(.compare--tone-inverse) .compare__period,
	:where(.compare--tone-inverse) .compare__detail,
	:where(.compare--tone-inverse) .compare__cell-plan,
	:where(.compare--tone-inverse) .compare__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.compare--tone-inverse .compare__value) :global(.compare__no) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet, a table: the features take a third of the width (a quarter with four plans) and the plans share the
	 * rest. */
	/* On a phone with two or three plans, where each plan's track has room for twelve characters of the small style,
	 * a feature's values sit side by side under its name, each over its plan's name; four plans, or less room, keep
	 * the stack. */
	@media (max-width: 767.98px) {
		@container compare-body (min-width: 25ch) {
			.compare__row:where(.compare--side-by-side:not(.compare--three-plans) *) {
				display: grid;
				grid-template-columns: repeat(2, minmax(0, 1fr));
				column-gap: var(--so-space-xs);
			}
		}
		@container compare-body (min-width: 38ch) {
			.compare__row:where(.compare--three-plans *) {
				display: grid;
				grid-template-columns: repeat(3, minmax(0, 1fr));
				column-gap: var(--so-space-xs);
			}
		}
		.compare__feature:where(.compare--side-by-side *) {
			grid-column: 1 / -1;
		}
	}
	@container compare-body (min-width: 25ch) {
		@media (max-width: 767.98px) {
			.compare__cell:where(.compare--side-by-side:not(.compare--three-plans) *) {
				grid-template-columns: minmax(0, 1fr);
			}
		}
	}
	@container compare-body (min-width: 38ch) {
		@media (max-width: 767.98px) {
			.compare__cell:where(.compare--three-plans *) {
				grid-template-columns: minmax(0, 1fr);
			}
		}
	}

	@media (min-width: 768px) {
		.compare__inner {
			row-gap: var(--so-space-2xl);
		}
		.compare__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.compare__lead {
			text-wrap: balance;
		}
		.compare__table {
			display: table;
			table-layout: fixed;
		}
		.compare__head {
			display: table-header-group;
			padding: 0;
			border: 0;
		}
		.compare__group {
			display: table-row-group;
			padding: 0;
		}
		.compare__foot {
			display: table-footer-group;
			padding: 0;
		}
		.compare__plans,
		.compare__row,
		.compare__group-row,
		.compare__actions {
			display: table-row;
		}
		/* The cells draw the lines, each once, so the last is no darker than the rest. */
		.compare__corner:where(.compare__plans > *),
		.compare__plan {
			border-block-end: 1px solid currentColor;
		}
		.compare__row {
			border: 0;
		}
		.compare__feature,
		.compare__cell {
			border-block-end: var(--compare-rule);
		}
		.compare__corner {
			display: table-cell;
			width: 34%;
		}
		.compare__corner:where(.compare__corner--note) {
			display: table-cell;
			padding-block-start: var(--so-space-lg);
			padding-inline-end: var(--so-space-lg);
			vertical-align: top;
		}
		.compare__note:where(.compare__corner > *) {
			margin-block-start: 0;
			text-wrap: balance;
		}
		:where(.compare--four-plans) .compare__corner {
			width: 28%;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			display: table-cell;
			padding-inline: var(--so-space-md);
		}
		.compare__plan {
			padding-block: 0 var(--so-space-md);
		}
		/* The other plans keep one line free where the recommended plan has its label, so prices stay level. */
		.compare__plan:where(.compare__plans:has(.compare__flag) > :not(.compare__plan--highlight))::after {
			content: '';
			display: block;
			block-size: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height));
		}
		.compare__price-row:where(.compare__plan > *) {
			display: flex;
		}
		.compare__period:where(.compare__plan *) {
			text-align: start;
		}
		.compare__price:where(:not(.compare--four-plans *)) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
		.compare__group-head {
			display: table-cell;
		}
		.compare__feature {
			display: table-cell;
			margin: 0;
			padding-block: var(--so-space-sm);
			padding-inline-end: var(--so-space-lg);
		}
		.compare__cell {
			padding-block: var(--so-space-sm);
		}
		/* A check or a note is level with the first line of its feature's name, which is set larger. */
		.compare__value {
			margin-block-start: calc((var(--so-text-body-size) * var(--so-text-body-line-height) - var(--so-text-small-size) * var(--so-text-small-line-height)) / 2);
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
		.compare__action-cell {
			padding-block-start: var(--so-space-lg);
			vertical-align: top;
		}
		:where(.compare__action-cell) :global(.compare__action) {
			margin-block-start: 0;
		}
	}

	/* On a tablet the plans' cells take tight insets, so each column keeps room for its name and its button's words;
	 * four plans keep their prices at the third heading's size, and their buttons a narrower inset. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.compare__corner:where(.compare--four-plans *) {
			width: 21%;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-xs);
		}
		/* Room for "Recommended" on one line. */
		.compare__plan:where(.compare--four-plans *) {
			padding-inline-end: 0;
		}
		.compare__action-cell:where(.compare--four-plans *) :global(:where(.compare__action)) {
			padding-inline: 0.6em;
		}
		/* Every period takes its own line under the amount, so the amounts share one baseline. */
		.compare__period {
			flex-basis: 100%;
		}
	}
	@media (min-width: 1024px) {
		.compare__price:where(.compare--four-plans *) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
	}

	@media (min-width: 1024px) {
		:where(.compare__action-cell) :global(.compare__action) {
			width: auto;
		}
	}

	/* Printed, a feature stays whole with its values. */
	@media print {
		.compare__row {
			break-inside: avoid;
		}
	}
</style>
