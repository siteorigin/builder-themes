<script>
	/**
	 * Keep each plan with its own feature column, even when another name is cleared.
	 * On a phone one plan fits beside the row names. The rest can be reached by touch,
	 * keyboard or the two arrows. The table itself works without script.
	 */
	import { visitorText } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Compare the rooms',
		headingLevel = 'h2',
		lead = 'Compare beds, breakfast and outside space. Prices are examples for two guests.',
		planOne = { name: 'Garden room', price: 'From £145', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planTwo = { name: 'Loft suite', price: 'From £245', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planThree = { name: 'The gatehouse', price: 'From £390', period: 'a night, illustrative', actionLabel: '', actionLink: null },
		planFour = { name: '', price: '', period: '', actionLabel: '', actionLink: null },
		highlightLabel = 'Recommended',
		features,
		showWords = false,
		includedLabel = 'Included',
		excludedLabel = 'Not included',
		note = 'Ask about extra beds and the rate for your dates.',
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
			{ ...planThree, key: 'three' },
			{ ...planFour, key: 'four' }
		].filter((plan) => has(plan.name))
	);
	const hasAction = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const withRows = $derived(features?.some((row) => has(row.feature)));
	const actions = $derived(plans.some(hasAction));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** What names the scrolling region: the section's heading, else the plans it compares. */
	const regionName = $derived(has(heading) ? heading : plans.map((plan) => plan.name).filter(has).join(', '));

	const text = visitorText();
	const uid = $props.id();
	let sheet = $state();
	let width = $state(0);
	let total = $state(0);
	let edge = $state(0);
	let controlsHeight = $state(0);
	let offset = $state(0);
	const overflow = $derived(total > width + 1);
	const pinned = $derived(withRows ? edge : 0);
	const column = $derived(plans.length ? (total - pinned) / plans.length : 0);
	const first = $derived(column ? Math.min(plans.length - 1, Math.max(0, Math.ceil((offset - 1) / column))) : 0);
	const last = $derived(column ? Math.min(plans.length, Math.max(first + 1, Math.floor((offset + width - pinned + 1) / column))) : 0);
	const previous = $derived(offset > 1);
	const next = $derived(offset < total - width - 1);

	// Measure one column in the current type size. Logical start is the right edge in RTL.
	const direction = () => getComputedStyle(sheet).direction === 'rtl' ? -1 : 1;
	function move(step) {
		const index = step > 0 ? Math.floor((offset + 1) / column) + 1 : Math.ceil((offset - 1) / column) - 1;
		sheet.scrollTo({ left: direction() * index * column });
	}

	// Native focus scrolling can stop with just the edge of the next link in view.
	function reveal(event) {
		if (!overflow) return;
		const cell = event.target.closest('td');
		if (!cell || !cell.closest('tfoot')) return;
		const region = sheet.getBoundingClientRect();
		const box = cell.getBoundingClientRect();
		const start = direction() === -1 ? region.right - box.right : box.left - region.left;
		if (start < pinned - 1 || start + box.width > width + 1) {
			sheet.scrollBy({ left: direction() * (start - pinned) });
		}
	}
</script>

