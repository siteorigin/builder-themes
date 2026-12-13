<script>
	/**
	 * A visitor can compare the same places by any two price bases. Both columns stay in
	 * the document and carry their own labels in print or with scripts switched off.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Rates by the night or the week',
		headingLevel = 'h2',
		lead = 'Compare a single night with a seven-night stay. The rates below are examples for two guests.',
		firstLabel = 'By the night',
		secondLabel = 'By the week',
		switchLabel = 'Show rates',
		initialRate = 'first',
		showTogether = false,
		missingLabel = 'No rate listed',
		plans,
		note = '',
		termsLabel = '',
		termsLink = null,
		variant_layout = 'rows',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${Math.min(has(heading) ? level + 1 : level, 6)}`);
	const entries = $derived((plans ?? []).filter((plan) => has(plan.name)));
	const columns = $derived(variant_layout === 'columns' && entries.length > 1);
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const terms = $derived(has(termsLabel) && (has(termsLink) || so_editing));
	const uid = $props.id();
	const first = $derived(entries.some((plan) => has(plan.firstPrice)));
	const second = $derived(entries.some((plan) => has(plan.secondPrice)));
	// A single period, or two indistinguishable buttons, needs no switch.
	const switchable = $derived(!showTogether && first && second && has(firstLabel) && has(secondLabel)
		&& firstLabel.trim() !== secondLabel.trim());
	let chosen = $state(null);
	const selected = $derived(chosen ?? initialRate);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || entries.length || so_editing}
	<section
		class={['billing', 'so-section', `billing--tone-${variant_tone}`, columns && 'billing--columns', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['billing__inner', so_o?.container]}>
			{#if hasIntro || switchable}
				<div class={['billing__top', !hasIntro && 'billing__top--switch', hasIntro && switchable && 'billing__top--split']}>
					{#if hasIntro}
						<div class="billing__intro-cell">
							<div class={['billing__intro', so_o?.intro]}>
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
								{/if}
								{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
							</div>
						</div>
					{/if}
					{#if switchable}
						<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Show rates'}>
							<SoLink
								data-so-text={so_text?.('firstLabel')}
								link={null}
								appearance="secondary"
								so_control
								aria-pressed={selected === 'first'}
								aria-controls={uid}
								onclick={() => (chosen = 'first')}
								class={['billing__option', so_o?.option]}>{firstLabel}</SoLink
							>
							<SoLink
								data-so-text={so_text?.('secondLabel')}
								link={null}
								appearance="secondary"
								so_control
								aria-pressed={selected === 'second'}
								aria-controls={uid}
								onclick={() => (chosen = 'second')}
								class={['billing__option', so_o?.option]}>{secondLabel}</SoLink
							>
						</div>
					{/if}
				</div>
			{/if}
			{#if entries.length}
				<ul
					class={['billing__plans', so_o?.grid]} role="list" id={uid}
					style:--billing-columns={columns && entries.length !== 2 && entries.length !== 4 ? 3 : 2}
				>
					{#each plans as plan (plan.id)}
						{#if has(plan.name)}
							{@const featured = has(plan.badge)}
							{@const buy = linked(plan) || has(plan.firstPrice) || has(plan.secondPrice) || ((first || second) && has(missingLabel))}
							<li class={[
								'billing__plan', featured && 'billing__plan--featured',
								!has(plan.features) && 'billing__plan--bare', !buy && 'billing__plan--details',
								so_o?.plan, so_oi?.[plan.id]?.plan
							]}>
								<div class={['billing__head', so_o?.planHeader, so_oi?.[plan.id]?.planHeader]}>
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
									{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								</div>
								{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="billing__features" />{/if}
								{#if buy}
									<div class={['billing__buy', so_o?.purchaseStack, so_oi?.[plan.id]?.purchaseStack]}>
										{#if first && (has(plan.firstPrice) || has(missingLabel))}
											<p class={['billing__price-row', switchable && selected !== 'first' && 'so-state-off']}>
												{#if has(firstLabel)}<span class={['billing__basis', switchable && 'billing__basis--switched']}>{firstLabel}</span>{/if}
												{#if has(plan.firstPrice)}
													<span data-so-text={so_text?.('plans.firstPrice', plan.id)} dir="auto" class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.firstPrice}</span>
													{#if has(plan.firstNote)}<span data-so-text={so_text?.('plans.firstNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.firstNote}</span>{/if}
												{:else}
													<span class="billing__price-note">{missingLabel}</span>
												{/if}
											</p>
										{/if}
										{#if second && (has(plan.secondPrice) || has(missingLabel))}
											<p class={['billing__price-row', switchable && selected !== 'second' && 'so-state-off']}>
												{#if has(secondLabel)}<span class={['billing__basis', switchable && 'billing__basis--switched']}>{secondLabel}</span>{/if}
												{#if has(plan.secondPrice)}
													<span data-so-text={so_text?.('plans.secondPrice', plan.id)} dir="auto" class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.secondPrice}</span>
													{#if has(plan.secondNote)}<span data-so-text={so_text?.('plans.secondNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.secondNote}</span>{/if}
												{:else}
													<span class="billing__price-note">{missingLabel}</span>
												{/if}
											</p>
										{/if}
										{#if linked(plan)}
											<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
				{#if has(note) || terms}
					<div class="billing__terms">
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['billing__note', so_o?.note]}>{note}</p>{/if}
						{#if terms}<SoLink data-so-text={so_text?.('termsLabel')} link={termsLink} appearance="text" class={['billing__terms-link', so_o?.terms]}>{termsLabel}</SoLink>{/if}
					</div>
				{/if}
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--billing-rule: var(--so-color-border);
		--billing-strong: var(--so-color-text);
		--billing-muted: var(--so-color-muted);
		--billing-accent: var(--so-color-brand);
	}
	.billing:where(.billing--tone-muted) {
		background: var(--so-color-surface-alt);
		--billing-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.billing:where(.billing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--billing-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--billing-strong: var(--so-color-on-inverse);
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--billing-accent: var(--so-color-accent);
	}

	.billing__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.billing__top {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.billing__intro-cell {
		min-inline-size: 0;
	}
	.billing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--billing-accent);
	}
	.billing__heading {
		max-width: 24ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.billing__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--billing-muted);
	}

	/* The switch is optional. Print and script-free pages keep both labelled prices. */
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		inline-size: fit-content;
		max-inline-size: 100%;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		border: 1px solid var(--billing-rule);
		border-radius: var(--so-radius-button);
	}
	:where(:global(:root:not(.so-js))) .billing__top--switch,
	:where(:global(:root:not(.so-js))) .billing__switch {
		display: none;
	}
	.billing__basis {
		flex-basis: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	@media screen {
		:global(:where(.so-js)) .billing__basis--switched {
			display: none;
		}
	}
	@media print {
		.billing__top--switch,
		.billing__switch {
			display: none;
		}
	}

	/* The rate sheet: a strong rule over the list, a hairline under every row. */
	.billing__plans {
		--billing-share: 3;
		container: waypost-billing / inline-size;
		inline-size: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--billing-strong);
	}
	.billing__plan {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--billing-rule);
	}
	/* The recommended plan: a short, heavier bar over the start of its rule. */
	.billing__plan:where(.billing__plan--featured)::before {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-2xs) / -2);
		inset-inline-start: 0;
		inline-size: var(--so-space-3xl);
		block-size: var(--so-space-2xs);
		background: var(--billing-accent);
	}

	.billing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.billing__badge {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--billing-accent);
	}
	/* A small square mark and a text label: the recommendation never rests on colour alone. */
	.billing__badge::before {
		content: '';
		display: inline-block;
		inline-size: 0.6em;
		block-size: 0.6em;
		margin-inline-end: var(--so-space-xs);
		background: currentColor;
	}
	.billing__description {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--billing-muted);
	}

	.billing__buy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.billing__price-row {
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-2xs);
		margin: 0;
	}
	.billing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.billing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--billing-muted);
	}

	:where(.billing__plan) :global(.billing__features) {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	@container (min-width: 54rem) {
		.billing__top--split {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(44%);
			align-items: end;
			gap: var(--so-space-2xl);
		}
	}
	.billing__terms {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.billing__note {
		max-inline-size: var(--so-container-reading);
		color: var(--billing-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.billing__terms) :global(.billing__terms-link) {
		min-block-size: 44px;
	}
	@container waypost-billing (min-width: 36rem) {
		:where(.billing:not(.billing--columns)) .billing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.billing:not(.billing--columns) .billing__plan) :global(.billing__features) {
			grid-column: 1;
		}
		:where(.billing:not(.billing--columns)) .billing__buy {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.billing__plan--details.billing__plan--bare) .billing__head {
			grid-column: 1 / -1;
		}
		:where(.billing:not(.billing--columns) .billing__plan--details) :global(.billing__features) {
			grid-column: 2;
			grid-row: 1;
		}
	}
	@container waypost-billing (min-width: 56rem) {
		:where(.billing:not(.billing--columns)) .billing__plan {
			--billing-end: calc((100% - 2 * var(--so-space-2xl)) * var(--billing-share) / 12);
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, var(--billing-end));
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-2xl);
		}
		:where(.billing:not(.billing--columns)) .billing__plan:where(.billing__plan--bare) {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--billing-end));
		}
		:where(.billing:not(.billing--columns)) .billing__plan:where(.billing__plan--details) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:where(.billing:not(.billing--columns) .billing__plan) :global(.billing__features) {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.billing:not(.billing--columns)) .billing__buy {
			grid-column: -2;
			grid-row: 1;
		}
	}

	/* Each column keeps a separate rule. Align inclusions and price rows across a shelf. */
	:where(.billing--columns) .billing__plans {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem,
			(100% - (var(--billing-columns) - 1) * var(--so-grid-gutter)) / var(--billing-columns)
		)), 1fr));
		column-gap: var(--so-grid-gutter);
		border: 0;
	}
	:where(.billing--columns) .billing__plan {
		border-block-start: 1px solid var(--billing-strong);
		border-block-end: 0;
		align-content: start;
	}
	:where(.billing--columns) .billing__badge {
		order: 1;
	}
	:where(.billing--columns) :global(.billing__action) {
		margin-block-start: auto;
	}
	@supports (grid-template-rows: subgrid) {
		@container waypost-billing (min-width: 36rem) {
			:where(.billing--columns) .billing__plan {
				grid-template-rows: subgrid;
				grid-row: span 3;
			}
			:where(.billing--columns) .billing__buy {
				grid-row: 3;
			}
		}
	}
</style>
