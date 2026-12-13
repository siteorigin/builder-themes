<script>
	/**
	 * Fees and options: an intro, then the plans as one ruled panel, a column to each (a row to each on a phone). Each
	 * plan has its name, its description, its price with the words before and after it, what it includes and an
	 * action. The first plan with a badge is the one to point at: a quiet tint, a label and the primary button; a badge on
	 * a later plan still shows its label, on an ordinary card. Up to three plans sit side by side from desktop width, two
	 * or four as pairs from tablet; a last row that does not fill the panel shares it equally, and a plan that would be
	 * left alone on it takes a pair with the one before instead (seven as three, two and two). A single plan is one
	 * column's width, at the start, rather than a wide empty panel. A section with nothing in it is left off the
	 * published page; the editor still shows it, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Fees and options',
		headingLevel = 'h2',
		lead = 'What each option costs and what it includes. Add your own amounts and a way to enquire.',
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * Each plan's name sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** One plan stands alone; two or four lay out as pairs, any other number in threes. */
	const columns = $derived(plans?.length === 1 ? 'single' : plans?.length === 2 || plans?.length === 4 ? 'pairs' : 'threes');
	/** Only the first plan with a badge is featured, so a second badge never makes two plans compete for the eye. */
	const featuredId = $derived(Array.isArray(plans) ? plans.find((plan) => has(plan.badge))?.id : undefined);
	const shown = $derived(hasIntro || has(plans) || !!so_editing);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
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
			<ul class={['pricing__plans', `pricing__plans--${columns}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = featuredId !== undefined && plan.id === featuredId}
					<li class={['pricing__plan', 'so-surface', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="pricing__head">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>
							{#if has(plan.badge)}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="pricing__description">{@render prose(plan.description)}</p>{/if}
						</div>
						<p class="pricing__price-row">
							{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
							<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
							{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
							{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
						</p>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
						<!-- An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. -->
						{#if has(plan.actionLabel) && has(plan.actionLink)}
							<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.pricing:where(.pricing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.pricing:where(.pricing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pricing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.pricing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	/* The eyebrow close over the heading, the lead a step further, as the theme's other section intros. */
	.pricing__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/*
	 * The plans are one ruled panel: a white surface on one hairline, divided by hairlines. Plans stack as rows on a
	 * phone and sit in columns from tablet (pairs) or desktop (threes). Each rule below draws a plan's own start and
	 * top edge where it has a neighbour before it.
	 */
	.pricing__plans {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* A single plan is as wide as one of three columns would be, so its panel ends where its words do. */
	.pricing__plans:where(.pricing__plans--single) {
		max-width: calc(var(--so-container-content) / 3);
	}
	.pricing__plan {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.pricing__plan:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.pricing__plan:where(.pricing__plan--featured) {
		background: color-mix(in srgb, var(--so-color-brand) 5%, var(--so-color-surface));
	}
	@media (min-width: 720px) {
		.pricing__plans:where(.pricing__plans--pairs) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.pricing__plans--pairs) .pricing__plan:where(:nth-child(even)) {
			border-inline-start: var(--so-border-default);
		}
		:where(.pricing__plans--pairs) .pricing__plan:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
	}
	/*
	 * Threes: each plan four of twelve tracks, so a last row that does not fill the panel shares it equally. Two left
	 * over take half each; one left over turns the last four plans into two pairs (seven as three, two and two), so no
	 * plan is stretched across the panel alone. The second of each such pair draws the line before it; the first
	 * of the last pair, which starts its row, does not.
	 */
	@media (min-width: 960px) {
		.pricing__plans:where(.pricing__plans--threes) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.pricing__plans--threes) .pricing__plan {
			grid-column: span 4;
		}
		:where(.pricing__plans--threes) .pricing__plan:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
		:where(.pricing__plans--threes) .pricing__plan:where(:nth-child(3n + 2), :nth-child(3n + 3), :last-child:nth-child(3n + 4)) {
			border-inline-start: var(--so-border-default);
		}
		:where(.pricing__plans--threes) .pricing__plan:where(:nth-child(3n + 3):nth-last-child(2)) {
			border-inline-start: 0;
		}
		:where(.pricing__plans--threes) .pricing__plan:where(:nth-child(-n + 3)) {
			border-block-start: 0;
		}
	}
	.pricing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The one plan to point at: a small label in the highlight, with dark text, never the only sign of it. */
	.pricing__badge {
		order: -1;
		align-self: start;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.pricing__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	/* The amount large, the words around it on its baseline; figures keep one width. */
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.pricing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.pricing__prefix,
	.pricing__period,
	.pricing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	/* What the plan includes keeps the theme's check list, set a step smaller than the body. */
	:where(.pricing__plan) :global(.pricing__features) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The action rests at the foot of its plan, so plans of different lengths keep their actions level across a row. */
	:where(.pricing__plan) :global(.pricing__action) {
		margin-block-start: auto;
	}

	/*
	 * Where plans sit side by side and the browser can share rows between them, each plan's name, price, list and
	 * action take the same four rows as its neighbours', so a long description in one plan moves every price down
	 * together. Spacing is each part's own margin rather than a gap, so a row no plan fills takes no room. Elsewhere
	 * the plan is the column above, with only its action held level.
	 */
	@supports (grid-template-rows: subgrid) {
		@media (min-width: 720px) {
			:where(.pricing__plans--pairs) .pricing__plan {
				display: grid;
				grid-template-rows: subgrid;
				grid-row: span 4;
				row-gap: 0;
			}
			:where(.pricing__plans--pairs .pricing__plan) .pricing__head {
				grid-row: 1;
			}
			:where(.pricing__plans--pairs .pricing__plan) .pricing__price-row {
				grid-row: 2;
				margin-block-start: var(--so-space-lg);
			}
			:where(.pricing__plans--pairs .pricing__plan) :global(.pricing__features) {
				grid-row: 3;
				margin-block-start: var(--so-space-lg);
			}
			:where(.pricing__plans--pairs .pricing__plan) :global(.pricing__action) {
				grid-row: 4;
				align-self: end;
				justify-self: start;
				margin-block-start: var(--so-space-lg);
			}
		}
		@media (min-width: 960px) {
			:where(.pricing__plans--threes) .pricing__plan {
				display: grid;
				grid-template-rows: subgrid;
				grid-row: span 4;
				row-gap: 0;
			}
			:where(.pricing__plans--threes .pricing__plan) .pricing__head {
				grid-row: 1;
			}
			:where(.pricing__plans--threes .pricing__plan) .pricing__price-row {
				grid-row: 2;
				margin-block-start: var(--so-space-lg);
			}
			:where(.pricing__plans--threes .pricing__plan) :global(.pricing__features) {
				grid-row: 3;
				margin-block-start: var(--so-space-lg);
			}
			:where(.pricing__plans--threes .pricing__plan) :global(.pricing__action) {
				grid-row: 4;
				align-self: end;
				justify-self: start;
				margin-block-start: var(--so-space-lg);
			}
		}
	}
</style>