{#if hasIntro || plans.length || so_editing}
	<section
		class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--highlight-${variant_highlight}`, so_o?.root, className]}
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
				<!-- Put the arrows over the empty corner, outside the scroll area. Focusing a
				     button inside a pinned cell can otherwise move the table under it. -->
				<div class={['compare__sheet', withRows && 'compare__sheet--key']}>
					{#if overflow}
						<div class="compare__controls" role="group" bind:offsetHeight={controlsHeight} aria-label={regionName}>
							<bdi dir="ltr" class="compare__count" aria-hidden="true">{first + 1}{last > first + 1 ? `–${last}` : ''} / {plans.length}</bdi>
							<span class="so-visually-hidden" role="status">{plans.slice(first, last).map((plan) => plan.name).join(', ')}</span>
							<button type="button" class="compare__step so-carousel__step" aria-label={text().carouselPrevious}
								aria-disabled={!previous} aria-controls={uid} onclick={() => previous && move(-1)}>
								<SoIcon name="arrow-left" />
							</button>
							<button type="button" class="compare__step so-carousel__step" aria-label={text().carouselNext}
								aria-disabled={!next} aria-controls={uid} onclick={() => next && move(1)}>
								<SoIcon name="arrow-right" />
							</button>
						</div>
					{/if}
					<div
						class="compare__scroll"
						style:--compare-count={plans.length}
						id={uid} role="region" tabindex={overflow || !total ? 0 : undefined} aria-label={regionName}
						bind:this={sheet} bind:clientWidth={width} onfocusin={reveal} onscroll={() => (offset = Math.abs(sheet.scrollLeft))}
					>
						<table class="compare__table" aria-label={regionName} bind:offsetWidth={total}>
							<thead>
								<tr class={['compare__plans', so_o?.plans]}>
									{#if withRows}
										<td class="compare__corner" bind:offsetWidth={edge} style:--compare-controls={overflow ? `${controlsHeight}px` : undefined}></td>
									{/if}
									{#each plans as plan (plan.key)}
										<th scope="col" class={['compare__plan', plan.key === variant_highlight && 'compare__plan--highlight', so_o?.plan]}>
											{#if plan.key === variant_highlight && has(highlightLabel)}<p data-so-text={so_text?.('highlightLabel')} class="compare__flag">{highlightLabel}</p>{/if}
											<p class={['compare__plan-name', so_o?.planName]}>{plan.name}</p>
											{#if has(plan.price)}<p class={['compare__price', so_o?.price]}>{plan.price}</p>{/if}
											{#if has(plan.price) && has(plan.period)}<p class="compare__period">{plan.period}</p>{/if}
										</th>
									{/each}
								</tr>
							</thead>
							{#if withRows}
								<tbody>
									{#each features as row (row.id)}
										{#if has(row.feature)}
											<tr class="compare__row">
												<th scope="row" class={['compare__feature', so_o?.featureCell, so_oi?.[row.id]?.featureCell]}>
													<p data-so-text={so_text?.('features.feature', row.id)} class={['compare__feature-name', so_o?.feature, so_oi?.[row.id]?.feature]}>{row.feature}</p>
													{#if has(row.detail)}<p data-so-text={so_text?.('features.detail', row.id)} class={['compare__detail', so_o?.detail, so_oi?.[row.id]?.detail]}>{row.detail}</p>{/if}
												</th>
												{#each plans as plan (plan.key)}
													{@const value = row[plan.key]}
													{@const valueNote = row[`${plan.key}Note`]}
													<td class={['compare__cell', plan.key === variant_highlight && 'compare__cell--highlight', so_o?.cell]}>
														{#if value === 'included'}
															<SoIcon name="check" label={showWords ? undefined : has(includedLabel) ? includedLabel : 'Included'} class="compare__yes" />
															{#if showWords}<span>{has(includedLabel) ? includedLabel : 'Included'}</span>{/if}
														{:else if value === 'excluded'}
															<SoIcon name="minus" label={showWords ? undefined : has(excludedLabel) ? excludedLabel : 'Not included'} class="compare__no" />
															{#if showWords}<span>{has(excludedLabel) ? excludedLabel : 'Not included'}</span>{/if}
														{/if}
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
										{#if withRows}<td class="compare__corner"></td>{/if}
										{#each plans as plan (plan.key)}
											<td class={['compare__action-cell', plan.key === variant_highlight && 'compare__cell--highlight']}>
												{#if hasAction(plan)}
													<SoLink link={plan.actionLink} aria-label={`${plan.actionLabel} — ${plan.name}`} appearance="secondary" class={['compare__action', so_o?.action]}>{plan.actionLabel}</SoLink>
												{/if}
											</td>
										{/each}
									</tr>
								</tfoot>
							{/if}
						</table>
					</div>
				</div>
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>{/if}
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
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

	.compare__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		isolation: isolate;
		--compare-key: 0rem;
	}
	.compare__sheet:where(.compare__sheet--key) {
		--compare-key: min(45cqi, clamp(8rem, 40cqi, 12rem));
	}
	:where(.compare__sheet--key) .compare__scroll,
	:where(.compare__sheet--key) .compare__controls {
		grid-area: 1 / 1;
	}
	:where(.compare__sheet--key) .compare__controls {
		inline-size: var(--compare-key);
		justify-self: start;
		align-self: start;
		padding-block: var(--so-space-md);
		z-index: 2;
	}
	.compare__controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		align-items: center;
		padding-inline: var(--so-space-xs);
	}
	:where(.compare__sheet:not(.compare__sheet--key)) .compare__controls {
		justify-self: end;
	}
	.compare__count {
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
		color: var(--compare-muted);
	}
	:where(.compare__sheet--key) .compare__count {
		flex-basis: 100%;
	}
	.compare__step {
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	.compare__step:where([aria-disabled='true']) {
		opacity: 0.5;
		cursor: default;
	}
	.compare__step:where(:dir(rtl)) :global(svg) {
		transform: scaleX(-1);
	}

	/* The first track never gains width from a long name. At phone widths, reserve the
	   remaining measure for one complete plan, including its action and focus ring. */
	.compare__scroll {
		min-inline-size: 0;
		--compare-column: min(100cqi - var(--compare-key), 14rem);
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.compare__table {
		inline-size: max(100%, var(--compare-key) + var(--compare-count) * var(--compare-column));
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		text-align: start;
	}
	.compare__corner {
		inline-size: var(--compare-key);
		background: var(--compare-ground);
		border-block-end: 1px solid var(--compare-strong);
	}
	:where(.compare__actions) .compare__corner {
		border-block-end: 0;
	}

	/* Plan headings, a name, its price and its period, over the strong rule. */
	.compare__plan {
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

	/* Feature rows, the feature at the start in the strong column, a value under each plan. */
	.compare__row > * {
		border-block-end: 1px solid var(--compare-rule);
	}
	.compare__feature {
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
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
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
	:where(.compare__cell) :global(.compare__yes),
	:where(.compare__cell) :global(.compare__no) {
		display: inline-block;
		margin-inline-end: var(--so-space-2xs);
		vertical-align: middle;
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
		overflow-wrap: anywhere;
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

	@media screen {
		.compare__corner {
			height: var(--compare-controls, auto);
		}
		.compare__corner,
		.compare__feature {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
		}
		.compare__scroll {
			scroll-padding-inline-start: var(--compare-key);
			scroll-snap-type: x proximity;
		}
		.compare__plan {
			scroll-snap-align: start;
		}
	}
	@container (max-width: 36rem) {
		:global(:where(:root:not(.so-js))) .compare__scroll {
			--compare-column: min(90cqi - var(--compare-key), 12rem);
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-xs);
		}
		:where(.compare__action-cell) :global(.compare__action) {
			padding-inline: var(--so-space-xs);
		}
	}
	@container (min-width: 36rem) {
		.compare__scroll {
			--compare-column: 11.5rem;
		}
	}
	@container (min-width: 62rem) {
		.compare__sheet:where(.compare__sheet--key) {
			--compare-key: 26cqi;
		}
		.compare__plan,
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-lg);
		}
	}
	@media print {
		.compare__sheet {
			display: block;
		}
		.compare__controls {
			display: none;
		}
		.compare__scroll {
			overflow: visible;
		}
		.compare__table {
			inline-size: 100%;
		}
		.compare__corner {
			inline-size: 24%;
		}
		.compare__plan,
		.compare__feature,
		.compare__cell,
		.compare__action-cell {
			padding-inline: var(--so-space-2xs);
		}
		.compare__row {
			break-inside: avoid;
		}
	}
</style>
