<script>
	/**
	 * Set menus and packages. Each plan hangs from a masthead rule (a heavy line over a light one) as a column of
	 * its own, no card: its name, a short description, the price set in the display face with the words around it, the
	 * inclusions as a ruled list and one action. The rows are shared between the plans (subgrid), so the prices and the
	 * actions sit on one line however long the descriptions are. The plan with a badge is the recommended one: it is
	 * set on a paper panel with the primary button, and lifts nothing.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Catering',
		heading = 'Set menus and packages',
		headingLevel = 'h2',
		lead = 'Tell us the date and how many people to expect. We’ll send a written quote within two working days.',
		plans,
		wideButtons = false,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	/** A visitor sees the plans with a name or a price; the editor keeps every one to fill in. */
	const shown = $derived((Array.isArray(plans) ? plans : []).filter((plan) => so_editing || has(plan?.name) || has(plan?.price)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With no plan filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if shown.length || so_editing}
<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, wideButtons && 'pricing--wide', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		{#if shown.length}
			<ul class={['pricing__plans', `pricing__plans--${shown.length}`, so_o?.grid]} role="list">
				{#each plans ?? [] as plan (plan.id)}
					{#if shown.includes(plan)}
						{@const featured = has(plan.badge)}
						<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || so_editing}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
							{#if has(plan.price) || has(plan.priceNote)}
								<p class="pricing__price-row">
									{#if has(plan.price)}
										{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
										<bdi data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</bdi>
										{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
									{/if}
									{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span>{/if}
								</p>
							{/if}
							{#if has(plan.features)}
								<div class={['pricing__features', so_o?.features, so_oi?.[plan.id]?.features]}><SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} /></div>
							{/if}
							{#if has(plan.actionLabel)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.pricing {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.pricing) {
		--pricing-rule: color-mix(in srgb, currentColor 38%, transparent);
		--pricing-quiet: var(--so-color-muted);
		--pricing-label: var(--so-color-brand);
		--pricing-mark: var(--so-color-olive, var(--so-color-muted));
		--pricing-panel: var(--so-color-surface);
	}
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		--pricing-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--pricing-label: var(--so-color-accent);
		--pricing-mark: var(--so-color-accent);
		--pricing-panel: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing__inner {
		container-type: inline-size;
		min-inline-size: 0;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.pricing__intro {
		display: flex;
		flex-direction: column;
		margin-block-end: var(--so-space-2xl);
	}
	.pricing__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-label);
	}
	.pricing__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.pricing__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--pricing-quiet);
		text-wrap: balance;
	}

	/* The plans: columns that share their rows, so every price and action sits level. */
	.pricing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		/* Room for the recommended plan's panel, which reaches into the gutters, to stand clear of its neighbours. */
		column-gap: max(var(--so-space-xl), calc(var(--so-grid-gutter, var(--so-space-lg)) + var(--so-space-md)));
		row-gap: 0;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	/* Leave four packages in pairs until all four fit, and keep a single column easy to read. */
	:where(.pricing:not(.pricing--layout-rows)) .pricing__plans--1 {
		max-inline-size: 38rem;
	}
	:where(.pricing__plans) .pricing__plan:where(:nth-child(n + 2)) {
		margin-block-start: var(--so-space-xl);
	}
	@container (min-width: 37rem) {
		:where(.pricing:not(.pricing--layout-rows)) .pricing__plans:where(:not(.pricing__plans--1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.pricing:not(.pricing--layout-rows)) .pricing__plan:where(:nth-child(2)) {
			margin-block-start: 0;
		}
	}
	@container (min-width: 54rem) {
		:where(.pricing--layout-default) .pricing__plans:where(.pricing__plans--3, .pricing__plans--5, .pricing__plans--6) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.pricing--layout-default .pricing__plans:is(.pricing__plans--3, .pricing__plans--5, .pricing__plans--6)) .pricing__plan:where(:nth-child(3)) {
			margin-block-start: 0;
		}
	}
	@container (min-width: 72rem) {
		:where(.pricing--layout-default) .pricing__plans--4 {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.pricing--layout-default .pricing__plans--4) .pricing__plan {
			margin-block-start: 0;
		}
	}
	/* Six rows: the badge, the name, the description, the price, the inclusions and the action. */
	.pricing__plan {
		display: grid;
		grid-row: span 6;
		grid-template-rows: subgrid;
		row-gap: 0;
		align-content: start;
		min-inline-size: 0;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-lg) var(--so-space-xl);
		/* The masthead rule: a heavy line over a light one. */
		border-block-start: 2px solid currentColor;
		background: linear-gradient(var(--pricing-rule), var(--pricing-rule)) 0 3px / 100% 1px no-repeat;
	}
	/* The recommended plan: a paper panel reaching a little into the gutters, so its text keeps the other columns' edges. */
	.pricing__plan--featured {
		--inset: min(var(--so-space-md), var(--so-container-gutter));
		margin-inline: calc(-1 * var(--inset));
		padding-inline: var(--inset);
		background-color: var(--pricing-panel);
		border-inline: 1px solid var(--pricing-rule);
		border-block-end: 1px solid var(--pricing-rule);
		border-start-start-radius: var(--so-radius-sm);
		border-start-end-radius: var(--so-radius-sm);
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}

	.pricing__badge {
		grid-row: 1;
		max-inline-size: 100%;
		justify-self: start;
		align-self: start;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin: 0 0 var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-label);
	}
	.pricing__badge::before {
		content: '';
		flex: none;
		inline-size: var(--so-space-2xs);
		block-size: var(--so-space-2xs);
		background-color: var(--pricing-mark);
	}
	.pricing__name {
		grid-row: 2;
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.pricing__description {
		grid-row: 3;
		margin: var(--so-space-xs) 0 var(--so-space-lg);
		max-inline-size: 26em;
		color: var(--pricing-quiet);
	}

	/* The price: the display face, tabular figures, the words around it small. */
	.pricing__price-row {
		grid-row: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		align-content: start;
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--pricing-rule);
	}
	.pricing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.pricing__prefix,
	.pricing__period,
	.pricing__price-note {
		color: var(--pricing-quiet);
	}
	.pricing__price-note {
		flex-basis: 100%;
		font-size: var(--so-text-small-size);
	}

	/* What is included: a short ruled list, like the lines of a menu. */
	:where(.pricing__plan) .pricing__features {
		grid-row: 5;
		align-self: start;
	}
	:where(.pricing__plan) .pricing__features :global(li) {
		padding-block: var(--so-space-xs);
		border-block-start: 1px dotted var(--pricing-rule);
	}
	:where(.pricing__plan) .pricing__features :global(li::before),
	:where(.pricing__plan) .pricing__features :global(li::after) {
		translate: 0 var(--so-space-xs);
	}
	:where(.pricing__plan) .pricing__features > :global(:where(.so-rich > :first-child)) {
		margin-block-start: 0;
	}
	:where(.pricing__plan) :global(.pricing__action) {
		grid-row: 6;
		justify-self: start;
		align-self: end;
		margin-block-start: var(--so-space-lg);
	}
	:where(.pricing--wide) :global(.pricing__action) {
		inline-size: 100%;
		justify-self: stretch;
	}
	@container (width < 37rem) {
		:where(.pricing__plan) :global(.pricing__action) {
			inline-size: 100%;
			justify-self: stretch;
		}
	}

	/* In rows the inclusions sit beside the price, both still under the same rule. */
	@container (min-width: 37rem) {
		:where(.pricing--layout-rows) .pricing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.pricing--layout-rows) .pricing__features {
			grid-column: 2;
			grid-row: 1 / 4;
		}
		:where(.pricing--layout-rows) :global(.pricing__action) {
			grid-column: 2;
			grid-row: 4 / -1;
		}
	}
</style>
