<script>
	/** A schedule of fees. The service, price and inclusions share a row or align down facing columns. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'How we are paid',
		headingLevel = 'h2',
		lead = 'Our fees are agreed in writing before any work begins. We take no commission from any product we recommend.',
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
	const included = (plan) => has(plan.name) || has(plan.description) || has(plan.price) || has(plan.priceNote)
		|| has(plan.features) || action(plan);
	const fees = $derived((plans ?? []).filter(included));
	const empty = $derived(!hasIntro && !fees.length && !has(note));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'pricing', !empty && 'so-section', compact && 'pricing--compact',
		`pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className
	]}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['pricing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if fees.length}
			<ul role="list" class={['pricing__plans', has(note) && 'pricing__plans--noted', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if included(plan)}
						{@const marked = has(plan.name) && has(plan.badge)}
						<li class={['pricing__plan', marked && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || has(plan.description)}
								<div class="pricing__service">
									{#if has(plan.name)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{/if}
									{#if marked}
										<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>
									{/if}
									{#if has(plan.description)}
										<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>
									{/if}
								</div>
							{/if}
							{#if has(plan.price) || has(plan.priceNote)}
								<p class="pricing__cost pricing__price-row">
									{#if has(plan.price)}
										<span class="pricing__fee">
											{#if has(plan.pricePrefix)}
												<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class={['pricing__prefix', so_o?.prefix, so_oi?.[plan.id]?.prefix]}>{plan.pricePrefix}</span>{' '}
											{/if}
											<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.price}</bdi></span>
											{#if has(plan.period)}
												{' '}<span data-so-text={so_text?.('plans.period', plan.id)} class={['pricing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.period}</span>
											{/if}
										</span>
									{/if}
									{#if has(plan.priceNote)}
										<span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span>
									{/if}
								</p>
							{/if}
							{#if has(plan.features) || action(plan)}
								<div class={['pricing__detail', so_o?.detail, so_oi?.[plan.id]?.detail]}>
									{#if has(plan.features)}
										<div class={['pricing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
											<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
										</div>
									{/if}
									{#if action(plan)}
										<SoLink
											data-so-text={so_text?.('plans.actionLabel', plan.id)}
											link={plan.actionLink}
											appearance={quiet ? 'text' : marked ? 'primary' : 'secondary'}
											class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}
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
			<div class={['pricing__note', so_o?.note]} role="note">
				{#if has(noteLabel)}<p data-so-text={so_text?.('noteLabel')} class={['pricing__note-label', so_o?.noteLabel]}>{noteLabel}</p>{/if}
				<p data-so-text={so_text?.('note')} class="pricing__note-text">{@render prose(note)}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	.pricing {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		container: charges / inline-size;
		overflow-wrap: anywhere;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.pricing:where([hidden]) {
		display: none;
	}
	:where(.pricing) {
		--pricing-mark: var(--so-color-brand);
		--pricing-rule: var(--so-color-border);
	}
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.pricing--tone-sheet) {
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
	:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pricing-mark: var(--so-color-accent);
		--pricing-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.pricing--tone-muted) {
		--pricing-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.pricing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.pricing__eyebrow,
	.pricing__badge,
	.pricing__note-label {
		color: var(--pricing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.pricing__eyebrow) + .pricing__heading {
		margin-block-start: var(--so-space-xs);
	}
	.pricing__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.pricing__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* One dark line above the whole schedule. The rules between services are lighter. */
	.pricing__plans {
		--pricing-name-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.pricing__plans--noted {
		border-block-end: 1px solid var(--pricing-rule);
	}
	.pricing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		align-content: start;
		align-items: start;
		padding-block: var(--so-space-md);
	}
	:where(.pricing__plan + *).pricing__plan {
		border-block-start: 1px solid var(--pricing-rule);
	}
	.pricing__service {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.pricing__badge {
		order: -1;
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.pricing__description {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* Set each fee in tabular figures. Keep the terms beside the price even when they wrap. */
	.pricing__price-row {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.pricing__price {
		display: inline-block;
		max-width: 100%;
		font-variant-numeric: lining-nums tabular-nums;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.pricing__plan--featured) .pricing__price {
		color: var(--pricing-mark);
	}
	.pricing__detail {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.pricing__features,
	.pricing__note-text {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.pricing__note {
		display: grid;
		gap: var(--so-space-xs);
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.pricing__detail) :global(.pricing__action) {
		max-width: 100%;
		min-height: 44px;
	}
	.pricing__fee {
		display: block;
		max-width: 100%;
		text-wrap: pretty;
	}
	.pricing__price-note {
		display: block;
	}
	:where(.pricing__fee) + .pricing__price-note {
		margin-block-start: var(--so-space-2xs);
	}
	:where(.pricing--layout-across) .pricing__prefix {
		display: block;
	}
	@container charges (min-width: 39rem) {
		:where(.pricing--layout-across .pricing__plans:has(.pricing__prefix)) .pricing__fee:where(:not(:has(.pricing__prefix))) {
			padding-block-start: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		}
	}
	@container charges (min-width: 44rem) {
		.pricing__prefix {
			display: block;
		}
		:where(.pricing--layout-default) .pricing__price {
			font-size: min(calc(var(--so-text-h3-size) * 1.35), calc(var(--so-text-h2-size) * 0.9));
		}
	}

	/* Like a bill, the name starts the line and the fee finishes it. A long price can take
	   the next line instead of squeezing a name to a few letters or forcing a period off screen. */
	@container charges (width < 44rem) {
		:where(.pricing--layout-default) .pricing__plan {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			gap: var(--so-space-xs);
		}
		:where(.pricing--layout-default) .pricing__service,
		:where(.pricing--layout-default) .pricing__cost {
			display: contents;
		}
		:where(.pricing--layout-default) .pricing__badge {
			order: -2;
			flex-basis: 100%;
		}
		:where(.pricing--layout-default) .pricing__name {
			order: -1;
			flex: 1 1 min(10ch, 100%);
			min-width: 0;
			text-wrap: balance;
		}
		:where(.pricing--layout-default) .pricing__fee {
			order: -1;
			text-align: end;
			margin-inline-start: auto;
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		:where(.pricing--layout-default) :is(.pricing__description, .pricing__price-note, .pricing__detail) {
			flex-basis: 100%;
		}
		:where(.pricing--layout-default) .pricing__price-note {
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
	}
	/* On a phone, a short list of inclusions can read as one sentence. An ordered list
	   always keeps its numbers. */
	@container charges (width < 44rem) {
		:where(.pricing--compact) .pricing__features :global(:where(ul)) {
			display: block;
			padding: 0;
		}
		:where(.pricing--compact) .pricing__features :global(:where(ul > li)) {
			display: inline;
			padding: 0;
		}
		:where(.pricing--compact) .pricing__features :global(:where(ul > li)::before),
		:where(.pricing--compact) .pricing__features :global(:where(ul > li)::after) {
			content: none;
		}
		:where(.pricing--compact) .pricing__features :global(:where(ul > li):where(:not(:last-child))::after) {
			content: ' · ';
			position: static;
			border: 0;
			transform: none;
		}
		:where(.pricing__detail) :global(.pricing__action:where(:not(.so-btn--text))) {
			width: 100%;
		}
	}

	/* On wider rows, two columns above the inclusions, then three aligned across the row.
	   Drop a column when no service uses it. */
	@container charges (min-width: 44rem) {
		.pricing__plan {
			padding-block: var(--so-space-xl);
		}
		:where(.pricing--layout-default .pricing__plans:has(.pricing__service):has(.pricing__cost)) .pricing__plan {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.pricing--layout-default .pricing__plans:has(.pricing__service):has(.pricing__cost)) .pricing__cost {
			grid-column: 2;
		}
		:where(.pricing--layout-default) .pricing__detail {
			grid-column: 1 / -1;
		}
	}
	@container charges (min-width: 58rem) {
		:where(.pricing--layout-default .pricing__plans:has(.pricing__service):has(.pricing__cost):has(.pricing__detail)) .pricing__plan {
			--pricing-measure: calc(100% - 2 * var(--so-grid-gutter));
			grid-template-columns:
				minmax(0, calc(var(--pricing-measure) * var(--pricing-name-share) / 12))
				minmax(0, calc(var(--pricing-measure) / 4))
				minmax(0, 1fr);
		}
		:where(.pricing--layout-default .pricing__plans:has(.pricing__service):has(.pricing__cost)) .pricing__detail {
			grid-column: 3;
		}
	}

	/* Across restores a line above each service. Three shared rows align the fees, names and
	   inclusions, including when one plan has no price or has no list. */
	:where(.pricing--layout-across) .pricing__cost {
		order: -1;
	}
	:where(.pricing--layout-across) .pricing__price {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container charges (min-width: 39rem) {
		:where(.pricing--layout-across) .pricing__plans {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
		:where(.pricing--layout-across) .pricing__plan {
			border-block-start: 1px solid currentColor;
			grid-row: span 3;
			grid-template-rows: subgrid;
		}
		:where(.pricing--layout-across) .pricing__cost {
			grid-row: 1;
		}
		:where(.pricing--layout-across) .pricing__service {
			grid-row: 2;
		}
		:where(.pricing--layout-across) .pricing__detail {
			grid-row: 3;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			align-self: stretch;
		}
		:where(.pricing--layout-across .pricing__detail) :global(.pricing__action) {
			margin-block-start: auto;
		}
		:where(.pricing--layout-across .pricing__plans:has(.pricing__badge)) .pricing__service:where(:not(:has(.pricing__badge))) {
			padding-block-start: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height) + var(--so-space-xs));
		}
	}
	@media print {
		.pricing__plan {
			break-inside: avoid;
		}
	}
</style>
