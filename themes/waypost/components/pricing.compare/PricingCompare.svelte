<script>
	/**
	 * Rates compared in a ruled table: a column for each plan (a room type, a tour, a package) with its name, price and
	 * period under a strong rule, a row for each feature, and a check, a dash or a short note in each cell, all aligned
	 * to the start of their column. The recommended plan's column carries a heavier bar over its heading, its label and
	 * a faint ground; its actions sit under every column. The table scrolls sideways inside its own region on a narrow
	 * screen, its feature names staying in view.
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen
	 * readers with the Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Compare the rooms',
		headingLevel = 'h2',
		lead = 'What each room includes, side by side. Illustrative rates for Alder House.',
		planOne = { name: 'Garden room', price: 'From £165', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planTwo = { name: 'River suite', price: 'From £240', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planThree = { name: 'The gatehouse', price: 'From £390', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Rates are illustrative and leave out local taxes.',
		variant_tone = 'default',
		variant_highlight = 'none',
		so_text,
		so_editing,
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
	const hasAction = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const actions = $derived(plans.some(hasAction));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** What names the scrolling region: the section's heading, else the plans it compares. */
	const regionName = $derived(has(heading) ? heading : plans.map((plan) => plan.name).filter(has).join(', '));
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
		<div class="compare__scroll" role="region" tabindex="0" aria-label={has(regionName) ? regionName : undefined}>
			<table class="compare__table">
				<thead>
					<tr class={['compare__plans', so_o?.plans]}>
						<td class="compare__corner"></td>
						{#each plans as plan (plan.key)}
							<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--highlight', so_o?.plan]}>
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
								<th scope="row" class={['compare__feature', so_o?.featureCell, so_oi?.[row.id]?.featureCell]}>
									<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
									{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
								</th>
								{#each plans as plan (plan.key)}
									{@const value = row[plan.key]}
									{@const valueNote = row[`${plan.key}Note`]}
									<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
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
								<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--highlight']}>
									{#if hasAction(plan)}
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
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--compare-ground: var(--so-color-background);
		--compare-rule: var(--so-color-border);
		--compare-strong: var(--so-color-text);
		--compare-muted: var(--so-color-muted);
		--compare-accent: var(--so-color-brand);
		--compare-wash: color-mix(in srgb, var(--so-color-brand) 7%, transparent);
	}
	.compare:where(.compare--tone-muted) {
		background: var(--so-color-surface-alt);
		--compare-ground: var(--so-color-surface-alt);
		--compare-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.compare:where(.compare--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--compare-ground: var(--so-color-inverse);
		--compare-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--compare-strong: var(--so-color-on-inverse);
		--compare-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--compare-accent: var(--so-color-accent);
		--compare-wash: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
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
		margin-block-end: var(--so-space-md);
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--compare-accent);
	}
	.compare__heading {
		max-width: 24ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.compare__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--compare-muted);
	}

	/* The table scrolls inside its own region, so a wide one never widens the page. */
	.compare__scroll {
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.compare__table {
		inline-size: 100%;
		min-inline-size: 100%;
		border-collapse: collapse;
		table-layout: auto;
		text-align: start;
	}
	.compare__corner {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		min-inline-size: 7.5rem;
		background: var(--compare-ground);
		border-block-end: 1px solid var(--compare-strong);
	}
	:where(.compare__actions) .compare__corner {
		border-block-end: 0;
	}

	/* Plan headings: a name, its price and its period, over the strong rule. */
	.compare__plan {
		min-inline-size: 9.5rem;
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
		border-block-start: var(--so-space-2xs) solid transparent;
		border-block-end: 1px solid var(--compare-strong);
		text-align: start;
		vertical-align: bottom;
		font-weight: inherit;
	}
	.compare__plan:where(.compare__plan--highlight) {
		border-block-start-color: var(--compare-accent);
		background: var(--compare-wash);
	}
	.compare__flag {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--compare-accent);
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.compare__period {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--compare-muted);
	}

	/* Feature rows: the feature at the start in the strong column, a value under each plan. */
	.compare__row > * {
		border-block-end: 1px solid var(--compare-rule);
	}
	.compare__feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		padding: var(--so-space-md);
		padding-inline-start: 0;
		background: var(--compare-ground);
		text-align: start;
		vertical-align: top;
		font-weight: inherit;
	}
	.compare__feature-name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.compare__detail {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--compare-muted);
	}
	.compare__cell {
		padding: var(--so-space-md);
		vertical-align: top;
		text-align: start;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.compare__cell:where(.compare__cell--highlight),
	.compare__action-cell:where(.compare__cell--highlight) {
		background: var(--compare-wash);
	}
	:where(.compare__cell) :global(.compare__yes) {
		color: var(--compare-accent);
	}
	:where(.compare__cell) :global(.compare__no) {
		color: var(--compare-muted);
	}
	.compare__value-note {
		display: block;
		color: var(--compare-muted);
	}
	.compare__value-note:where(:not(:first-child)) {
		margin-block-start: var(--so-space-2xs);
	}

	.compare__action-cell {
		padding: var(--so-space-lg) var(--so-space-md);
		vertical-align: top;
	}
	:where(.compare__action-cell) :global(.compare__action) {
		padding-inline: var(--so-space-md);
		hyphens: manual;
		overflow-wrap: normal;
	}
	.compare__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--compare-muted);
	}

	@media (max-width: 767px) {
		.compare__corner,
		.compare__feature {
			min-inline-size: 6.5rem;
			max-inline-size: 7.5rem;
		}
		.compare__plan {
			min-inline-size: 9rem;
			padding-inline: var(--so-space-sm);
		}
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-sm);
		}
	}
	@media (min-width: 1024px) {
		.compare__corner {
			inline-size: 28%;
		}
		.compare__plan {
			padding-inline: var(--so-space-lg);
		}
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-lg);
		}
	}
</style>
