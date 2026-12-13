<script>
	/**
	 * Fees compared: an intro, then one ruled panel holding a table with a column for each plan (its name, price and
	 * period, the label of the plan to point at above them) and a row for each feature, each cell a check, a dash or a
	 * short note, the plans' actions under them, and a note after the panel. The panel scrolls sideways on a phone with
	 * the feature names kept in view. Its options are the tone and which plan is pointed at.
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen readers with the
	 * Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Compare fees',
		headingLevel = 'h2',
		lead = 'What each option includes. Add your own amounts and a way to enquire.',
		planOne = { name: 'Plan one', price: '$20', period: 'per month', actionLabel: '', actionLink: null },
		planTwo = { name: 'Plan two', price: '$40', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Plan three', price: 'Custom', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = '',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'A short note on what the fees leave out.',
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
		<div class="compare__scroll" role="region" aria-label={has(heading) ? heading.trim() : 'Plan comparison'} tabindex="0">
		<table class="compare__table">
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td></td>
					{#each plans as plan (plan.key)}
						<th scope="col" class={['compare__plan', so_o?.plan]}>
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
								<td class={['compare__cell', so_o?.cell]}>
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
							<td class="compare__action-cell">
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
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
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.compare__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/*
	 * One ruled panel: the table on a white surface and a hairline, scrolling sideways inside it where it is wider than
	 * the screen, the feature names pinned at the start so a value is never read without its row.
	 */
	.compare__scroll {
		--compare-tint: color-mix(in srgb, var(--so-color-brand) 5%, var(--so-color-surface));
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.compare__table {
		width: 100%;
		min-width: 40rem;
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
	}
	.compare__plan,
	.compare__feature,
	.compare__cell,
	.compare__action-cell,
	.compare__table :where(thead, tfoot) td {
		padding: var(--so-space-md) var(--so-space-lg);
		background: var(--so-color-surface);
		border-block-end: var(--so-border-default);
		text-align: start;
		vertical-align: middle;
	}
	:where(.compare__table) :where(tbody tr:last-child) > * {
		border-block-end: 0;
	}
	.compare__plan {
		vertical-align: bottom;
		font-weight: inherit;
		text-align: center;
	}
	.compare__feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		width: 30%;
		min-width: 11rem;
		max-width: 16rem;
		border-inline-end: var(--so-border-default);
		font-weight: inherit;
	}
	:where(.compare__table :is(thead, tfoot) td:first-child) {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		border-inline-end: var(--so-border-default);
	}
	.compare__cell,
	.compare__action-cell {
		text-align: center;
	}
	:where(.compare--highlight-one) .compare__plan:where(:nth-child(2)),
	:where(.compare--highlight-one) .compare__cell:where(:nth-child(2)),
	:where(.compare--highlight-one) .compare__action-cell:where(:nth-child(2)) {
		background: var(--compare-tint);
	}
	:where(.compare--highlight-two) .compare__plan:where(:nth-child(3)),
	:where(.compare--highlight-two) .compare__cell:where(:nth-child(3)),
	:where(.compare--highlight-two) .compare__action-cell:where(:nth-child(3)) {
		background: var(--compare-tint);
	}
	:where(.compare--highlight-three) .compare__plan:where(:nth-child(4)),
	:where(.compare--highlight-three) .compare__cell:where(:nth-child(4)),
	:where(.compare--highlight-three) .compare__action-cell:where(:nth-child(4)) {
		background: var(--compare-tint);
	}
	:where(.compare--highlight-four) .compare__plan:where(:nth-child(5)),
	:where(.compare--highlight-four) .compare__cell:where(:nth-child(5)),
	:where(.compare--highlight-four) .compare__action-cell:where(:nth-child(5)) {
		background: var(--compare-tint);
	}
	.compare__flag {
		display: inline-block;
		margin-block-end: var(--so-space-xs);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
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
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.compare__period,
	.compare__detail,
	.compare__value-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.compare__feature-name {
		font-weight: var(--so-text-h3-weight);
	}
	/* A check or a dash, then its note under it when it has one. */
	:where(.compare__cell) :global(.compare__yes) {
		display: inline-block;
		vertical-align: middle;
		color: var(--so-color-brand);
	}
	:where(.compare__cell) :global(.compare__no) {
		display: inline-block;
		vertical-align: middle;
		color: var(--so-color-muted);
	}
	.compare__value-note {
		display: block;
	}
	.compare__note {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	/* On a phone the feature names take a narrow, pinned column, and each plan keeps a readable width beside it. */
	@media (max-width: 599.98px) {
		.compare__table {
			min-width: 28rem;
		}
		.compare__feature {
			width: 8.5rem;
			min-width: 8.5rem;
			max-width: 8.5rem;
		}
		.compare__plan,
		.compare__feature,
		.compare__cell,
		.compare__action-cell,
		.compare__table :where(thead, tfoot) td {
			padding-inline: var(--so-space-sm);
		}
		.compare__plan {
			min-width: 8.5rem;
		}
	}
</style>
