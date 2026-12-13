<script>
	/** Service packages with a fee or quotation. The store owns prices for products. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'At the repair bench',
		headingLevel = 'h2',
		lead = 'Show us the worn spot or tell us what you want to change. We’ll confirm the cost before cutting or stitching.',
		plans = [],
		variant_tone = 'default',
		variant_layout = 'shelf',
		so_eager = false,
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
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['pricing__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['pricing__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['pricing__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['pricing__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if plans.some(named)}
			<ul class={['pricing__grid', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if named(plan)}
						{@const featured = has(plan.badge)}
						<li class={['pricing__plan', 'so-surface', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.image)}
								<figure class={['pricing__frame', so_o?.frame, so_oi?.[plan.id]?.frame]}>
									<SoImage image={plan.image} eager={so_eager} sizes="auto, (min-width: 64rem) 33vw, 100vw" fallbackAlt="" class={['pricing__picture', so_o?.picture, so_oi?.[plan.id]?.picture]} />
								</figure>
							{/if}
							<div class="pricing__details">
								<div class="pricing__title">
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{#if featured}<span data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</span>{/if}
								</div>
								{#if has(plan.description)}
									<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>
								{/if}
							</div>
							{#if has(plan.price)}
								<p class="pricing__cost">
									{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
									<span dir="auto" data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
									{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
									{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
								</p>
							{/if}
							{#if readable(plan.features)}
								<div class={['pricing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
									<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
								</div>
							{/if}
							{#if has(plan.actionLabel) && has(plan.actionLink)}
								<div class="pricing__actions">
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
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
	.pricing {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.pricing:where(.pricing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.pricing:where(.pricing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .pricing:where(:not(:has(.pricing__inner > *))) {
		display: none;
	}
	.pricing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: pricing-options / inline-size;
	}
	.pricing__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.pricing--tone-inverse) .pricing__eyebrow {
		color: var(--so-color-accent);
	}
	.pricing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.pricing__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.pricing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.pricing__plan {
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
	.pricing__plan:where(.pricing__plan--featured) {
		border-block-start-color: var(--so-color-brand);
	}
	.pricing__frame {
		position: relative;
		min-width: 0;
		width: 100%;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.pricing__frame) :global(.pricing__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.pricing__details,
	.pricing__cost,
	.pricing__actions,
	:where(.pricing__plan) .pricing__features {
		min-width: 0;
		margin-inline: var(--offer-inset);
		margin-block-start: var(--offer-inset);
	}
	.pricing__title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	.pricing__name {
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.pricing__badge {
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
	.pricing__description {
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	.pricing__cost {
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
	.pricing__price {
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
	.pricing__price-note {
		flex-basis: 100%;
	}
	:where(.pricing__plan) .pricing__features {
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-border-default);
	}
	.pricing__actions {
		align-self: end;
	}
	:where(.pricing__actions) :global(.pricing__action) {
		width: 100%;
	}

	/* Offers share rows for pictures, names, prices, features and actions. An absent track takes no space. */
	@container pricing-options (min-width: 38rem) {
		:where(.pricing--layout-shelf) .pricing__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0;
		}
		:where(.pricing--layout-shelf) .pricing__grid:where(:not(:has(.pricing__plan + .pricing__plan))) {
			grid-template-columns: minmax(0, 30rem);
		}
		:where(.pricing--layout-shelf) .pricing__plan {
			grid-row: span 5;
			grid-template-rows: subgrid;
		}
		:where(.pricing--layout-shelf .pricing__grid:has(.pricing__frame)) .pricing__plan:where(:not(:has(.pricing__frame))) {
			display: flex;
			flex-direction: column;
			justify-content: center;
		}
		:where(.pricing--layout-shelf .pricing__grid:has(.pricing__frame) .pricing__plan:not(:has(.pricing__frame))) .pricing__actions {
			align-self: stretch;
		}
		:where(.pricing--layout-shelf) .pricing__frame {
			grid-row: 1;
			align-self: start;
		}
		:where(.pricing--layout-shelf) .pricing__details { grid-row: 2; }
		:where(.pricing--layout-shelf) .pricing__cost { grid-row: 3; }
		:where(.pricing--layout-shelf .pricing__plan) .pricing__features { grid-row: 4; }
		:where(.pricing--layout-shelf) .pricing__actions { grid-row: 5; }
	}
	@container pricing-options (min-width: 56rem) {
		:where(.pricing--layout-shelf) .pricing__grid:where(:has(.pricing__plan:nth-child(3)):not(:has(.pricing__plan:nth-child(4):last-child))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container pricing-options (min-width: 73rem) {
		:where(.pricing--layout-shelf) .pricing__grid:where(:has(.pricing__plan:nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* A service list keeps the fee and the next step close, with the work included alongside. */
	@container pricing-options (min-width: 46rem) {
		:where(.pricing--layout-rows) .pricing__plan {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-content: center;
			align-items: start;
			padding-block-end: 0;
		}
		:where(.pricing--layout-rows) .pricing__plan:where(:has(.pricing__frame)) {
			grid-template-columns: minmax(0, 26%) repeat(2, minmax(0, 1fr));
		}
		:where(.pricing--layout-rows) .pricing__frame {
			grid-column: 1;
			grid-row: 1 / span 2;
			height: 100%;
			min-height: 12rem;
			aspect-ratio: auto;
		}
		:where(.pricing--layout-rows) .pricing__details {
			grid-column: -3;
			grid-row: 1;
		}
		:where(.pricing--layout-rows) .pricing__cost {
			grid-column: -3;
			grid-row: 2;
		}
		:where(.pricing--layout-rows .pricing__plan) .pricing__features {
			grid-column: -2;
			grid-row: 1;
			border-block-start: 0;
			padding-block-start: 0;
		}
		:where(.pricing--layout-rows) .pricing__actions {
			grid-column: -2;
			grid-row: 2;
		}
		:where(.pricing--layout-rows) .pricing__cost,
		:where(.pricing--layout-rows) .pricing__actions,
		:where(.pricing--layout-rows .pricing__plan:not(:has(.pricing__actions))) .pricing__features,
		:where(.pricing--layout-rows .pricing__plan:not(:has(.pricing__cost))) .pricing__details {
			margin-block-end: var(--offer-inset);
		}
	}
</style>
