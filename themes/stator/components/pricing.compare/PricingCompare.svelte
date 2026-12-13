<script>
	/**
	 * Pricing comparison: plans and features in aligned rows, one table at every width. From tablet up it is a table on
	 * a white surface: a column for each plan (the recommended one carrying the label and a faint ink tint), feature
	 * rows under their group, a check, a dash or a short note in each cell, the plan names held at the top while the
	 * rows scroll. On a phone the same table reads feature first: each feature's name across the width, its value for
	 * every plan in aligned columns under it, and the row of plan names pinned above, so no answer is a scroll away
	 * from the next plan's. The table's elements carry their roles explicitly, so that layout keeps them a table for
	 * screen readers. A plan's price and period are optional: on a page whose plan cards already show the prices, leave
	 * them empty and the header is names alone, so the page never shows two prices for one plan. The actions repeat the
	 * plans' own links at the foot in the secondary style; the plan cards keep the one filled button. A check or a dash
	 * is an icon named for screen readers with the Included and Not included labels. The third and fourth plans each
	 * show only while they have a name.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Compare plans',
		heading = 'Every plan, feature by feature',
		headingLevel = 'h2',
		lead = 'See which plans include reviews, reporting and controls for your workspace.',
		planOne = { name: 'Plan one', price: '$20', period: 'per month', actionLabel: '', actionLink: null },
		planTwo = { name: 'Plan two', price: '$40', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Plan three', price: 'Custom', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Sample prices in US dollars, before tax.',
		pinPlans = true,
		tableLabel = 'Plans compared',
		variant_details = 'full',
		variant_tone = 'default',
		variant_highlight = 'two',
		so_text,
		so_editing = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note) and the
	 * property it comes from (`planOne`), which names its fields for the editor.
	 */
	const plans = $derived(
		[
			{ ...planOne, key: 'one', prop: 'planOne' },
			{ ...planTwo, key: 'two', prop: 'planTwo' },
			has(planThree?.name) && { ...planThree, key: 'three', prop: 'planThree' },
			has(planFour?.name) && { ...planFour, key: 'four', prop: 'planFour' }
		].filter(Boolean)
	);
	const linked = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink));
	const actions = $derived(plans.some(linked));
	const prices = $derived(variant_details === 'full');
	/** Whether one of the plans shown carries the recommended label, so every header keeps a line for it. */
	const recommended = $derived(plans.find((plan) => plan.key === variant_highlight));
	const flagged = $derived(has(highlightLabel) && has(recommended?.name));

	// A tall sticky header can cover the very rows it is meant to help read, particularly at higher zoom.
	let head = $state();
	let tall = $state(false);
	$effect(() => {
		if (!head || !pinPlans) return;
		const measure = () => { tall = head.getBoundingClientRect().height > window.innerHeight * 0.4; };
		const watch = new ResizeObserver(measure);
		watch.observe(head);
		window.addEventListener('resize', measure);
		measure();
		return () => {
			watch.disconnect();
			window.removeEventListener('resize', measure);
		};
	});
	/**
	 * The feature rows under their group: a row that names a group (other than the one before) starts it, and the rows
	 * after it belong to it until another is named. Rows before any group name sit under none.
	 */
	const groups = $derived.by(() => {
		const out = [];
		for (const row of Array.isArray(features) ? features : []) {
			if (!has(row.feature) && !has(row.detail) && !so_editing) continue;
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
	{#if has(valueNote)}<span data-so-text={so_text?.(`features.${plan.key}Note`, row.id)} class="compare__value-note">{valueNote}</span>{/if}
{/snippet}

<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, `compare--plans-${plans.length}`, (!pinPlans || tall) && 'compare--flow', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style="--compare-plans: {plans.length}"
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
		<table class="compare__table" role="table" aria-label={has(heading) ? heading : has(tableLabel) ? tableLabel : 'Plans compared'}>
			{#if flagged}
				<!-- At narrow widths give the label a full line. Its accessible copy stays in the column heading. -->
				<caption class="compare__recommendation" aria-hidden="true">
					<span data-so-text={so_text?.('highlightLabel')}>{highlightLabel}</span>
					<span> · </span>
					<bdi data-so-text={so_text?.(`${recommended.prop}.name`)}>{recommended.name}</bdi>
				</caption>
			{/if}
			<thead class="compare__head" role="rowgroup" bind:this={head}>
				<tr class={['compare__plans', so_o?.plans]} role="row">
					<td class="compare__corner" role="cell"></td>
					{#each plans as plan (plan.key)}
						{@const on = plan.key === variant_highlight}
						<th scope="col" role="columnheader" class={['compare__plan', on && 'compare__plan--on', so_o?.plan]}>
							{#if on && flagged}<span data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</span>
							{:else if flagged}<span class="compare__flag compare__flag--space" aria-hidden="true"></span>{/if}
							<span data-so-text={so_text?.(`${plan.prop}.name`)} class={['compare__plan-name', so_o?.planName]}>{plan.name}</span>
							{#if prices && has(plan.price)}<span dir="auto" data-so-text={so_text?.(`${plan.prop}.price`)} class={['compare__price', !/\p{N}/u.test(plan.price) && 'compare__price--word', so_o?.price]}>{plan.price}</span>{/if}
							{#if prices && has(plan.period)}<span data-so-text={so_text?.(`${plan.prop}.period`)} class={['compare__period', so_o?.period]}>{plan.period}</span>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			{#each groups as group, g (g)}
				<tbody class="compare__body" role="rowgroup">
					{#if has(group.label)}
						<tr class="compare__group" role="row">
							<th scope="rowgroup" role="rowheader" colspan={columns} class={['compare__group-name', so_o?.groupHeading]}><span data-so-text={so_text?.('features.group', group.first.id)}>{group.label}</span></th>
						</tr>
					{/if}
					{#each group.rows as row (row.id)}
						<tr class="compare__row" role="row">
							<th scope="row" role="rowheader" class="compare__feature">
								<span data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature]}>{row.feature}</span>
								{#if has(row.detail)}<span data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail]}>{row.detail}</span>{/if}
							</th>
							{#each plans as plan (plan.key)}
								<td role="cell" class={['compare__cell', plan.key === variant_highlight && 'compare__cell--on', row[plan.key] === 'excluded' && 'compare__cell--off', so_o?.cell]}>
									{@render cellValue(row, plan)}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			{/each}
			{#if actions}
				<tfoot class="compare__foot" role="rowgroup">
					<tr class="compare__actions" role="row">
						<td class="compare__corner" role="cell"></td>
						{#each plans as plan (plan.key)}
							<td role="cell" class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--on']}>
								{#if linked(plan)}
									<!-- On a phone the actions stack under one another, so each says which plan it is for. -->
									<span data-so-text={so_text?.(`${plan.prop}.name`)} class="compare__action-plan">{plan.name}</span>
									<SoLink data-so-text={so_text?.(`${plan.prop}.actionLabel`)} link={plan.actionLink} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
	 * The tone sets the ground and the few colours the rest reads. The frame is the surface the comparison sits on; the
	 * recommended column is marked with a faint ink tint (brand blue stays for actions), and checks are ink.
	 */
	:where(.compare--tone-default) {
		--compare-muted: var(--so-color-muted);
		--compare-frame: var(--so-color-surface);
		--compare-line: var(--so-color-border);
		--compare-soft: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-surface));
		--compare-on: color-mix(in srgb, var(--so-color-stage-soft, var(--so-color-surface-alt)) 60%, var(--so-color-surface));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		--compare-muted: var(--so-color-muted);
		--compare-frame: var(--so-color-surface);
		--compare-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--compare-soft: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-surface));
		--compare-on: color-mix(in srgb, var(--so-color-stage-soft, var(--so-color-surface-alt)) 60%, var(--so-color-surface));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		--compare-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--compare-frame: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--compare-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--compare-soft: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--compare-on: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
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
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--compare-muted);
	}

	/*
	 * The table on a phone (and a tablet with four plans): every row is a grid of one column per plan. A feature's name
	 * spans the row and its values sit under it, one per plan, under the pinned row of plan names.
	 */
	.compare__table {
		display: block;
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		/* Clip, not hidden: it rounds the corners without making a scroller, so the pinned header still sticks. */
		overflow: clip;
		border: 1px solid var(--compare-line);
		border-radius: var(--so-radius-lg);
		background: var(--compare-frame);
	}
	.compare__recommendation {
		display: none;
		padding: var(--so-space-xs) var(--so-space-md);
		background: var(--compare-on);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-align: start;
	}
	:where(.compare--flow) { --compare-pin: static; }
	.compare__head, .compare__body, .compare__foot { display: block; }
	.compare__plans, .compare__group, .compare__row, .compare__actions {
		display: grid;
		grid-template-columns: repeat(var(--compare-plans, 3), minmax(0, 1fr));
		column-gap: var(--so-space-md);
		padding-inline: var(--so-space-md);
	}
	/* The empty corner over the feature names stays in the table for screen readers, out of the phone's grid. */
	.compare__corner {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.compare__head {
		position: var(--compare-pin, sticky);
		inset-block-start: var(--so-header-offset, 0px);
		z-index: 2;
		border-block-end: 1px solid var(--compare-line);
		background: var(--compare-frame);
	}
	.compare__plans { padding-block: var(--so-space-md); }
	.compare__plan, .compare__group-name, .compare__feature, .compare__cell, .compare__action-cell { text-align: start; vertical-align: top; font-weight: inherit; }
	/* Line prices up below the longest name. An empty row takes no space. */
	.compare__plan {
		display: grid;
		grid-row: 1 / span 4;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.compare__plan-name { grid-row: 2; }
	.compare__price { grid-row: 3; overflow-wrap: anywhere; }
	.compare__period { grid-row: 4; }

	/* The label for the recommended plan, ink like any static label; the other plans keep its line empty. */
	.compare__flag {
		display: block;
		min-height: 1lh;
		margin-block-end: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.compare__flag--space::before { content: '\00a0'; }
	/* Four plans on a phone leave no column wide enough for the label: it stays for screen readers, and the
	   caption names the plan where the row is too narrow. */
	.compare__flag:where(.compare--plans-4 *) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	/* Name, price and terms each take a line of their own, in the phone's grid and in a table cell alike. */
	.compare__plan-name, .compare__price, .compare__period { display: block; }
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	.compare__price {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
	}
	.compare__price--word { font-size: var(--so-text-body-size); }
	.compare__period {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-muted);
	}

	.compare__group-name {
		grid-column: 1 / -1;
		margin-inline: calc(var(--so-space-md) * -1);
		/* An even band: the label centred in its fill, not sitting on the hairline under it. */
		padding: var(--so-space-xs) var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-muted);
		background: var(--compare-soft);
	}
	/* A later group's band is closed above too, so the recommended column's tint stops on a line, not on the band. */
	.compare__group-name:where(.compare__body + .compare__body *) { border-block-start: 1px solid var(--compare-line); }
	.compare__row { padding-block: var(--so-space-md); border-block-start: 1px solid var(--compare-line); }
	.compare__row:where(:first-child) { border-block-start: 0; }
	.compare__feature {
		grid-column: 1 / -1;
		display: grid;
		gap: var(--so-space-2xs);
		margin-block-end: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.compare__feature-name { font-weight: var(--so-text-eyebrow-weight); }
	.compare__detail { color: var(--compare-muted); }
	.compare__cell {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-2xs);
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.compare__value-note { color: var(--compare-muted); }
	/* The recommended plan's values keep its column's tint on a phone too, a faint block in each row, so the plan a
	   value belongs to is still plain once its name has scrolled under the pinned row. */
	.compare__cell--on:where(.compare__cell, .compare__plan) {
		margin-inline: calc(var(--so-space-xs) * -1);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--compare-on);
	}
	.compare__plan--on {
		margin: calc(var(--so-space-2xs) * -1) calc(var(--so-space-xs) * -1);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--compare-on);
	}
	:where(.compare__cell) :global(.compare__yes) { color: currentColor; }
	/* The dash is the answer for an excluded row, so it keeps the muted ink's full contrast (WCAG 1.4.11). */
	:where(.compare__cell) :global(.compare__no) { color: var(--compare-muted); }

	/* The actions on a phone: one under another at full width, each named for its plan. */
	.compare__actions {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--compare-line);
	}
	.compare__action-cell { display: grid; gap: var(--so-space-2xs); }
	.compare__action-cell:where(:empty) { display: none; }
	.compare__action-plan {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-muted);
	}
	:where(.compare__action-cell) :global(.compare__action) { width: 100%; }
	/* In a table column the buttons keep their words on one line: less inset, the cell's width to spend. */
	@media (min-width: 768px) {
		:where(.compare__action-cell) :global(.compare__action) { padding-inline: var(--so-space-xs); }
	}

	.compare__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-muted);
	}

	/* Four columns below desktop (after the base rules, which weigh the same): a narrower gap and the small size, so a plan's name keeps its word. */
	@media (max-width: 1023.98px) {
		:where(.compare--plans-4) :is(.compare__plans, .compare__row) { column-gap: var(--so-space-xs); padding-inline: var(--so-space-xs); }
		:where(.compare--plans-4) .compare__recommendation { display: block; }
		:where(.compare--plans-4) .compare__plan-name { font-size: var(--so-text-small-size); }
		:where(.compare--plans-4) .compare__price { font-size: var(--so-text-body-size); }
		/* The recommended tint reaches half into the narrower gap, so it never touches a neighbour's value. */
		:where(.compare--plans-4) :is(.compare__cell--on, .compare__plan--on) {
			margin-inline: calc(var(--so-space-2xs) * -1);
			padding-inline: var(--so-space-2xs);
		}
	}

	/*
	 * From tablet up (from desktop with four plans): a real table. The feature names take the first column, each plan a
	 * column of its own, the recommended column tinted top to bottom, the plan names held at the top of the screen.
	 */
	@media (min-width: 768px) {
		.compare__table:where(:not(.compare--plans-4 *)) { display: table; table-layout: fixed; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__head) { display: table-header-group; position: static; border: 0; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__body) { display: table-row-group; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__foot) { display: table-footer-group; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__plans, .compare__group, .compare__row, .compare__actions) { display: table-row; padding: 0; border: 0; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__corner) { position: static; width: 30%; height: auto; overflow: visible; clip-path: none; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__plan, .compare__feature, .compare__cell, .compare__action-cell, .compare__group-name) { display: table-cell; margin: 0; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__plan) {
			position: var(--compare-pin, sticky);
			inset-block-start: var(--so-header-offset, 0px);
			z-index: 2;
			padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
			border-block-end: 1px solid var(--compare-line);
			background: var(--compare-frame);
		}
		:where(.compare:not(.compare--plans-4)) :is(.compare__corner):where(thead *) { position: var(--compare-pin, sticky); inset-block-start: var(--so-header-offset, 0px); z-index: 2; border-block-end: 1px solid var(--compare-line); background: var(--compare-frame); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__plan-name) { font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__feature, .compare__cell) { padding: var(--so-space-md); border-block-start: 1px solid var(--compare-line); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__row:where(:first-child) > *) { border-block-start: 0; }
		:where(.compare:not(.compare--plans-4)) :is(.compare__detail) { display: block; margin-block-start: var(--so-space-2xs); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__group-name) { padding: var(--so-space-xs) var(--so-space-md); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__plan--on, .compare__cell--on) { margin: 0; border-radius: 0; background: var(--compare-on); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__action-cell) { padding: var(--so-space-lg) var(--so-space-xs); border-block-start: 1px solid var(--compare-line); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__corner):where(tfoot *) { border-block-start: 1px solid var(--compare-line); }
		:where(.compare:not(.compare--plans-4)) :is(.compare__action-plan) { display: none; }
	}
	@media (min-width: 1024px) {
		.compare__table { display: table; table-layout: fixed; }
		.compare__head { display: table-header-group; position: static; border: 0; }
		.compare__body { display: table-row-group; }
		.compare__foot { display: table-footer-group; }
		.compare__plans, .compare__group, .compare__row, .compare__actions { display: table-row; padding: 0; border: 0; }
		.compare__corner { position: static; width: 30%; height: auto; overflow: visible; clip-path: none; }
		.compare__plan, .compare__feature, .compare__cell, .compare__action-cell, .compare__group-name { display: table-cell; margin: 0; }
		.compare__plan {
			position: var(--compare-pin, sticky);
			inset-block-start: var(--so-header-offset, 0px);
			z-index: 2;
			padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
			border-block-end: 1px solid var(--compare-line);
			background: var(--compare-frame);
		}
		/* The corner pins with the plan names, so the rows never show through beside them. */
		.compare__corner:where(thead *) { position: var(--compare-pin, sticky); inset-block-start: var(--so-header-offset, 0px); z-index: 2; border-block-end: 1px solid var(--compare-line); background: var(--compare-frame); }
		.compare__plan-name { font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); }
		.compare__feature, .compare__cell { padding: var(--so-space-md); border-block-start: 1px solid var(--compare-line); }
		.compare__row:where(:first-child) > * { border-block-start: 0; }
		.compare__detail { display: block; margin-block-start: var(--so-space-2xs); }
		.compare__group-name { padding: var(--so-space-xs) var(--so-space-md); }
		.compare__plan--on, .compare__cell--on { margin: 0; border-radius: 0; background: var(--compare-on); }
		.compare__action-cell { padding: var(--so-space-lg) var(--so-space-md); border-block-start: 1px solid var(--compare-line); }
		.compare__flag:where(.compare--plans-4 *) { position: static; width: auto; height: auto; overflow: visible; clip-path: none; white-space: normal; }
		.compare__corner:where(tfoot *) { border-block-start: 1px solid var(--compare-line); }
		.compare__action-plan { display: none; }
	}
	@media print, (max-height: 479.98px) {
		:where(.compare) { --compare-pin: static; }
	}
	/* Nor do three on a small phone: the same treatment. */
	@media (max-width: 479.98px) {
		.compare__recommendation { display: block; }
		.compare__flag {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	/* At the narrowest widths use the gutter for the fourth column before breaking a plan name. */
	@media (max-width: 359.98px) {
		.compare__plans, .compare__row { padding-inline: var(--so-space-xs); column-gap: var(--so-space-xs); }
		.compare__plan-name { font-size: var(--so-text-small-size); }
		.compare__cell--on, .compare__plan--on {
			margin-inline: calc(var(--so-space-2xs) * -1);
			padding-inline: var(--so-space-2xs);
		}
		.compare__table:where(.compare--plans-4 *) {
			width: calc(100% + 2 * var(--so-container-gutter));
			margin-inline: calc(-1 * var(--so-container-gutter));
			border-inline: 0;
			border-radius: 0;
		}
	}
</style>
