<script>
	/**
	 * Pricing: the plans are one joined panel of columns that share their rows (subgrid), so name, description, price,
	 * features and action sit on the same lines whatever the copy length. The plan with a badge is the recommended
	 * one: lifted on the surface colour with the primary button. Below 1024px the columns become rows of the panel,
	 * copy at the start and what is included beside it, then one plain stack on a phone.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
			<ul class={['pricing__plans', `pricing__plans--count-${Math.min(plans.length, 6)}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>
						{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="pricing__description">{@render prose(plan.description)}</p>{/if}
						<p class="pricing__price-row">
							{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
							<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', !/\p{N}/u.test(plan.price ?? '') && 'pricing__price--word', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
							{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
							{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
						</p>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
						{#if has(plan.actionLabel)}
							<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* The tone sets the ground and three colours the rest reads: muted text, the panel's own ground, its hairlines. */
	:where(.pricing--tone-default) {
		--pricing-muted: var(--so-color-muted);
		--pricing-panel: color-mix(in srgb, var(--so-color-surface-alt) 62%, var(--so-color-background));
		--pricing-line: var(--so-color-border);
		--pricing-lift: var(--so-color-surface);
		--pricing-label: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		--pricing-muted: var(--so-color-muted);
		--pricing-panel: color-mix(in srgb, var(--so-color-background) 70%, var(--so-color-surface-alt));
		--pricing-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--pricing-lift: var(--so-color-surface);
		--pricing-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		--pricing-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--pricing-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--pricing-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--pricing-lift: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--pricing-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A taller minimum height centres the content. */
		align-content: center;
	}
	.pricing__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro: one start edge, tight groups, a measured lead. */
	.pricing__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-muted);
	}
	.pricing__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.pricing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pricing-muted);
	}

	/*
	 * The panel: plans are cells of one bordered surface. Every plan spans six rows (label, name, description, price,
	 * features, action) and lays its parts on them, so those rows line up across plans. Four columns at most per row.
	 */
	.pricing__plans {
		--pricing-cols: 1;
		display: grid;
		grid-template-columns: repeat(var(--pricing-cols), minmax(0, 1fr));
		border: 1px solid var(--pricing-line);
		border-radius: var(--so-radius-lg);
		background: var(--pricing-panel);
	}
	.pricing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		padding: var(--so-space-xl) var(--so-space-lg);
		border-block-start: 1px solid var(--pricing-line);
		min-width: 0;
	}
	.pricing__plan:where(:first-child) { border-block-start: 0; }

	.pricing__badge {
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pricing-label);
	}
	.pricing__name {
		grid-row: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.pricing__description {
		grid-row: 3;
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pricing-muted);
	}

	/* Price: large, tabular, the interval and scope right beside it. */
	.pricing__price-row {
		grid-row: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-lg);
		font-variant-numeric: tabular-nums;
	}
	.pricing__prefix {
		flex-basis: 100%;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		color: var(--pricing-muted);
	}
	.pricing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.pricing__price--word {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.pricing__period {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--pricing-muted);
	}
	.pricing__price-note {
		flex-basis: 100%;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--pricing-muted);
	}

	:where(.pricing__plan) :global(.pricing__features) {
		grid-row: 5;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.pricing__plan) :global(.pricing__action) {
		grid-row: 6;
		align-self: end;
		justify-self: stretch;
		width: auto;
		margin-block-start: var(--so-space-xl);
	}

	/* The recommended plan: the surface colour and the one elevation, standing a little proud of the panel. */
	.pricing__plan--featured {
		position: relative;
		z-index: 1;
		border-block-start-color: transparent;
		border-radius: var(--so-radius-lg);
		background: var(--pricing-lift);
		box-shadow: var(--so-shadow-md);
	}
	:where(.pricing--tone-inverse) .pricing__plan--featured {
		box-shadow: inset 0 0 0 1px var(--pricing-line);
	}

	/* Tablet: each plan is a row of the panel, its copy at the start and what it includes at the end. */
	@media (min-width: 768px) {
		.pricing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-xl);
			align-items: start;
		}
		.pricing__badge, .pricing__name, .pricing__description, .pricing__price-row { grid-column: 1; }
		.pricing__badge { grid-row: 1; }
		.pricing__name { grid-row: 2; }
		.pricing__description { grid-row: 3; }
		.pricing__price-row { grid-row: 4; }
		:where(.pricing__plan) :global(.pricing__features) { grid-column: 2; grid-row: 1 / span 5; margin-block-start: 0; align-self: start; }
		:where(.pricing__plan) :global(.pricing__action) { grid-column: 1; grid-row: 5; align-self: start; justify-self: start; margin-block-start: var(--so-space-lg); }
	}

	/* Desktop: columns on shared rows. */
	@media (min-width: 1024px) {
		.pricing__plans { --pricing-cols: 3; }
		.pricing__plans:where(.pricing__plans--count-1) { --pricing-cols: 1; }
		.pricing__plans:where(.pricing__plans--count-2) { --pricing-cols: 2; }
		.pricing__plans:where(.pricing__plans--count-4) { --pricing-cols: 4; }
		.pricing__plans:where(.pricing__plans--count-5) { --pricing-cols: 5; }
		.pricing__plan {
			grid-column: auto;
			grid-row: span 6;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			column-gap: 0;
			padding: var(--so-space-xl) var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--pricing-line);
		}
		.pricing__plan:where(:not(.pricing__plans--count-6) > :first-child, .pricing__plans--count-6 > :nth-child(3n + 1)) { border-inline-start: 0; }
		.pricing__plan:where(.pricing__plans--count-6 > :nth-child(n + 4)) { border-block-start: 1px solid var(--pricing-line); }
		.pricing__badge, .pricing__name, .pricing__description, .pricing__price-row, :where(.pricing__plan) :global(.pricing__features), :where(.pricing__plan) :global(.pricing__action) { grid-column: 1; }
		.pricing__badge { grid-row: 1; }
		.pricing__name { grid-row: 2; }
		.pricing__description { grid-row: 3; }
		.pricing__price-row { grid-row: 4; }
		:where(.pricing__plan) :global(.pricing__features) { grid-row: 5; margin-block-start: var(--so-space-lg); }
		:where(.pricing__plan) :global(.pricing__action) { grid-row: 6; align-self: end; justify-self: stretch; margin-block-start: var(--so-space-xl); }
	}
</style>
