<script>
	/**
	 * Pricing, plans: an eyebrow, a heading and supporting copy, then a list of plans, each with its name, a badge, a
	 * description, its price (with the words before and after it), what it includes and an action. The plan with a badge
	 * is the recommended one: it takes a modifier class, and the first such plan the primary button (one per section).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Plumbing',
		heading = 'How we quote a job',
		headingLevel = 'h2',
		lead = 'Tell us what you need. We’ll explain what the price covers before you book.',
		plans,
		note = '',
		variant_layout = 'default',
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

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linked = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink?.href));
	const populated = (plan) => has(plan.name) || has(plan.description) || has(plan.price) || has(plan.priceNote) || has(plan.features) || linked(plan);
	// Only the first marked package with an action takes the filled button.
	const leadPlan = $derived(plans?.find((plan) => has(plan.badge) && linked(plan))?.id);
	// Digits and currency signs have no strong direction. Keep a range in the order it was entered.
	const numeric = (value) => /\p{Nd}/u.test(value) && !/\p{L}/u.test(value);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With nothing to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if plans?.some(populated) || so_editing}
<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, variant_layout === 'rows' && 'pricing--rows', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul class={['pricing__plans', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{#if populated(plan) || so_editing}
						{@const featured = has(plan.badge)}
						{@const lead = plan.id === leadPlan}
						<li class={['pricing__plan', 'so-surface', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || featured}
								<div class="pricing__cap">
									{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
									{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
								</div>
							{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
							{#if has(plan.price) || has(plan.priceNote)}
								<p class="pricing__price-row">
									{#if has(plan.price)}
										{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
										<span dir="auto" data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{#if numeric(plan.price)}<bdo dir="ltr">{plan.price}</bdo>{:else}{plan.price}{/if}</span>
										{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
									{/if}
									{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
								</p>
							{/if}
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
							{#if linked(plan)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={lead ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['pricing__note', so_o?.note]}>{@render prose(note)}</p>{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's packages: a row of squared, hairline-ruled columns on white, each one a package: a marked badge when it is
	 * the recommended one, its name, the price line the owner wrote (amount large, the words around it small), a ruled
	 * list of what it includes with check marks, and one action at the foot. A recommended package takes a 4px brand
	 * bar on its top edge. No figure here is a claim: the owner supplies every price.
	 */
	:where(.pricing--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.pricing--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.pricing--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The opening sign's ground, for a section that opens its page. */
	:where(.pricing--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--pricing-rule: color-mix(in srgb, currentColor 30%, transparent);
		--pricing-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.pricing { padding-block: var(--so-space-section); container: packages / inline-size; overflow-wrap: anywhere; align-content: center; }
	.pricing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.pricing__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 40rem; min-width: 0; }
	.pricing__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.pricing__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.pricing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}	/* As a page's title the heading takes the page title's size. */
	.pricing__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.pricing__lead { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--pricing-quiet, var(--so-color-muted)); }
	:where(.pricing--tone-inverse) .pricing__lead { color: color-mix(in srgb, currentColor 84%, transparent); }

	.pricing__plans {
		--pricing-amount: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		/* Room above every plan for a recommended plan's badge, which sits half over its top edge. */
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Its own light ground on any tone (so-surface gives the buttons inside the light ground's colours). */
	.pricing__plan {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.pricing__plan--featured { border-color: var(--so-color-brand); }
	.pricing__plan--featured::before {
		content: '';
		position: absolute;
		inset-block-start: -1px;
		inset-inline: -1px;
		height: 4px;
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
		background: var(--so-color-brand);
	}
	/* The flag straddles the rule, growing into its own row if a translation wraps. */
	.pricing__cap { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-xs); }
	.pricing__badge {
		position: relative;
		order: -1;
		max-width: 100%;
		margin-block-start: calc(-1lh - 2 * var(--so-space-2xs) - var(--so-space-xs));
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-on-brand);
	}
	.pricing__badge::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-color-brand-mark, var(--so-color-accent)); }
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	/* A package with no price yet leads with its name instead of a gap. */
	.pricing__name:where(.pricing__plan:not(:has(.pricing__price-row)) *) { font-size: calc(var(--so-text-h3-size) * 1.3); }
	.pricing__description { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	.pricing__price-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--so-space-2xs) var(--so-space-xs); margin-block-start: var(--so-space-xs); }
	.pricing__price {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * var(--pricing-amount) / 100);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.pricing__prefix, .pricing__period, .pricing__price-note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	.pricing__price-note { flex-basis: 100%; }
	:where(.pricing__plan) :global(.pricing__features) {
		margin-block: var(--so-space-xs) var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.pricing__plan) :global(.pricing__action) { margin-block-start: auto; width: 100%; }

	@container packages (min-width: 768px) {
		.pricing__plans { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
		/* One package is a card of its own width, not a band across the container. */
		.pricing__plans:where(:has(> .pricing__plan:nth-child(3):last-child)) { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-sm); }
		.pricing__plans:where(:has(> .pricing__plan:only-child)) { grid-template-columns: minmax(0, 32rem); }
		/* Packages side by side share their rows, so names, prices, inclusions and actions line up across a row however
		   long one package's description runs: the comparison a visitor makes reads straight across. */
		@supports (grid-template-rows: subgrid) {
			.pricing__plan { display: grid; grid-row: span 5; grid-template-rows: subgrid; row-gap: var(--so-space-sm); align-content: start; }
			.pricing__cap { grid-row: 1; align-self: stretch; justify-content: end; }
			.pricing__description { grid-row: 2; }
			.pricing__price-row { grid-row: 3; align-self: start; }
			:where(.pricing__plan) :global(.pricing__features) { grid-row: 4; align-self: start; }
			:where(.pricing__plan) :global(.pricing__action) { grid-row: 5; align-self: stretch; }
			/* No package has a price yet: the price's row goes, and with it the gap it would leave. */
			.pricing__plan:where(:not(:has(.pricing__price-row))):where(.pricing__plans:not(:has(.pricing__price-row)) *) { grid-row: span 4; }
			:where(.pricing__plans:not(:has(.pricing__price-row)) .pricing__plan) :global(.pricing__features) { grid-row: 3; }
			:where(.pricing__plans:not(:has(.pricing__price-row)) .pricing__plan) :global(.pricing__action) { grid-row: 4; }
		}
	}
	@container packages (min-width: 768px) and (max-width: 1023.98px) {
		.pricing__plan:where(.pricing__plans:has(> :nth-child(3):last-child) > *) { padding: var(--so-space-md); }
		:where(.pricing__plans:has(> :nth-child(3):last-child)) :global(.pricing__action) { padding-inline: var(--so-space-xs); }
	}
	@container packages (min-width: 1024px) {
		.pricing__plans { column-gap: var(--so-grid-gutter); }
		/* Five or six packages go three to a row (3 + 2, 3 + 3), never four narrow ones over a short second row. */
		.pricing__plans:where(:has(> .pricing__plan:nth-child(5)):not(:has(> .pricing__plan:nth-child(7)))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	.pricing__note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); max-width: 54em; }
	/* A row is a single quote with its inclusions beside it. It closes up when the list is empty. */
	@container packages (min-width: 48rem) {
		:where(.pricing--rows) .pricing__plans { grid-template-columns: minmax(0, 1fr); }
		:where(.pricing--rows) .pricing__plan {
			display: grid;
			grid-row: auto;
			grid-template-rows: auto;
			grid-template-columns: minmax(0, 1fr);
			justify-items: start;
			align-content: start;
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-lg);
		}
		:where(.pricing--rows) .pricing__plan:where(:has(:global(.pricing__features))) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
		:where(.pricing--rows) :is(.pricing__cap, .pricing__description, .pricing__price-row),
		:where(.pricing--rows .pricing__plan) :global(.pricing__action) { grid-column: 1; grid-row: auto; }
		:where(.pricing--rows .pricing__plan) :global(.pricing__features) {
			grid-area: 1 / 2 / span 4;
			width: 100%;
			padding-block: 0;
			margin: 0;
			border: 0;
		}
		:where(.pricing--rows .pricing__plan) :global(.pricing__action) { width: auto; margin-block-start: var(--so-space-sm); }
	}
	@media (forced-colors: active) {
		.pricing__eyebrow::before, .pricing__badge::before { background: Highlight; }
		.pricing__plan--featured::before { background: CanvasText; }
	}
</style>
