<script>
	/**
	 * Passes and memberships side by side: a table with a column for each option (its name, price and period, with a
	 * "most chosen" label above only the one the owner marks) and a row for each thing compared, each cell a check, a
	 * dash or a short note, the actions under them and a note after the table. It is a real table (column and row
	 * headings), kept inside a focusable scrolling region so a phone pans the options without the page scrolling
	 * sideways; the first column stays put while it does.
	 *
	 * The third and fourth options each show only while they have a name. A check or a dash is an icon named for screen
	 * readers with the Included and Not included labels.
	 */

	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Compare your options',
		headingLevel = 'h2',
		lead = 'Choose how often you pay and how far ahead you can book. The classes and teachers are the same.',
		planOne = { name: 'Drop-in', price: '$18', period: 'per class', actionLabel: '', actionLink: null },
		planTwo = { name: 'Ten-class pass', price: '$150', period: 'for ten classes', actionLabel: '', actionLink: null },
		planThree = { name: 'Monthly membership', price: '$89', period: 'per month', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Most chosen',
		features,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'If you’re unsure which pass to choose, tell us how often you’d like to come.',
		scrollHint = 'Scroll sideways to compare the plans.',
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

	const acts = (plan) => has(plan?.actionLabel) && has(plan?.actionLink);
	const filled = (plan) => has(plan?.name) || has(plan?.price) || has(plan?.period) || acts(plan);

	/** The plans compared, each with the key its features' values go by (`one`, and `oneNote` for its note). */
	const plans = $derived(
		[
			filled(planOne) && { ...planOne, key: 'one' },
			filled(planTwo) && { ...planTwo, key: 'two' },
			has(planThree?.name) && { ...planThree, key: 'three' },
			has(planFour?.name) && { ...planFour, key: 'four' }
		].filter(Boolean)
	);
	const actions = $derived(plans.some(acts));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const subject = $derived(has(heading) ? heading : plans.map((p) => p.name || p.price || p.period || p.actionLabel).join(', '));

	// A keyboard can pan the comparison while it overflows. A table that fits needs no extra stop.
	const uid = $props.id();
	let viewportWidth = $state(0);
	let tableWidth = $state(0);
	const scrolls = $derived(tableWidth > viewportWidth);
</script>

{#if hasIntro || plans.length || has(note) || so_editing}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if plans.length}
			{#if scrolls && has(scrollHint)}
				<p class="compare__hint" id={uid} data-so-text={so_text?.('scrollHint')}>{scrollHint}</p>
			{/if}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Arrow keys pan the comparison while it overflows.) -->
			<div
				class={['compare__scroll', has(features) && 'compare__scroll--features']}
				role="region"
				aria-label={subject}
				aria-describedby={scrolls && has(scrollHint) ? uid : undefined}
				tabindex={!viewportWidth || scrolls ? 0 : undefined}
				bind:clientWidth={viewportWidth}
				style:--compare-plans={plans.length}
			>
				<table class="compare__table" bind:offsetWidth={tableWidth}>
					<thead>
						<tr class={['compare__plans', so_o?.plans]}>
							{#if has(features)}<td class="compare__key"></td>{/if}
							{#each plans as plan (plan.key)}
								<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--marked', so_o?.plan]}>
									{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
									{#if has(plan.name)}<p class="compare__plan-name">{plan.name}</p>{/if}
									{#if has(plan.price)}<p class={['compare__price', so_o?.price]}><bdi>{plan.price}</bdi></p>{/if}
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
										<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--marked', so_o?.cell]}>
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
								{#if has(features)}<td class="compare__key"></td>{/if}
								{#each plans as plan (plan.key)}
									<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--marked']}>
										{#if acts(plan)}
											<SoLink
												link={plan.actionLink}
												aria-label={has(plan.name) && !plan.actionLabel.includes(plan.name) ? [plan.actionLabel, plan.name].join(' · ') : undefined}
												appearance={plan.key === variant_highlight ? 'primary' : 'secondary'}
												class={['compare__action', so_o?.action]}>{plan.actionLabel}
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
	:where(.compare) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.compare--tone-default) {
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.compare {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.compare__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.compare__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.compare__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The table sits in a scrolling region that a keyboard can focus; the first column stays while the others pan. */
	.compare__hint {
		margin-block-end: var(--so-space-xs);
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
	}
	.compare__scroll {
		--compare-stub: 0px;
		overflow-x: auto;
		scroll-padding-inline-start: var(--compare-stub);
		border: 1px solid var(--sx-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--sx-panel);
	}
	/* Leave enough of a narrow screen for a whole plan alongside the pinned feature. */
	.compare__scroll:where(.compare__scroll--features) {
		--compare-stub: clamp(min(9rem, 40cqi), calc(var(--compare-feature-width) * 1cqi), 40cqi);
	}
	.compare__table {
		width: 100%;
		--compare-plan-width: clamp(8rem, 100cqi - var(--compare-stub) - 2px, 11rem);
		min-width: calc(var(--compare-stub) + var(--compare-plans) * var(--compare-plan-width));
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
	}
	.compare__plan {
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
		text-align: start;
		vertical-align: bottom;
		font-weight: inherit;
	}
	.compare__flag {
		margin-block-end: var(--so-space-xs);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.compare__plan-name {
		overflow-wrap: anywhere;
		hyphens: auto;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.compare__price {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-stat-weight);
	}
	.compare__period {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
	}
	.compare__inner {
		--compare-feature-width: 30;
		container-type: inline-size;
	}
	.compare__key,
	.compare__feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		width: var(--compare-stub);
		background-color: var(--so-color-surface);
	}
	.compare__feature {
		padding: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
		text-align: start;
		font-weight: inherit;
	}
	:where(.compare--tone-inverse) .compare__key,
	:where(.compare--tone-inverse) .compare__feature {
		background-color: var(--so-color-inverse);
	}
	.compare__feature-name {
		font-weight: var(--so-text-button-weight);
	}
	.compare__detail {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.compare__cell,
	.compare__action-cell {
		padding: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
		vertical-align: middle;
	}
	.compare__value-note {
		font-size: var(--so-text-small-size);
	}
	:global(.compare__yes) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:global(.compare__no) {
		color: var(--sx-quiet);
	}
	.compare__action-cell {
		border-block-end: 0;
	}
	/* The option the owner marked: a quiet brand tint down its column, and the label above its name. */
	.compare__plan--marked,
	.compare__cell--marked {
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 8%, transparent);
	}
	:global(.compare__action) {
		width: 100%;
	}
	.compare__note {
		max-width: 27em;
		margin-block-start: var(--so-space-lg);
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	@container (max-width: 48rem) {
		.compare__feature,
		.compare__cell,
		.compare__action-cell,
		.compare__plan {
			padding-inline: var(--so-space-xs);
		}
		.compare__plan-name {
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
		}
		:where(.compare__action-cell) :global(.compare__action) {
			padding-inline: var(--so-space-xs);
		}
	}
	.compare__scroll:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
</style>
