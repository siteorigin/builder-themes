<script>
	/** A fee table and its narrow reading share the same rows, notes and filter. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Levels of service',
		heading = 'Compare our planning services',
		headingLevel = 'h2',
		lead = 'Each service starts with a written plan. Choose how often you want to meet and who should join us.',
		planOne = { name: 'Plan only', price: '£1,800', period: 'once', actionLabel: '', actionLink: null },
		planTwo = { name: 'Ongoing advice', price: '£1,200', period: 'a year', actionLabel: '', actionLink: null },
		planThree = { name: 'Private office', price: 'From £4,800', period: 'a year', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Annual review',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Fees are agreed in writing before any work begins. Ongoing fees can be paid monthly.',
		variant_tone = 'default',
		variant_layout = 'table',
		words = false,
		differencesLabel = 'Show differences only',
		so_editing,
		variant_highlight = 'two',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Keys stay with their columns when an editor clears a plan in the middle. */
	const plans = $derived([
		{ ...planOne, key: 'one' },
		{ ...planTwo, key: 'two' },
		{ ...planThree, key: 'three' },
		{ ...planFour, key: 'four' }
	].filter((plan) => has(plan.name)));
	const action = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const lifted = (plan) => plan.key === variant_highlight && 'compare__col--lifted';
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!hasIntro && !plans.length && !has(note));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const named = (row) => has(row.feature) || has(row.detail);
	const rows = $derived((features ?? []).filter(named));
	const noteFor = (row, plan) => row[`${plan.key}Note`]?.trim() ?? '';
	const status = (row, plan) => row[plan.key] ?? 'text';
	const same = (row) => plans.every((plan) =>
		status(row, plan) === status(row, plans[0]) && noteFor(row, plan) === noteFor(row, plans[0])
	);
	const canFilter = $derived(has(differencesLabel) && plans.length > 1 && rows.some(same) && rows.some((row) => !same(row)));
	const table = $derived(variant_layout === 'table' && plans.length > 1 && rows.length > 0);
</script>

