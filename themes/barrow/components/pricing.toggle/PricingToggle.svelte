<script>
	/** Service memberships. A native pair of choices controls which fees and links are available. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Join the mending club',
		headingLevel = 'h2',
		lead = 'Learn a stitch at home or bring a piece to the studio.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		plans = [],
		variant_tone = 'default',
		variant_layout = 'shelf',
		so_eager = false,
		initialPeriod = 'monthly',
		unavailableLabel = 'Not offered',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const named = (plan) => has(plan.name);
	// Clearing the field can leave an empty paragraph or an empty list.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && (value.type === 'image' || value.type === 'hr' || readable(value.spans ?? value.items ?? value.rows ?? value.text));
	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const uid = $props.id();
	const monthly = $derived(plans.some((plan) => named(plan) && has(plan.monthlyPrice)));
	const annual = $derived(plans.some((plan) => named(plan) && has(plan.annualPrice)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['billing', 'so-section', `billing--tone-${variant_tone}`, `billing--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['billing__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['billing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['billing__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['billing__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['billing__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if monthly && annual}
			<fieldset class={['billing__switch', so_o?.switch]}>
				<legend class="so-visually-hidden">{has(switchLabel) ? switchLabel : 'Billing period'}</legend>
				<label class={['billing__option', so_o?.option]}>
					<input class="billing__choice" type="radio" name={uid + '-period'} value="monthly" checked={initialPeriod !== 'annual'} />
					{has(monthlyLabel) ? monthlyLabel : 'Monthly'}
				</label>
				<label class={['billing__option', so_o?.option]}>
					<input class="billing__choice billing__annual" type="radio" name={uid + '-period'} value="annual" checked={initialPeriod === 'annual'} />
					{has(annualLabel) ? annualLabel : 'Annual'}
				</label>
			</fieldset>
		{/if}
		{#if plans.some(named)}
			<ul class={['billing__grid', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if named(plan)}
						{@const featured = has(plan.badge)}
						<li class={['billing__plan', 'so-surface', featured && 'billing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.image)}
								<figure class={['billing__frame', so_o?.frame, so_oi?.[plan.id]?.frame]}>
									<SoImage image={plan.image} eager={so_eager} sizes="auto, (min-width: 64rem) 33vw, 100vw" fallbackAlt="" class={['billing__picture', so_o?.picture, so_oi?.[plan.id]?.picture]} />
								</figure>
							{/if}
							<div class="billing__details">
								<div class="billing__title">
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{#if featured}<span data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</span>{/if}
								</div>
								{#if has(plan.description)}
									<p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>
								{/if}
							</div>
							{#if has(plan.monthlyPrice) || has(plan.annualPrice)}
								<div class="billing__cost">
									{#if monthly}
										<div class={['billing__fee', annual && 'billing__fee--monthly']}>
											{#if has(plan.monthlyPrice)}
												<span dir="auto" data-so-text={so_text?.('plans.monthlyPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.monthlyPrice}</span>
												<span data-so-text={so_text?.('plans.monthlyNote', plan.id)}>{has(plan.monthlyNote) ? plan.monthlyNote : has(monthlyLabel) ? monthlyLabel : 'Monthly'}</span>
											{:else}
												{has(unavailableLabel) ? unavailableLabel : 'Not offered'}
											{/if}
										</div>
									{/if}
									{#if annual}
										<div class={['billing__fee', monthly && 'billing__fee--annual']}>
											{#if has(plan.annualPrice)}
												<span dir="auto" data-so-text={so_text?.('plans.annualPrice', plan.id)} class={['billing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.annualPrice}</span>
												<span data-so-text={so_text?.('plans.annualNote', plan.id)}>{has(plan.annualNote) ? plan.annualNote : has(annualLabel) ? annualLabel : 'Annual'}</span>
											{:else}
												{has(unavailableLabel) ? unavailableLabel : 'Not offered'}
											{/if}
										</div>
									{/if}
								</div>
							{/if}
							{#if readable(plan.features)}
								<div class={['billing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
									<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
								</div>
							{/if}
							{#if has(plan.actionLabel) && has(plan.actionLink)}
								{@const firstOnly = monthly && annual && has(plan.monthlyPrice) && !has(plan.annualPrice)}
								{@const secondOnly = monthly && annual && has(plan.annualPrice) && !has(plan.monthlyPrice)}
								<div class={['billing__actions', secondOnly && 'billing__fee--annual', firstOnly && 'billing__fee--monthly']}>
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.billing {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.billing:where(.billing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.billing:where(.billing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .billing:where(:not(:has(.billing__inner > *))) {
		display: none;
	}
	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: billing-options / inline-size;
	}
	.billing__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.billing--tone-inverse) .billing__eyebrow {
		color: var(--so-color-accent);
	}
	.billing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.billing__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.billing--tone-inverse) .billing__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.billing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.billing__plan {
		--offer-inset: clamp(var(--so-space-md), 2cqi, var(--so-space-lg));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		padding-block-end: var(--offer-inset);
		border: var(--so-border-default);
		border-block-start: 2px solid currentColor;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.billing__plan:where(.billing__plan--featured) {
		border-block-start-color: var(--so-color-brand);
	}
	.billing__frame {
		position: relative;
		min-width: 0;
		width: 100%;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.billing__frame) :global(.billing__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.billing__details,
	.billing__cost,
	.billing__actions,
	:where(.billing__plan) .billing__features {
		min-width: 0;
		margin-inline: var(--offer-inset);
		margin-block-start: var(--offer-inset);
	}
	.billing__title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	.billing__name {
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.billing__badge {
		max-width: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.billing__description {
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	.billing__cost {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		align-content: start;
		gap: var(--so-space-2xs) var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.billing__price {
		max-width: 100%;
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.billing__fee {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		max-width: 100%;
	}
	:where(.billing__inner:has(.billing__annual:checked)) .billing__fee--monthly,
	:where(.billing__inner:not(:has(.billing__annual:checked))) .billing__fee--annual {
		display: none;
	}
	.billing__switch {
		display: flex;
		flex-wrap: wrap;
		min-inline-size: 0;
		width: 100%;
		max-width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		gap: var(--so-space-xs);
	}
	.billing__switch {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
	}
	.billing__option {
		position: relative;
		min-width: min(5.5rem, 100%);
		max-width: 100%;
		min-height: 46px;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-button);
		align-content: center;
		text-align: center;
	}
	.billing__choice {
		position: absolute;
		inset: 0;
		margin: 0;
		width: 100%;
		height: 100%;
		cursor: pointer;
		opacity: 0;
	}
	.billing__option:where(:has(:checked)) {
		background: var(--so-color-text);
		color: var(--so-color-background);
		border-color: transparent;
	}
	:where(.billing--tone-inverse) .billing__option:where(:has(:checked)) {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	@media (hover: hover) {
		.billing__option:where(:hover) {
			border-color: currentColor;
		}
	}
	.billing__option:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	:where(.billing--tone-inverse) .billing__option:where(:has(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		.billing__option:where(:has(:checked)) {
			border: 3px solid Highlight;
			text-decoration: underline;
		}
	}
	:where(.billing__plan) .billing__features {
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-border-default);
	}
	.billing__actions {
		align-self: end;
	}
	:where(.billing__actions) :global(.billing__action) {
		width: 100%;
	}

	/* Offers share rows for pictures, names, prices, features and actions. An absent track takes no space. */
	@container billing-options (min-width: 38rem) {
		:where(.billing--layout-shelf) .billing__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0;
		}
		:where(.billing--layout-shelf) .billing__grid:where(:not(:has(.billing__plan + .billing__plan))) {
			grid-template-columns: minmax(0, 30rem);
		}
		:where(.billing--layout-shelf) .billing__plan {
			grid-row: span 5;
			grid-template-rows: subgrid;
		}
		:where(.billing--layout-shelf .billing__grid:has(.billing__frame)) .billing__plan:where(:not(:has(.billing__frame))) {
			display: flex;
			flex-direction: column;
			justify-content: center;
		}
		:where(.billing--layout-shelf .billing__grid:has(.billing__frame) .billing__plan:not(:has(.billing__frame))) .billing__actions {
			align-self: stretch;
		}
		:where(.billing--layout-shelf) .billing__frame {
			grid-row: 1;
			align-self: start;
		}
		:where(.billing--layout-shelf) .billing__details { grid-row: 2; }
		:where(.billing--layout-shelf) .billing__cost { grid-row: 3; }
		:where(.billing--layout-shelf .billing__plan) .billing__features { grid-row: 4; }
		:where(.billing--layout-shelf) .billing__actions { grid-row: 5; }
	}
	@container billing-options (min-width: 56rem) {
		:where(.billing--layout-shelf) .billing__grid:where(:has(.billing__plan:nth-child(3)):not(:has(.billing__plan:nth-child(4):last-child))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container billing-options (min-width: 73rem) {
		:where(.billing--layout-shelf) .billing__grid:where(:has(.billing__plan:nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* A service list keeps the fee and the next step close, with the work included alongside. */
	@container billing-options (min-width: 46rem) {
		:where(.billing--layout-rows) .billing__plan {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-content: center;
			align-items: start;
			padding-block-end: 0;
		}
		:where(.billing--layout-rows) .billing__plan:where(:has(.billing__frame)) {
			grid-template-columns: minmax(0, 26%) repeat(2, minmax(0, 1fr));
		}
		:where(.billing--layout-rows) .billing__frame {
			grid-column: 1;
			grid-row: 1 / span 2;
			height: 100%;
			min-height: 12rem;
			aspect-ratio: auto;
		}
		:where(.billing--layout-rows) .billing__details {
			grid-column: -3;
			grid-row: 1;
		}
		:where(.billing--layout-rows) .billing__cost {
			grid-column: -3;
			grid-row: 2;
		}
		:where(.billing--layout-rows .billing__plan) .billing__features {
			grid-column: -2;
			grid-row: 1;
			border-block-start: 0;
			padding-block-start: 0;
		}
		:where(.billing--layout-rows) .billing__actions {
			grid-column: -2;
			grid-row: 2;
		}
		:where(.billing--layout-rows) .billing__cost,
		:where(.billing--layout-rows) .billing__actions,
		:where(.billing--layout-rows .billing__plan:not(:has(.billing__actions))) .billing__features,
		:where(.billing--layout-rows .billing__plan:not(:has(.billing__cost))) .billing__details {
			margin-block-end: var(--offer-inset);
		}
	}
</style>
