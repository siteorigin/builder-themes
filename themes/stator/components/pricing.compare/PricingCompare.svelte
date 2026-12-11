<script>
	/**
	 * Pricing comparison: plans and features in aligned rows. From tablet up it is one table on a white surface, a
	 * column for each plan (the recommended one tinted and carrying the primary action), feature rows set under their
	 * group, a check, a dash or a short note in each cell. On a phone the same data is a stack of plan sections, each
	 * listing every feature with its value, so one plan reads from top to bottom instead of a squashed table. A check
	 * or a dash is an icon named for screen readers with the Included and Not included labels. The third and fourth
	 * plans each show only while they have a name.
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
	/**
	 * The feature rows under their group: a row that names a group (other than the one before) starts it, and the rows
	 * after it belong to it until another is named. Rows before any group name sit under none.
	 */
	const groups = $derived.by(() => {
		const out = [];
		for (const row of Array.isArray(features) ? features : []) {
			const label = typeof row.group === 'string' ? row.group.trim() : '';
			const last = out.at(-1);
			if (!last || (label && label !== last.label)) out.push({ label: label || '', first: row, rows: [row] });
			else last.rows.push(row);
		}
		return out;
	});
	const columns = $derived(plans.length + 1);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet cellValue(row, plan)}
	{@const value = row[plan.key]}
	{@const valueNote = row[`${plan.key}Note`]}
	{#if value === 'included'}
		<SoIcon name="check" label={has(includedLabel) ? includedLabel : 'Included'} class="compare__yes" />
	{:else if value === 'excluded'}
		<SoIcon name="minus" label={has(excludedLabel) ? excludedLabel : 'Not included'} class="compare__no" />
	{/if}
	{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
{/snippet}

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, `compare--plans-${plans.length}`, so_o?.root, className]}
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
						<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--on', so_o?.plan]}>
							{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
							{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
							{#if has(plan.price)}<p class={['compare__price', !/\p{N}/u.test(plan.price) && 'compare__price--word', so_o?.price]}>{plan.price}</p>{/if}
							{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			{#each groups as group, g (g)}
				<tbody>
					{#if has(group.label)}
						<tr class="compare__group">
							<th scope="rowgroup" colspan={columns} class="compare__group-name"><span data-so-text={so_text?.('features.group', group.first.id)}>{group.label}</span></th>
						</tr>
					{/if}
					{#each group.rows as row (row.id)}
						<tr class="compare__row">
							<th scope="row" class="compare__feature">
								<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
								{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
							</th>
							{#each plans as plan (plan.key)}
								<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--on', so_o?.cell]}>
									{@render cellValue(row, plan)}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			{/each}
			{#if actions}
				<tfoot>
					<tr class="compare__actions">
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--on']}>
								{#if has(plan.actionLabel)}
									<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</td>
						{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
		<!-- The phone's way of reading the same comparison: one section for each plan, every feature under it. -->
		<div class="compare__stack">
			{#each plans as plan (plan.key)}
				<section class={['compare__sheet', plan.key === variant_highlight && 'compare__sheet--on']} aria-label={plan.name}>
					<header class="compare__sheet-head">
						{#if plan.key === variant_highlight && has(highlightLabel)}<p class="compare__flag">{highlightLabel}</p>{/if}
						{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
						{#if has(plan.price)}<p class={['compare__price', !/\p{N}/u.test(plan.price) && 'compare__price--word', so_o?.price]}>{plan.price}</p>{/if}
						{#if has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
					</header>
					{#if has(plan.actionLabel)}
						<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
					{/if}
					<div class="compare__sheet-body">
						{#each groups as group, g (g)}
							{#if has(group.label)}<p class="compare__sheet-group">{group.label}</p>{/if}
							<ul class="compare__sheet-list">
								{#each group.rows as row (row.id)}
									<li class={['compare__sheet-row', row[plan.key] === 'excluded' && 'compare__sheet-row--off']}>
										<span class={['compare__sheet-feature', so_o?.feature]}>{row.feature}{#if has(row.detail)}<span class="compare__detail compare__detail--sheet">{row.detail}</span>{/if}</span>
										<span class="compare__sheet-value">{@render cellValue(row, plan)}</span>
									</li>
								{/each}
							</ul>
						{/each}
					</div>
				</section>
			{/each}
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	/* The tone sets the ground and the few colours the rest reads. The frame is the surface the comparison sits on. */
	:where(.compare--tone-default) {
		--compare-muted: var(--so-color-muted);
		--compare-frame: var(--so-color-surface);
		--compare-line: var(--so-color-border);
		--compare-soft: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-surface));
		--compare-on: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		--compare-label: var(--so-color-brand);
		--compare-yes: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		--compare-muted: var(--so-color-muted);
		--compare-frame: var(--so-color-surface);
		--compare-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--compare-soft: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-surface));
		--compare-on: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		--compare-label: var(--so-color-brand);
		--compare-yes: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		--compare-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--compare-frame: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--compare-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--compare-soft: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--compare-on: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--compare-label: var(--so-color-accent);
		--compare-yes: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.compare__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.compare__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-muted);
	}
	.compare__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.compare__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--compare-muted);
	}

	/* One mono label for the recommended plan, in the table's header and the phone's sheet alike. */
	.compare__flag {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-label);
	}
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.85);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
	}
	.compare__price--word {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.compare__period {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-muted);
	}

	/* The table, from tablet up: one surface, hairline rows, the recommended column tinted top to bottom. */
	.compare__table {
		display: none;
		width: 100%;
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 0;
		overflow: clip;
		border: 1px solid var(--compare-line);
		border-radius: var(--so-radius-lg);
		background: var(--compare-frame);
	}
	.compare__corner { width: 30%; }
	.compare__plan, .compare__group-name, .compare__feature, .compare__cell, .compare__action-cell { text-align: start; vertical-align: top; font-weight: inherit; }
	/* Names and prices share a baseline whether or not a plan carries the label above its name. */
	.compare__plan { vertical-align: bottom; }
	.compare__plan {
		position: sticky;
		inset-block-start: var(--so-header-offset, 0px);
		z-index: 2;
		padding: var(--so-space-lg) var(--so-space-md);
		border-block-end: 1px solid var(--compare-line);
		background: var(--compare-frame);
	}
	.compare__corner { background: var(--compare-frame); }
	.compare__corner:where(thead *) { border-block-end: 1px solid var(--compare-line); }
	.compare__plan--on, .compare__cell--on { background: var(--compare-on); }

	.compare__group-name {
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-muted);
		background: var(--compare-soft);
	}
	.compare__feature, .compare__cell {
		padding: var(--so-space-md);
		border-block-start: 1px solid var(--compare-line);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* design-lint-allow literal-font-weight: row labels one step above the muted detail, between body 400 and headings 600 */
	.compare__feature-name { font-weight: 500; }
	.compare__detail {
		margin-block-start: var(--so-space-2xs);
		color: var(--compare-muted);
	}
	.compare__cell { font-variant-numeric: tabular-nums; }
	.compare__value-note { color: var(--compare-muted); }
	:where(.compare__cell, .compare__sheet-value) :global(.compare__yes) { color: var(--compare-yes); }
	/* The dash is the answer for an excluded row, so it keeps the muted ink's full contrast (WCAG 1.4.11). */
	:where(.compare__cell, .compare__sheet-value) :global(.compare__no) { color: var(--compare-muted); }
	/* On a phone each plan is its own sheet, and the row's definition goes with it. */
	.compare__detail--sheet { display: block; }
	/* A check with a note beside it keeps them on one line. */
	.compare__value-note:where(svg + *) { margin-inline-start: var(--so-space-xs); }
	.compare__row:where(:first-child) > * { border-block-start: 0; }
	.compare__action-cell { padding: var(--so-space-lg) var(--so-space-md); border-block-start: 1px solid var(--compare-line); }
	.compare__corner:where(tfoot *) { border-block-start: 1px solid var(--compare-line); }
	:where(.compare__action-cell) :global(.compare__action) { width: 100%; }

	/* The phone: a sheet for each plan, name and price, one action, then every feature in order. */
	.compare__stack { display: grid; gap: var(--so-space-md); }
	.compare__sheet {
		display: grid;
		gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border: 1px solid var(--compare-line);
		border-radius: var(--so-radius-lg);
		background: var(--compare-frame);
	}
	.compare__sheet--on {
		background: var(--compare-on);
		box-shadow: var(--so-shadow-md);
	}
	:where(.compare--tone-inverse) .compare__sheet--on { box-shadow: none; }
	:where(.compare__sheet) :global(.compare__action) { width: 100%; }
	.compare__sheet-body { display: grid; }
	.compare__sheet-group {
		margin-block: var(--so-space-md) var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-muted);
	}
	.compare__sheet-group:where(:first-child) { margin-block-start: 0; }
	.compare__sheet-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-xs);
		border-block-end: 1px solid var(--compare-line);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.compare__sheet-row:where(:last-child) { border-block-end: 0; }
	.compare__sheet-feature:where(.compare__sheet-row--off *) { color: var(--compare-muted); }
	.compare__sheet-value { display: inline-flex; align-items: center; gap: var(--so-space-xs); justify-self: end; text-align: end; }

	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-muted);
	}

	/* Tablet: the sheets sit side by side; the table starts here unless four plans would be too narrow in it. */
	@media (min-width: 768px) {
		.compare__stack { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
		.compare__table:where(:not(.compare--plans-4 *)) { display: table; }
		.compare__stack:where(:not(.compare--plans-4 *)) { display: none; }
	}
	@media (min-width: 1024px) {
		.compare__table { display: table; }
		.compare__stack { display: none; }
	}
	@media print {
		.compare__table { display: table; }
		.compare__stack { display: none; }
	}
</style>