{#snippet flag(plan)}
	{#if plan.key === variant_highlight && has(highlightLabel)}
		<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>
	{/if}
{/snippet}

{#snippet fee(plan)}
	{#if has(plan.price)}<bdi class={['compare__price', so_o?.price]}>{plan.price}</bdi>{/if}
	{#if has(plan.period)}<span class={['compare__period', so_o?.period]}>{plan.period}</span>{/if}
{/snippet}

{#snippet value(row, plan)}
	{@const term = status(row, plan)}
	{#if term === 'included' || term === 'excluded'}
		{@const yes = term === 'included'}
		{@const label = yes ? (has(includedLabel) ? includedLabel : 'Included') : (has(excludedLabel) ? excludedLabel : 'Not included')}
		{#if words}
			<span class={yes ? 'compare__yes' : 'compare__no'}>{label}</span>
		{:else}
			<SoIcon name={yes ? 'check' : 'minus'} label={label} class={yes ? 'compare__yes' : 'compare__no'} />
		{/if}
	{/if}
	{#if noteFor(row, plan)}
		<span class={['compare__value-note', so_o?.valueNote]}>{noteFor(row, plan)}</span>
	{/if}
{/snippet}

<section
	class={[
		'compare', !empty && 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`,
		words && 'compare--words', so_o?.root, className
	]}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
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
		{#if plans.length}
			<div class="compare__body" data-plans={plans.length}>
				{#if canFilter}
					<label class="compare__filter">
						<input type="checkbox" class="compare__choice" />
						<span data-so-text={so_text?.('differencesLabel')}>{differencesLabel}</span>
					</label>
				{/if}
				{#if table}
					<table class="compare__table">
						{#if has(heading)}<caption class="so-visually-hidden">{heading}</caption>{/if}
						<thead>
							<tr class={['compare__plans', so_o?.plans]}>
								<td class="compare__corner"></td>
								{#each plans as plan (plan.key)}
									<th scope="col" class={['compare__plan', lifted(plan), so_o?.plan]}>
										{@render flag(plan)}
										<p class={['compare__plan-name', so_o?.name]}>{plan.name}</p>
									</th>
								{/each}
							</tr>
							{#if plans.some((plan) => has(plan.price) || has(plan.period))}
								<tr>
									<td></td>
									{#each plans as plan (plan.key)}
										<td class={['compare__fee', lifted(plan)]}>{@render fee(plan)}</td>
									{/each}
								</tr>
							{/if}
						</thead>
						<tbody>
							{#each rows as row (row.id)}
								<tr class={['compare__row', same(row) && 'compare__same']}>
									<th scope="row" class="compare__feature">
										{#if has(row.feature)}
											<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature]}>{row.feature}</p>
										{/if}
										{#if has(row.detail)}
											<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail]}>{row.detail}</p>
										{/if}
									</th>
									{#each plans as plan (plan.key)}
										<td class={['compare__cell', lifted(plan), so_o?.cell]}>{@render value(row, plan)}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
						{#if plans.some(action)}
							<tfoot>
								<tr>
									<td></td>
									{#each plans as plan (plan.key)}
										<td class={['compare__action-cell', lifted(plan)]}>
											{#if action(plan)}
												<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
											{/if}
										</td>
									{/each}
								</tr>
							</tfoot>
						{/if}
					</table>
				{/if}
				<ul class="compare__levels" role="list">
					{#each plans as plan (plan.key)}
						<li class={['compare__level', lifted(plan), so_o?.mobilePlan]}>
							<div>
								{@render flag(plan)}
								<svelte:element this={itemHeading} class={['compare__plan-name', so_o?.name]}>{plan.name}</svelte:element>
							</div>
							{#if has(plan.price) || has(plan.period)}
								<p class="compare__level-fee">{@render fee(plan)}</p>
							{/if}
							{#if rows.length}
								<dl class="compare__terms">
									{#each rows as row (row.id)}
										<div class={['compare__term', same(row) && 'compare__same']}>
											<dt>
												{#if has(row.feature)}
													<span data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature]}>{row.feature}</span>
												{/if}
												{#if has(row.detail)}
													<span data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail]}>{row.detail}</span>
												{/if}
											</dt>
											<dd>{@render value(row, plan)}</dd>
										</div>
									{/each}
								</dl>
							{/if}
							{#if action(plan)}
								<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__level-action', so_o?.mobileAction]}>{plan.actionLabel}</SoLink>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	:where(.compare) {
		--compare-mark: var(--so-color-brand);
		--compare-quiet: var(--so-color-muted);
		--compare-rule: var(--so-color-border);
	}
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.compare--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--compare-mark: var(--so-color-accent);
		--compare-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--compare-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		--compare-lift: var(--so-color-surface-alt);
	}
	:where(.compare--tone-muted).compare {
		--compare-lift: var(--so-color-background);
	}
	:where(.compare--tone-inverse).compare {
		--compare-lift: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.compare__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: comparison / inline-size;
	}
	.compare__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.compare__eyebrow,
	.compare__flag {
		color: var(--compare-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.compare__flag {
		margin-block-end: var(--so-space-xs);
	}
	.compare__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.compare__eyebrow) + .compare__heading {
		margin-block-start: var(--so-space-xs);
	}
	.compare__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.compare__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* The choice narrows both readings of the same rows, even on a plain HTML page. */
	.compare__body {
		font-variant-numeric: lining-nums tabular-nums;
	}
	.compare__filter {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 44px;
		width: fit-content;
		margin-block-end: var(--so-space-md);
		cursor: pointer;
	}
	.compare__choice {
		appearance: none;
		display: grid;
		place-items: center;
		flex: none;
		width: 44px;
		height: 44px;
		margin: 0;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.compare__choice:where(:checked) {
		border-color: var(--compare-mark);
	}
	.compare__choice:where(:checked)::before {
		content: '';
		width: 0.7rem;
		height: 1.3rem;
		border: solid var(--compare-mark);
		direction: ltr;
		border-block-width: 0 3px;
		border-inline-width: 0 3px;
		transform: translateY(-12%) rotate(42deg);
	}
	@media (forced-colors: active) {
		.compare__choice {
			appearance: auto;
		}
	}
	@supports not selector(:has(input:checked)) {
		.compare__filter {
			display: none;
		}
	}
	.compare__table {
		display: none;
		width: 100%;
		border-collapse: collapse;
		table-layout: fixed;
		line-height: var(--so-text-small-line-height);
	}
	.compare__corner {
		width: 30%;
	}
	:where(.compare__body[data-plans="4"]) .compare__corner {
		width: 24%;
	}
	.compare__plan {
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-xs);
		text-align: start;
		vertical-align: bottom;
	}
	.compare__fee {
		padding: 0 var(--so-space-md) var(--so-space-md);
		vertical-align: top;
	}
	.compare__plan-name,
	.compare__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.compare__price {
		font-variant-numeric: lining-nums tabular-nums;
	}
	.compare__fee :where(.compare__price, .compare__period) {
		display: block;
	}
	:where(.compare__col--lifted) .compare__price {
		color: var(--compare-mark);
	}
	.compare__period,
	.compare__detail,
	.compare__value-note {
		color: var(--compare-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.compare__table :where(thead) {
		border-block-end: 1px solid currentColor;
	}
	.compare__feature {
		padding-block: var(--so-space-md);
		padding-inline: 0 var(--so-space-md);
		border-block-end: 1px solid var(--compare-rule);
		font-weight: inherit;
		text-align: start;
		vertical-align: top;
	}
	.compare__detail {
		display: block;
		max-width: 24em;
	}
	:where(.compare__feature-name) + .compare__detail {
		margin-block-start: var(--so-space-xs);
	}
	.compare__cell {
		padding: var(--so-space-md);
		border-block-end: 1px solid var(--compare-rule);
		vertical-align: top;
	}
	:where(.compare__body) :global(.compare__yes) {
		color: var(--compare-mark);
	}
	:where(.compare__body) :global(.compare__no) {
		color: var(--compare-quiet);
	}
	:where(.compare__body) :global(svg) {
		vertical-align: -0.2em;
	}
	.compare__value-note {
		display: block;
	}
	.compare__col--lifted {
		background-color: var(--compare-lift);
	}
	.compare__action-cell {
		padding: var(--so-space-lg) var(--so-space-md);
		vertical-align: top;
	}
	:where(.compare__action-cell) :global(.compare__action) {
		white-space: normal;
		max-width: 100%;
		padding-inline: var(--so-space-sm);
	}

	/* The table gets at least nine em per plan. Narrower measures carry the
	   same qualifications, including the detail of exclusions, in reading order. */
	.compare__levels {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container comparison (min-width: 34rem) {
		:where([data-plans="2"]) .compare__table {
			display: table;
		}
		:where([data-plans="2"] .compare__table) + .compare__levels {
			display: none;
		}
	}
	@container comparison (min-width: 42rem) {
		:where([data-plans="3"]) .compare__table {
			display: table;
		}
		:where([data-plans="3"] .compare__table) + .compare__levels {
			display: none;
		}
	}
	@container comparison (min-width: 53rem) {
		.compare__table {
			display: table;
		}
		:where(.compare__table) + .compare__levels {
			display: none;
		}
	}
	@container comparison (width < 60rem) {
		:where(.compare__table) .compare__plan-name,
		:where(.compare__table) .compare__price {
			font-size: var(--so-text-lead-size);
		}
		.compare__cell,
		.compare__plan,
		.compare__fee,
		.compare__action-cell {
			padding-inline: var(--so-space-sm);
		}
	}
	.compare__level {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.compare__level:where(.compare__col--lifted) {
		padding-inline: var(--so-space-md);
	}
	.compare__level-fee {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
	}
	.compare__terms {
		align-self: stretch;
		margin: 0 0 auto;
	}
	.compare__term {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(42%);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--compare-rule);
	}
	.compare__term :where(dd) {
		margin: 0;
		text-align: end;
	}
	:where(.compare--words) .compare__term {
		display: block;
	}
	:where(.compare--words) .compare__term :where(dd) {
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}
	:where(.compare__level) :global(.compare__level-action) {
		max-width: 100%;
		white-space: normal;
	}
	.compare__note {
		max-width: 48em;
		white-space: pre-line;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media screen {
		:where(.compare__body:has(input:checked)) .compare__same {
			display: none;
		}
	}
	@media print {
		.compare__filter {
			display: none;
		}
		.compare__row,
		.compare__term {
			break-inside: avoid;
		}
	}
</style>
