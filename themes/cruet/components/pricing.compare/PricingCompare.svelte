<script>
	/**
	 * What each package includes, as a ruled table: a column for each package hung from a masthead rule (its name and
	 * price, the recommended one's label above them) and a row for each inclusion on a dotted hairline, each cell a
	 * check, a dash or a short note, the actions under the columns and a note after the table. The recommended column
	 * is a paper panel. On a phone each package is set one after another instead, under its own masthead rule, with
	 * every inclusion listed beside its mark or note and its action at its foot, so no package is ever off the screen.
	 *
	 * The third and fourth plans each show only while they have a name. A check or a dash is an icon named for screen readers with the
	 * Included and Not included labels.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Catering',
		heading = 'What each package includes',
		headingLevel = 'h2',
		lead = 'Every package is priced per guest. Here is what comes with each.',
		planOne = { name: 'Plan one', price: '$20', period: 'per month', actionLabel: '', actionLink: null },
		planTwo = { name: 'Plan two', price: '$40', period: 'per month', actionLabel: '', actionLink: null },
		planThree = { name: 'Plan three', price: 'Custom', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Prices are per guest and before tax. Delivery beyond 15 miles is quoted separately.',
		variant_tone = 'default',
		variant_highlight = 'two',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). */
	const plans = $derived(
		[
			(so_editing || has(planOne?.name)) && { ...planOne, key: 'one' },
			(so_editing || has(planTwo?.name)) && { ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const actions = $derived(plans.some((plan) => has(plan.actionLabel)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const uid = $props.id();
</script>

<!-- With no package named, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if plans.length || so_editing}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} id={`${uid}-heading`} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<!-- A wide table scrolls inside this region, which a keyboard can reach and a screen reader can name. -->
		<div class="compare__scroll" role="region" tabindex="0" aria-labelledby={has(heading) ? `${uid}-heading` : undefined} aria-label={has(heading) ? undefined : 'Comparison'}>
		<table class="compare__table" style:--compare-count={plans.length}>
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td class="compare__corner"></td>
					{#each plans as plan (plan.key)}
						<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__lit', so_o?.plan]}>
							{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
							{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
							{#if has(plan.price)}<p class={['compare__price', so_o?.price]}><span>{plan.price}</span>{#if has(plan.period)}<span class="compare__period">{plan.period}</span>{/if}</p>{/if}
						</th>
					{/each}
				</tr>
			</thead>
			{#if has(features)}
				<tbody>
					{#each features as row, r (row.id)}
						<tr class="compare__row">
							<th scope="row" class="compare__feature">
								<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
								{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
							</th>
							{#each plans as plan (plan.key)}
								{@const value = row[plan.key]}
								{@const valueNote = row[`${plan.key}Note`]}
								<td class={['compare__cell', plan.key === variant_highlight && 'compare__lit', plan.key === variant_highlight && !actions && r === features.length - 1 && 'compare__lit--end', so_o?.cell]}>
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
							<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__lit']}>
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
		<!-- On a phone: the same packages one after another, each with every inclusion, so none sits off the screen. -->
		<ol class={['compare__stack', so_o?.mobileCards]} role="list">
			{#each plans as plan (plan.key)}
				<li class={['compare__card', plan.key === variant_highlight && 'compare__card--lit']}>
					{#if plan.key === variant_highlight && has(highlightLabel)}<p class="compare__flag">{highlightLabel}</p>{/if}
					{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
					{#if has(plan.price)}<p class="compare__price"><span>{plan.price}</span>{#if has(plan.period)}<span class="compare__period">{plan.period}</span>{/if}</p>{/if}
					{#if has(features)}
						<ul class="compare__card-rows" role="list">
							{#each features as row (row.id)}
								{@const value = row[plan.key]}
								{@const valueNote = row[`${plan.key}Note`]}
								<li class={['compare__card-row', value === 'excluded' && 'compare__card-row--off']}>
									<span class="compare__card-mark">
										{#if value === 'included'}
											<SoIcon name="check" label={has(includedLabel) ? includedLabel : 'Included'} class="compare__yes" />
										{:else if value === 'excluded'}
											<SoIcon name="minus" label={has(excludedLabel) ? excludedLabel : 'Not included'} class="compare__no" />
										{/if}
									</span>
									<span class="compare__card-text">
										<span class="compare__card-feature">{row.feature}</span>
										{#if has(row.detail)}<span class="compare__detail">{row.detail}</span>{/if}
										{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
									</span>
								</li>
							{/each}
						</ul>
					{/if}
					{#if has(plan.actionLabel)}
						<SoLink link={plan.actionLink} appearance="secondary" class="compare__card-action">{plan.actionLabel}</SoLink>
					{/if}
				</li>
			{/each}
		</ol>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>
{/if}

<style>
	.compare {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.compare) {
		--compare-ground: var(--so-color-background);
		--compare-panel: var(--so-color-surface);
		--compare-rule: color-mix(in srgb, currentColor 38%, transparent);
		--compare-quiet: var(--so-color-muted);
		--compare-label: var(--so-color-brand);
		--compare-mark: var(--so-color-olive, var(--so-color-muted));
		--compare-yes: var(--so-color-brand);
	}
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		--compare-ground: var(--so-color-surface-alt);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		--compare-ground: var(--so-color-inverse);
		--compare-panel: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--compare-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--compare-label: var(--so-color-accent);
		--compare-mark: var(--so-color-accent);
		--compare-yes: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare__inner {
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.compare__intro {
		display: flex;
		flex-direction: column;
		margin-block-end: var(--so-space-2xl);
	}
	.compare__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-label);
	}
	.compare__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.compare__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--compare-quiet);
		text-wrap: balance;
	}

	/* The scrolling region: it holds still on a wide screen and slides on a narrow one. */
	.compare__scroll {
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.compare__table {
		inline-size: 100%;
		/* On a phone each package keeps a readable column, the inclusions seven rem: the rest scrolls. */
		min-inline-size: calc(7rem + var(--compare-count) * 10rem);
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
	}
	@media (min-width: 768px) {
		.compare__table {
			min-inline-size: 0;
		}
	}
	/* The inclusions column stays at the start while the packages slide under it. */
	.compare__corner,
	.compare__feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		inline-size: 7rem;
		background-color: var(--compare-ground);
		text-align: start;
	}
	@media (min-width: 768px) {
		.compare__corner,
		.compare__feature {
			inline-size: 30%;
		}
	}
	.compare__plans > :where(th, td) {
		border-block-start: 2px solid currentColor;
		padding-block: var(--so-space-md) var(--so-space-sm);
	}
	.compare__plan {
		padding-inline: var(--so-space-sm);
		text-align: start;
		vertical-align: top;
		font-weight: inherit;
	}
	.compare__flag {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-label);
	}
	/* The mark sits on the label's first line, so a label that wraps in a narrow column keeps it there. */
	.compare__flag::before {
		content: '';
		flex: none;
		align-self: flex-start;
		margin-block-start: calc(0.5lh - 2.5px);
		inline-size: 5px;
		block-size: 5px;
		background-color: var(--compare-mark);
	}
	.compare__plan-name {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		text-wrap: balance;
	}
	.compare__price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		margin: var(--so-space-2xs) 0 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-body-weight);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.compare__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		color: var(--compare-quiet);
	}

	/* Each inclusion is a row on a dotted hairline: its name and detail, then a mark or a note under each package. */
	.compare__feature,
	.compare__cell,
	.compare__action-cell {
		border-block-start: 1px dotted var(--compare-rule);
		padding-block: var(--so-space-sm);
		vertical-align: top;
	}
	.compare__feature {
		padding-inline-end: var(--so-space-sm);
		font-weight: inherit;
	}
	.compare__feature-name {
		margin: 0;
	}
	.compare__detail {
		margin: var(--so-space-2xs) 0 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-quiet);
	}
	.compare__cell {
		padding-inline: var(--so-space-sm);
		text-align: start;
		font-variant-numeric: tabular-nums;
	}
	:where(.compare__cell) :global(.compare__yes) {
		color: var(--compare-yes);
	}
	:where(.compare__cell) :global(.compare__no) {
		color: var(--compare-quiet);
	}
	.compare__value-note {
		color: var(--compare-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	.compare__action-cell {
		padding: var(--so-space-md) var(--so-space-sm) var(--so-space-lg);
	}
	:where(.compare__action-cell) :global(.compare__action) {
		inline-size: 100%;
		padding-inline: var(--so-space-sm);
		text-align: center;
	}
	:where(.compare__actions) > .compare__corner {
		border-block-start: 1px dotted var(--compare-rule);
	}

	/* The recommended package: a paper panel down the whole column, edged on both sides. */
	.compare__lit {
		background-color: var(--compare-panel);
		border-inline: 1px solid var(--compare-rule);
	}
	.compare__action-cell:where(.compare__lit),
	.compare__lit--end {
		border-block-end: 1px solid var(--compare-rule);
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}

	@media (min-width: 768px) {
		.compare__plan,
		.compare__cell {
			padding-inline: var(--so-space-md);
		}
		.compare__action-cell {
			padding-inline: var(--so-space-md);
		}
	}

	/* The phone's packages: hidden on a wide screen, where the table holds them. */
	.compare__stack {
		display: none;
	}
	@media (max-width: 767.98px) {
		.compare__scroll {
			display: none;
		}
		.compare__stack {
			display: grid;
			gap: var(--so-space-lg);
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
	.compare__card {
		padding-block: var(--so-space-md) 0;
		border-block-start: 2px solid currentColor;
	}
	/* The recommended package: the same paper panel the table gives its column. */
	.compare__card:where(.compare__card--lit) {
		padding: var(--so-space-md) var(--so-space-md) var(--so-space-md);
		background-color: var(--compare-panel);
		border: 1px solid var(--compare-rule);
		border-block-start: 2px solid currentColor;
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	.compare__card-rows {
		margin: var(--so-space-sm) 0 0;
		padding: 0;
		list-style: none;
	}
	.compare__card-row {
		display: grid;
		grid-template-columns: 1.25rem minmax(0, 1fr);
		column-gap: var(--so-space-xs);
		padding-block: var(--so-space-xs);
		border-block-start: 1px dotted var(--compare-rule);
	}
	.compare__card-mark {
		padding-block-start: 0.15em;
	}
	:where(.compare__card-mark) :global(.compare__yes) {
		color: var(--compare-yes);
	}
	:where(.compare__card-mark) :global(.compare__no) {
		color: var(--compare-quiet);
	}
	.compare__card-text {
		display: grid;
		min-inline-size: 0;
	}
	/* The package's own value ("Set menu", "On request") reads in ink, apart from the quieter detail every package shares. */
	:where(.compare__card-text) .compare__value-note {
		color: inherit;
	}
	/* An inclusion the package leaves out reads quieter than the ones it has. */
	:where(.compare__card-row--off) .compare__card-feature {
		color: var(--compare-quiet);
	}
	:where(.compare__card) :global(.compare__card-action) {
		inline-size: 100%;
		margin-block-start: var(--so-space-sm);
		text-align: center;
	}

	.compare__note {
		margin: var(--so-space-lg) 0 0;
		max-inline-size: 38em;
		color: var(--compare-quiet);
	}
</style>
