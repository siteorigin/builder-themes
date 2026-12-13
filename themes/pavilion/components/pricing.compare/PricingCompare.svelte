<script>
	/**
	 * A single table in reading order. On a narrow board each feature heads a group and the plan
	 * name repeats beside its answer. A cleared plan drops its own answers, never a neighbour's.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Compare fees',
		headingLevel = 'h2',
		lead = 'Compare a visit to the workshop with a whole term or a session for your group.',
		planOne = { name: 'Single session', price: 'Per visit', period: '', actionLabel: 'Ask about a visit', actionLink: { type: 'email', target: 'hello@openhands.example' } },
		planTwo = { name: 'Full term', price: 'Per term', period: '', actionLabel: 'Ask about a term', actionLink: { type: 'email', target: 'hello@openhands.example' } },
		planThree = { name: 'Group booking', price: 'By quote', period: '', actionLabel: 'Request a group quote', actionLink: { type: 'email', target: 'hello@openhands.example' } },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: { type: 'none', target: '' } },
		highlightLabel = '',
		featuresLabel = 'What’s included',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Tell us which dates suit you and how many people are coming so we can confirm a fee.',
		variant_tone = 'default',
		variant_highlight = 'none',
		variant_layout = 'table',
		useWords = false,
		so_editing,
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
	const linked = (plan) => has(plan.actionLabel) && has(plan.actionLink);
	const actions = $derived(plans.some(linked));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const shown = $derived(hasIntro || plans.length > 0 || has(note) || !!so_editing);
	const yes = $derived(has(includedLabel) ? includedLabel : 'Included');
	const no = $derived(has(excludedLabel) ? excludedLabel : 'Not included');
</script>

{#if shown}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
			<div class={['compare__board', 'so-surface', so_o?.board]}>
				<table class="compare__table" aria-label={has(heading) ? heading : undefined}>
					<thead>
						<tr class={['compare__plans', so_o?.plans]}>
							<th scope="col" class="compare__corner">
								{#if has(featuresLabel)}<span data-so-text={so_text?.('featuresLabel')}>{featuresLabel}</span>{/if}
							</th>
							{#each plans as plan (plan.key)}
								<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__marked', so_o?.plan]}>
									{#if plan.key === variant_highlight && has(highlightLabel)}
										<p data-so-text={so_text?.('highlightLabel')} class={['compare__flag', so_o?.flag]}>{highlightLabel}</p>
									{/if}
									<p class={['compare__plan-name', so_o?.planName]}>
										{#if plan.key === 'one'}
											<span data-so-text={so_text?.('planOne.name')}>{plan.name}</span>
										{:else if plan.key === 'two'}
											<span data-so-text={so_text?.('planTwo.name')}>{plan.name}</span>
										{:else if plan.key === 'three'}
											<span data-so-text={so_text?.('planThree.name')}>{plan.name}</span>
										{:else}
											<span data-so-text={so_text?.('planFour.name')}>{plan.name}</span>
										{/if}
									</p>
									{#if has(plan.price)}
										<p class={['compare__price', so_o?.price]}>
											{#if plan.key === 'one'}
												<bdi data-so-text={so_text?.('planOne.price')}>{plan.price}</bdi>
											{:else if plan.key === 'two'}
												<bdi data-so-text={so_text?.('planTwo.price')}>{plan.price}</bdi>
											{:else if plan.key === 'three'}
												<bdi data-so-text={so_text?.('planThree.price')}>{plan.price}</bdi>
											{:else}
												<bdi data-so-text={so_text?.('planFour.price')}>{plan.price}</bdi>
											{/if}
										</p>
										{#if has(plan.period)}
											<p class="compare__period">
												{#if plan.key === 'one'}
													<span data-so-text={so_text?.('planOne.period')}>{plan.period}</span>
												{:else if plan.key === 'two'}
													<span data-so-text={so_text?.('planTwo.period')}>{plan.period}</span>
												{:else if plan.key === 'three'}
													<span data-so-text={so_text?.('planThree.period')}>{plan.period}</span>
												{:else}
													<span data-so-text={so_text?.('planFour.period')}>{plan.period}</span>
												{/if}
											</p>
										{/if}
									{/if}
								</th>
							{/each}
						</tr>
					</thead>
					{#if features?.some((row) => has(row.feature))}
						<tbody>
							{#each features as row (row.id)}
								{#if has(row.feature)}
									<tr class="compare__row">
										<th scope="row" class="compare__feature">
											<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
											{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class="compare__detail">{row.detail}</p>{/if}
										</th>
										{#each plans as plan (plan.key)}
											{@const value = row[plan.key]}
											{@const answer = row[`${plan.key}Note`]}
											<td class={['compare__cell', plan.key === variant_highlight && 'compare__marked', so_o?.cell]}>
												<span class="compare__repeat" aria-hidden="true">{plan.name}</span>
												<div class="compare__value">
													{#if value === 'included'}
														<SoIcon name="check" label={useWords ? '' : yes} class="compare__yes" />
														{#if useWords}<span>{yes}</span>{/if}
													{:else if value === 'excluded'}
														<SoIcon name="minus" label={useWords ? '' : no} class="compare__no" />
														{#if useWords}<span>{no}</span>{/if}
													{/if}
													{#if has(answer)}
														{#if plan.key === 'one'}
															<span class="compare__value-note" data-so-text={so_text?.('features.oneNote', row.id)}>{answer}</span>
														{:else if plan.key === 'two'}
															<span class="compare__value-note" data-so-text={so_text?.('features.twoNote', row.id)}>{answer}</span>
														{:else if plan.key === 'three'}
															<span class="compare__value-note" data-so-text={so_text?.('features.threeNote', row.id)}>{answer}</span>
														{:else}
															<span class="compare__value-note" data-so-text={so_text?.('features.fourNote', row.id)}>{answer}</span>
														{/if}
													{/if}
												</div>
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
									<td class={['compare__action-cell', !linked(plan) && 'compare__empty', plan.key === variant_highlight && 'compare__marked']}>
										{#if linked(plan)}
											<span class="compare__repeat" aria-hidden="true">{plan.name}</span>
											<SoLink link={plan.actionLink} appearance={plan.key === variant_highlight ? 'primary' : 'secondary'} class={['compare__action', so_o?.action]}>
												{#if plan.key === 'one'}
													<span data-so-text={so_text?.('planOne.actionLabel')}>{plan.actionLabel}</span>
												{:else if plan.key === 'two'}
													<span data-so-text={so_text?.('planTwo.actionLabel')}>{plan.actionLabel}</span>
												{:else if plan.key === 'three'}
													<span data-so-text={so_text?.('planThree.actionLabel')}>{plan.actionLabel}</span>
												{:else}
													<span data-so-text={so_text?.('planFour.actionLabel')}>{plan.actionLabel}</span>
												{/if}
											</SoLink>
										{/if}
									</td>
								{/each}
							</tr>
						</tfoot>
					{/if}
				</table>
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>
{/if}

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
		container-type: inline-size;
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
	.compare__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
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
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	:where(.compare--layout-stack) .compare__inner {
		max-width: min(48rem, var(--so-container-reading));
	}
	.compare__board {
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.compare__table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		font-variant-numeric: tabular-nums;
	}
	.compare__plan,
	.compare__feature,
	.compare__cell,
	.compare__action-cell {
		vertical-align: middle;
		font-weight: inherit;
		text-align: center;
		padding: var(--so-space-md);
		border-inline-start: var(--so-border-default);
	}
	.compare__plans {
		background: var(--so-color-surface-alt);
	}
	.compare__plan {
		vertical-align: bottom;
		padding-block: var(--so-space-lg);
	}
	.compare__feature,
	.compare__cell,
	.compare__action-cell,
	:where(.compare__actions) .compare__corner {
		border-block-start: var(--so-border-default);
	}
	.compare__feature {
		text-align: start;
		border-inline-start: 0;
	}
	.compare__marked {
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-surface));
		color: var(--so-color-text);
	}
	.compare__plan:where(.compare__marked) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.compare__repeat {
		display: none;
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
		font-weight: var(--so-text-h2-weight);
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
	.compare__value,
	.compare__period,
	.compare__detail,
	.compare__value-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.compare__marked) .compare__period {
		color: inherit;
	}
	:where(.compare__plans) .compare__corner {
		padding: var(--so-space-md);
		font-weight: var(--so-text-eyebrow-weight);
		vertical-align: bottom;
		text-align: start;
	}
	.compare__feature-name {
		font-weight: var(--so-text-h2-weight);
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
	.compare__value {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-xs);
		justify-content: center;
		align-items: center;
		color: var(--so-color-text);
	}
	.compare__value-note {
		flex-basis: 100%;
	}
	.compare__note {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__note {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}
	/* The header spans the board and each answer has a short visible reminder of its
	   column. The real column and row headings stay in the table for assistive technology. */
	@container (max-width: 55rem) {
		.compare__table,
		.compare__table :where(thead, tbody, tfoot, tr) {
			display: block;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			text-align: end;
			border-inline-start: 0;
			align-items: center;
		}
		.compare__corner {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.compare__empty {
			display: none;
		}
		.compare__plan:where(:not(:nth-child(2))) {
			border-block-start: var(--so-border-default);
		}
		.compare__flag {
			grid-column: 1 / -1;
			justify-self: start;
		}
		.compare__plan-name,
		.compare__repeat {
			text-align: start;
		}
		.compare__price {
			margin-block-start: 0;
		}
		.compare__period {
			grid-column: 2;
		}
		.compare__feature {
			display: block;
			background: var(--so-color-surface-alt);
		}
		.compare__repeat {
			display: block;
			font-size: var(--so-text-small-size);
		}
		.compare__value {
			justify-content: flex-end;
		}
		.compare__action-cell {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
			row-gap: var(--so-space-xs);
		}
	}
</style>
