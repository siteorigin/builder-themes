<script>
	/**
	 * A ruled comparison of the levels of service: a real table, its plan headings (serif name, fee in tabular figures,
	 * period) over an ink rule, a hairline under each feature, each cell a check, a dash or a short note. The
	 * recommended plan's column stands on the other ground (sand on paper, paper on sand) with its label over its name,
	 * and its action is the primary button. A wide table scrolls sideways inside its own named region on a phone.
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen readers with the
	 * Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Levels of service',
		heading = 'What each level of service includes',
		headingLevel = 'h2',
		lead = 'Every client has a written plan and a named planner. The levels differ in how often we meet and who else we work with.',
		planOne = { name: 'Plan only', price: '£2,400', period: 'once', actionLabel: '', actionLink: null },
		planTwo = { name: 'Ongoing advice', price: '£1,800', period: 'a year', actionLabel: '', actionLink: null },
		planThree = { name: 'Private office', price: 'From £4,800', period: 'a year', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Fees are agreed in writing before any work begins. Ongoing fees can be paid monthly.',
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
	const lifted = (plan) => plan.key === variant_highlight && 'compare__col--lifted';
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
		<div class="compare__scroll" role="region" tabindex="0" aria-label={has(heading) ? heading.trim() : 'Comparison'}>
		<table class="compare__table">
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td class="compare__corner"></td>
					{#each plans as plan (plan.key)}
						<th scope="col" class={['compare__plan', lifted(plan), so_o?.plan]}>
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
								<td class={['compare__cell', lifted(plan), so_o?.cell]}>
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
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							<td class={['compare__action-cell', lifted(plan)]}>
								{#if has(plan.actionLabel)}
									<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
	:where(.compare) {
		--compare-rule: var(--so-color-border);
		--compare-edge: var(--so-color-text);
		--compare-mark: var(--so-color-brand);
		--compare-quiet: var(--so-color-muted);
		--compare-lift: var(--so-color-surface-alt);
		--compare-ground: var(--so-color-background);
	}
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		--compare-lift: var(--so-color-background);
		--compare-ground: var(--so-color-surface-alt);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		--compare-rule: color-mix(in srgb, currentColor 22%, transparent);
		--compare-edge: currentColor;
		--compare-mark: var(--so-color-accent);
		--compare-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--compare-lift: color-mix(in srgb, currentColor 7%, transparent);
		--compare-ground: var(--so-color-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.compare__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.compare__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--compare-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.compare__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.compare__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The table scrolls inside its own region on a narrow screen rather than squeezing its columns. */
	.compare__scroll {
		max-width: 100%;
		overflow-x: auto;
		overscroll-behavior-inline: contain;
	}
	.compare__table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	/* The plans' headings, over an ink rule. */
	.compare__plan {
		min-width: 9rem;
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
		border-block-end: 1px solid var(--compare-edge);
		font-weight: inherit;
		text-align: start;
		vertical-align: bottom;
	}
	.compare__corner {
		border-block-end: 1px solid var(--compare-edge);
	}
	:where(.compare__actions) .compare__corner {
		border-block-end: 0;
	}
	.compare__flag {
		margin-block-end: var(--so-space-xs);
		color: var(--compare-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.compare__plan-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.compare__col--lifted) .compare__price {
		color: var(--compare-mark);
	}
	.compare__period {
		color: var(--compare-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The features: a hairline under each row, the name in the reading face, its detail small and quiet. */
	.compare__feature {
		width: 34%;
		min-width: 11rem;
		padding-block: var(--so-space-md);
		padding-inline: 0 var(--so-space-md);
		border-block-end: 1px solid var(--compare-rule);
		font-weight: inherit;
		text-align: start;
		vertical-align: top;
	}
	.compare__detail {
		margin-block-start: var(--so-space-xs);
		max-width: 24em;
		color: var(--compare-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.compare__cell {
		padding: var(--so-space-md);
		border-block-end: 1px solid var(--compare-rule);
		vertical-align: top;
	}
	:where(.compare__cell) :global(.compare__yes) {
		color: var(--compare-mark);
		vertical-align: -0.2em;
	}
	:where(.compare__cell) :global(.compare__no) {
		color: var(--compare-quiet);
		vertical-align: -0.2em;
	}
	.compare__value-note {
		color: var(--compare-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.compare__value-note:where(:not(:first-child)) {
		margin-inline-start: var(--so-space-xs);
	}

	/* The recommended plan's column stands on the other ground, from its heading to its action. */
	:where(.compare__col--lifted) {
		background-color: var(--compare-lift);
	}

	.compare__action-cell {
		padding: var(--so-space-lg) var(--so-space-md);
		vertical-align: top;
	}
	:where(.compare__action-cell) :global(.compare__action) {
		white-space: nowrap;
	}

	/* Phones: the features stay in view at the start while the plans scroll past them. */
	@media (max-width: 767.98px) {
		.compare__feature,
		.compare__corner {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
			background-color: var(--compare-ground);
		}
	}

	.compare__note {
		max-width: 48em;
		color: var(--compare-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
