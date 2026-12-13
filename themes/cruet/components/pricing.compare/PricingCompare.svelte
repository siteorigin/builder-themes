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
	import { visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Catering',
		heading = 'What each package includes',
		headingLevel = 'h2',
		lead = 'Choose a menu and see what comes to the table, from the first tasting to the last plate.',
		planOne = { name: 'Lunch boxes', price: '$16', period: 'per guest', actionLabel: '', actionLink: null },
		planTwo = { name: 'Seated dinner', price: '$48', period: 'per guest', actionLabel: '', actionLink: null },
		planThree = { name: 'Buffet', price: '$32', period: 'per guest', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		showKey = false,
		scrollHint = 'Scroll across to compare all the packages.',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Prices are per guest and before tax. Delivery beyond 15 miles is quoted separately.',
		variant_tone = 'default',
		variant_highlight = 'two',
		variant_layout = 'default',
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
	const actions = $derived(plans.some((plan) => has(plan.actionLabel) && has(plan.actionLink)));
	const filled = (row) => so_editing || has(row?.feature) || has(row?.detail);
	const inclusions = $derived((features ?? []).filter(filled));
	const included = $derived(has(includedLabel) ? includedLabel : 'Included');
	const excluded = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
	const hasMarks = $derived(showKey && inclusions.some((row) => plans.some((plan) => ['included', 'excluded'].includes(row[plan.key]))));
	const text = visitorText();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const uid = $props.id();
</script>

{#snippet title(plan)}
	{#if plan.key === variant_highlight && has(highlightLabel)}
		<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>
	{/if}
	{#if has(plan.name)}<p class={['compare__plan-name', so_o?.name]}>{plan.name}</p>{/if}
	{#if has(plan.price)}
		<p class={['compare__price', so_o?.price]}><bdi>{plan.price}</bdi>{#if has(plan.period)}<span class="compare__period">{plan.period}</span>{/if}</p>
	{/if}
{/snippet}

{#snippet mark(value)}
	{#if value === 'included'}
		<SoIcon name="check" label={included} class="compare__yes" />
	{:else if value === 'excluded'}
		<SoIcon name="minus" label={excluded} class="compare__no" />
	{/if}
{/snippet}

<!-- With no package named, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if plans.length || so_editing}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--layout-${variant_layout}`, `compare--count-${plans.length}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} id={`${uid}-heading`} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasMarks}
			<div class={['compare__key', so_o?.key]} aria-hidden="true">
				<span class="compare__meaning"><SoIcon name="check" class="compare__yes" />{included}</span>
				<span class="compare__meaning"><SoIcon name="minus" class="compare__no" />{excluded}</span>
			</div>
		{/if}
		{#if variant_layout === 'table' && has(scrollHint)}
			<p data-so-text={so_text?.('scrollHint')} class="compare__hint">{scrollHint}</p>
		{/if}
		<!-- A wide table scrolls inside this region, which a keyboard can reach and a screen reader can name. -->
		<div class="compare__scroll" role="region" tabindex="0" aria-labelledby={has(heading) ? `${uid}-heading` : undefined} aria-label={has(heading) ? undefined : has(eyebrow) ? eyebrow : text().tableRegion}>
		<table class="compare__table" style:--compare-count={plans.length}>
			<thead>
				<tr class={['compare__plans', so_o?.plans]}>
					<td class="compare__corner"></td>
					{#each plans as plan (plan.key)}
						<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__lit', plan.key === variant_highlight && !inclusions.length && !actions && 'compare__lit--end', so_o?.plan]}>
							{@render title(plan)}
						</th>
					{/each}
				</tr>
			</thead>
			{#if inclusions.length}
				<tbody>
					{#each features ?? [] as row (row.id)}
						{#if filled(row)}
							<tr class="compare__row">
								<th scope="row" class="compare__feature">
									<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
									{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
								</th>
								{#each plans as plan (plan.key)}
									{@const value = row[plan.key]}
									{@const valueNote = row[`${plan.key}Note`]}
									<td class={['compare__cell', plan.key === variant_highlight && 'compare__lit', plan.key === variant_highlight && !actions && row === inclusions.at(-1) && 'compare__lit--end', so_o?.cell]}>
										{@render mark(value)}
										{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
									</td>
								{/each}
							</tr>
						{/if}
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
					{@render title(plan)}
					{#if inclusions.length}
						<ul class="compare__card-rows" role="list">
							{#each inclusions as row (row.id)}
								{@const value = row[plan.key]}
								{@const valueNote = row[`${plan.key}Note`]}
								<li class={['compare__card-row', value === 'excluded' && 'compare__card-row--off']}>
									<span class="compare__card-mark">
										{@render mark(value)}
									</span>
									<span class="compare__card-text">
										<span class={['compare__card-feature', so_o?.feature]}>{row.feature}</span>
										{#if has(row.detail)}<span class="compare__detail">{row.detail}</span>{/if}
										{#if has(valueNote)}<span class="compare__value-note">{valueNote}</span>{/if}
									</span>
								</li>
							{/each}
						</ul>
					{/if}
					{#if has(plan.actionLabel)}
						<SoLink link={plan.actionLink} appearance="secondary" class={['compare__card-action', so_o?.action]}>{plan.actionLabel}</SoLink>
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
		container-type: inline-size;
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

	.compare__key {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin-block-end: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-quiet);
	}
	.compare__meaning {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
	}
	.compare__hint {
		display: none;
		margin: 0 0 var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-quiet);
	}
	/* The scrolling region: it holds still on a wide screen and slides on a narrow one. */
	.compare__scroll {
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		--compare-pin: min(7rem, 36cqi);
		--compare-fit: 1;
		scroll-padding-inline-start: var(--compare-pin);
		scroll-snap-type: inline mandatory;
	}
	.compare__table {
		inline-size: 100%;
		/* A whole number of packages fits beside the pinned labels. A partly visible button
		   would get focus without the browser bringing the rest of it into view. */
		min-inline-size: calc(var(--compare-pin) + (100cqi - var(--compare-pin)) / var(--compare-fit) * var(--compare-count));
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
	}
	/* The inclusions column stays at the start while the packages slide under it. */
	.compare__corner,
	.compare__feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		inline-size: var(--compare-pin);
		background-color: var(--compare-ground);
		text-align: start;
	}
	@container (min-width: 29rem) {
		.compare__scroll {
			--compare-fit: 2;
		}
	}
	@container (min-width: 40rem) {
		.compare__scroll {
			--compare-fit: 3;
		}
	}
	@container (min-width: 45rem) {
		.compare__scroll {
			--compare-pin: 30cqi;
		}
	}
	@container (min-width: 60rem) {
		.compare__scroll {
			--compare-fit: 4;
		}
	}
	.compare__plans > :where(th, td) {
		border-block-start: 2px solid currentColor;
		padding-block: var(--so-space-md) var(--so-space-sm);
	}
	.compare__plan {
		scroll-snap-align: none start;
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
		margin-block-start: calc((1lh - var(--so-space-2xs)) / 2);
		inline-size: var(--so-space-2xs);
		block-size: var(--so-space-2xs);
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
	:where(.compare__cell, .compare__meaning) :global(.compare__yes) {
		color: var(--compare-yes);
	}
	:where(.compare__cell, .compare__meaning) :global(.compare__no) {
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

	@container (min-width: 45rem) {
		.compare__plan,
		.compare__cell {
			padding-inline: var(--so-space-md);
		}
		.compare__action-cell {
			padding-inline: var(--so-space-md);
		}
	}

	/* Each package has room for its own list. Offer a continuous table for owners comparing many facts,
	   and change the automatic layout earlier for a fourth column or in a narrow container. */
	.compare__stack {
		display: none;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media screen {
		:where(.compare--layout-cards, .compare--layout-default.compare--count-1) .compare__scroll {
			display: none;
		}
		:where(.compare--layout-cards, .compare--layout-default.compare--count-1) .compare__stack {
			display: grid;
		}
		@container (max-width: 59.99rem) {
			:where(.compare--count-4) .compare__hint {
				display: block;
			}
		}
		@container (max-width: 39.99rem) {
			:where(.compare--count-3) .compare__hint {
				display: block;
			}
		}
		@container (max-width: 28.99rem) {
			:where(.compare--count-2) .compare__hint {
				display: block;
			}
		}
		@container (max-width: 41.99rem) {
			:where(.compare--layout-default) .compare__scroll {
				display: none;
			}
			:where(.compare--layout-default) .compare__stack {
				display: grid;
			}
		}
		@container (max-width: 59.99rem) {
			:where(.compare--layout-default.compare--count-4) .compare__scroll {
				display: none;
			}
			:where(.compare--layout-default.compare--count-4) .compare__stack {
				display: grid;
			}
		}
		@container (min-width: 36rem) {
			:where(.compare--count-2, .compare--count-4) .compare__stack {
				grid-template-columns: repeat(2, minmax(0, 1fr));
			}
		}
		@container (min-width: 42rem) {
			:where(.compare--count-3) .compare__stack {
				grid-template-columns: repeat(3, minmax(0, 1fr));
			}
		}
		@container (min-width: 68rem) {
			:where(.compare--count-4) .compare__stack {
				grid-template-columns: repeat(4, minmax(0, 1fr));
			}
		}
	}
	@media print {
		.compare__scroll {
			overflow: visible;
		}
		.compare__table {
			min-inline-size: 0;
		}
		.compare__row {
			break-inside: avoid;
		}
		.compare__corner,
		.compare__feature {
			position: static;
			inline-size: 26%;
		}
	}
	.compare__card {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		padding-block: var(--so-space-md) 0;
		border-block-start: 2px solid currentColor;
	}
	/* The recommended package: the same paper panel the table gives its column. */
	.compare__card:where(.compare__card--lit) {
		padding: var(--so-space-md);
		background-color: var(--compare-panel);
		border: 1px solid var(--compare-rule);
		border-block-start: 2px solid currentColor;
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	.compare__card-rows {
		flex: 1;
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
		padding-block-start: var(--so-space-2xs);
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

	:where(.compare--count-1) .compare__stack {
		max-inline-size: var(--so-container-reading);
	}
	.compare__note {
		margin: var(--so-space-lg) 0 0;
		max-inline-size: 38em;
		color: var(--compare-quiet);
	}
</style>
