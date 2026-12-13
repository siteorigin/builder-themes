<script>
	/** A fee schedule with two payment periods. Each amount stays with the terms on which it is offered. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'Pay each month or once a year',
		headingLevel = 'h2',
		lead = 'The service is the same either way. We send you the fee in writing and give you a month to decide.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Yearly',
		switchLabel = 'Billing period',
		showBoth = false,
		startWith = 'monthly',
		plans,
		noteLabel = '',
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		compact = true,
		quiet = false,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const included = (plan) => has(plan.name) || has(plan.description) || has(plan.monthlyPrice) || has(plan.annualPrice)
		|| has(plan.features) || action(plan);
	const fees = $derived((plans ?? []).filter(included));
	const empty = $derived(!hasIntro && !fees.length && !has(note));

	// A service available in just one period keeps that price and its label in both views.
	// Offer a choice only when it changes at least one row and the labels distinguish it.
	const paired = (plan) => has(plan.monthlyPrice) && has(plan.annualPrice);
	const periods = $derived(has(monthlyLabel) && has(annualLabel) && monthlyLabel.trim() !== annualLabel.trim());
	const switchable = $derived(!showBoth && periods && fees.some(paired));
	const uid = $props.id();
	let selected = $state(null);
	const period = $derived(selected ?? startWith);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'billing', !empty && 'so-section', compact && 'billing--compact',
		`billing--tone-${variant_tone}`, `billing--layout-${variant_layout}`, so_o?.root, className
	]}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['billing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if switchable}
			<div
				class={['billing__switch', 'so-choice-group', so_o?.switch]}
				role="group"
				aria-label={has(switchLabel) ? switchLabel : [monthlyLabel, annualLabel].join(' · ')}
			>
				<SoLink
					data-so-text={so_text?.('monthlyLabel')}
					appearance="secondary"
					so_control
					aria-controls={uid}
					aria-pressed={period === 'monthly'}
					onclick={() => (selected = 'monthly')}
					class={['billing__option', so_o?.option]}
				>{monthlyLabel}</SoLink>
				<SoLink
					data-so-text={so_text?.('annualLabel')}
					appearance="secondary"
					so_control
					aria-controls={uid}
					aria-pressed={period === 'annual'}
					onclick={() => (selected = 'annual')}
					class={['billing__option', so_o?.option]}
				>{annualLabel}</SoLink>
			</div>
		{/if}
		{#if fees.length}
			<ul id={uid} role="list" class={['billing__plans', has(note) && 'billing__plans--noted', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if included(plan)}
						{@const marked = has(plan.name) && has(plan.badge)}
						<li class={['billing__plan', marked && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || has(plan.description)}
								<div class="billing__service">
									{#if has(plan.name)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{/if}
									{#if marked}
										<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>
									{/if}
									{#if has(plan.description)}
										<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>
									{/if}
								</div>
							{/if}
							{#if has(plan.monthlyPrice) || has(plan.annualPrice)}
								{@const switches = paired(plan) && switchable}
								<div class={['billing__cost', switches && 'billing__cost--switched']}>
									{#if has(plan.monthlyPrice)}
										<p class={['billing__price-row', switches && period !== 'monthly' && 'so-state-off']}>
											{#if has(monthlyLabel)}<span class="billing__label">{monthlyLabel}</span>{/if}
											<span data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.monthlyPrice}</bdi></span>
											{#if has(plan.monthlyNote)}
												<span data-so-text={so_text?.('plans.monthlyNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.monthlyNote}</span>
											{/if}
										</p>
									{/if}
									{#if has(plan.annualPrice)}
										<p class={['billing__price-row', switches && period !== 'annual' && 'so-state-off']}>
											{#if has(annualLabel)}<span class="billing__label">{annualLabel}</span>{/if}
											<span data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.annualPrice}</bdi></span>
											{#if has(plan.annualNote)}
												<span data-so-text={so_text?.('plans.annualNote', plan.id)} class={['billing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.annualNote}</span>
											{/if}
										</p>
									{/if}
								</div>
							{/if}
							{#if has(plan.features) || action(plan)}
								<div class={['billing__detail', so_o?.detail, so_oi?.[plan.id]?.detail]}>
									{#if has(plan.features)}
										<div class={['billing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
											<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
										</div>
									{/if}
									{#if action(plan)}
										<SoLink
											data-so-text={so_text?.('plans.actionLabel', plan.id)}
											link={plan.actionLink}
											appearance={quiet ? 'text' : marked ? 'primary' : 'secondary'}
											class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}
										>{plan.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(note)}
			<div class={['billing__note', so_o?.note]} role="note">
				{#if has(noteLabel)}<p data-so-text={so_text?.('noteLabel')} class={['billing__note-label', so_o?.noteLabel]}>{noteLabel}</p>{/if}
				<p data-so-text={so_text?.('note')} class="billing__note-text">{@render prose(note)}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	.billing {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		container: charges / inline-size;
		overflow-wrap: anywhere;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.billing:where([hidden]) {
		display: none;
	}
	:where(.billing) {
		--billing-mark: var(--so-color-brand);
		--billing-rule: var(--so-color-border);
	}
	:where(.billing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.billing--tone-sheet) {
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
	:where(.billing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--billing-mark: var(--so-color-accent);
		--billing-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.billing--tone-muted) {
		--billing-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.billing__eyebrow,
	.billing__badge,
	.billing__note-label {
		color: var(--billing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.billing__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.billing__eyebrow) + .billing__heading {
		margin-block-start: var(--so-space-xs);
	}
	.billing__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.billing__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* One dark line above the whole schedule. The rules between services are lighter. */
	.billing__plans {
		--billing-name-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.billing__plans--noted {
		border-block-end: 1px solid var(--billing-rule);
	}
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		align-content: start;
		align-items: start;
		padding-block: var(--so-space-md);
	}
	:where(.billing__plan + *).billing__plan {
		border-block-start: 1px solid var(--billing-rule);
	}
	.billing__service {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.billing__badge {
		order: -1;
	}
	.billing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.billing__description {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* Set each fee in tabular figures. Keep the terms beside the price even when they wrap. */
	.billing__price-row {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.billing__price {
		display: inline-block;
		max-width: 100%;
		font-variant-numeric: lining-nums tabular-nums;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.billing__plan--featured) .billing__price {
		color: var(--billing-mark);
	}
	.billing__detail {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.billing__features,
	.billing__note-text {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.billing__note {
		display: grid;
		gap: var(--so-space-xs);
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.billing__detail) :global(.billing__action) {
		max-width: 100%;
		min-height: 44px;
	}

	/* The two dates or payment periods are names in the printed list, buttons on screen. */
	.billing__switch {
		display: none;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		justify-self: start;
		min-width: 0;
		max-width: 100%;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.billing__switch) :global(.billing__option) {
		width: 100%;
		min-width: 0;
		min-height: 44px;
		max-width: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
		border-radius: calc(var(--so-radius-sm) - 1px);
	}
	.billing__cost {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		min-width: 0;
	}
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.billing__label {
		flex-basis: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	@media screen {
		:global(:where(.so-js)) .billing__switch {
			display: grid;
		}
		:global(:where(.so-js)) :where(.billing__cost--switched) .billing__label {
			display: none;
		}
	}
	@container charges (width < 24rem) {
		:where(.billing__switch) :global(.billing__option) {
			padding-inline: var(--so-space-xs);
		}
	}
	/* On a phone, a short list of inclusions can read as one sentence. An ordered list
	   always keeps its numbers. */
	@container charges (width < 44rem) {
		:where(.billing--compact) .billing__features :global(:where(ul)) {
			display: block;
			padding: 0;
		}
		:where(.billing--compact) .billing__features :global(:where(ul > li)) {
			display: inline;
			padding: 0;
		}
		:where(.billing--compact) .billing__features :global(:where(ul > li)::before),
		:where(.billing--compact) .billing__features :global(:where(ul > li)::after) {
			content: none;
		}
		:where(.billing--compact) .billing__features :global(:where(ul > li):where(:not(:last-child))::after) {
			content: ' · ';
			position: static;
			border: 0;
			transform: none;
		}
		:where(.billing__detail) :global(.billing__action:where(:not(.so-btn--text))) {
			width: 100%;
		}
	}

	/* On wider rows, two columns above the inclusions, then three aligned across the row.
	   Drop a column when no service uses it. */
	@container charges (min-width: 44rem) {
		.billing__plan {
			padding-block: var(--so-space-xl);
		}
		:where(.billing--layout-default .billing__plans:has(.billing__service):has(.billing__cost)) .billing__plan {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.billing--layout-default .billing__plans:has(.billing__service):has(.billing__cost)) .billing__cost {
			grid-column: 2;
		}
		:where(.billing--layout-default) .billing__detail {
			grid-column: 1 / -1;
		}
	}
	@container charges (min-width: 58rem) {
		:where(.billing--layout-default .billing__plans:has(.billing__service):has(.billing__cost):has(.billing__detail)) .billing__plan {
			--billing-measure: calc(100% - 2 * var(--so-grid-gutter));
			grid-template-columns:
				minmax(0, calc(var(--billing-measure) * var(--billing-name-share) / 12))
				minmax(0, calc(var(--billing-measure) / 4))
				minmax(0, 1fr);
		}
		:where(.billing--layout-default .billing__plans:has(.billing__service):has(.billing__cost)) .billing__detail {
			grid-column: 3;
		}
	}

	/* Across restores a line above each service. Three shared rows align the fees, names and
	   inclusions, including when one plan has no price or has no list. */
	:where(.billing--layout-across) .billing__cost {
		order: -1;
	}
	:where(.billing--layout-across) .billing__price {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container charges (min-width: 39rem) {
		:where(.billing--layout-across) .billing__plans {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
		:where(.billing--layout-across) .billing__plan {
			border-block-start: 1px solid currentColor;
			grid-row: span 3;
			grid-template-rows: subgrid;
		}
		:where(.billing--layout-across) .billing__cost {
			grid-row: 1;
		}
		:where(.billing--layout-across) .billing__service {
			grid-row: 2;
		}
		:where(.billing--layout-across) .billing__detail {
			grid-row: 3;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			align-self: stretch;
		}
		:where(.billing--layout-across .billing__detail) :global(.billing__action) {
			margin-block-start: auto;
		}
		:where(.billing--layout-across .billing__plans:has(.billing__badge)) .billing__service:where(:not(:has(.billing__badge))) {
			padding-block-start: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height) + var(--so-space-xs));
		}
	}
	@media print {
		.billing__plan {
			break-inside: avoid;
		}
	}
</style>
