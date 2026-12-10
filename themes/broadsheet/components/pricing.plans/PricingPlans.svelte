<script>
	/**
	 * Broadsheet's rates box: the plans as columns of type parted by thin column rules, never cards. Each column leads with the
	 * rate: the plan's name in the headline face, the price under it at heading size in the same face with its period
	 * and terms on its baseline in the label face, then a sentence on what it is, what it includes, and the plan's
	 * button. On a desktop the recommended plan takes the wide track, a list of four or more in two columns. The recommended
	 * plan (the one with a badge) is named in red beside its name;
	 * it is not lifted, boxed or ruled. From tablet the columns share their rows, so names, prices, lists and buttons
	 * line up across them. One button is filled: the only plan's with a button, else the first
	 * recommended plan's.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Four issues a year, and the whole archive while you wait',
		headingLevel = 'h2',
		lead = 'Every subscription includes all fourteen issues online. Prices are in US dollars, with postage in the US included.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** How many columns the plans take: as many as there are up to three on a tablet and four from desktop. */
	const count = $derived(Array.isArray(plans) ? plans.length : 0);
	/** With two to four plans and one of them recommended, that plan takes the wide track on a desktop. */
	const wide = $derived(count >= 2 && count <= 4 && plans.filter((plan) => has(plan.badge)).length === 1);
	/** One button is filled: the only plan with a button, else the first recommended plan with one. */
	const primaryId = $derived.by(() => {
		const actionable = Array.isArray(plans) ? plans.filter((plan) => has(plan.actionLabel)) : [];
		return (actionable.length === 1 ? actionable[0] : actionable.find((plan) => has(plan.badge)))?.id;
	});
	const tracks = $derived(wide ? plans.map((plan) => (has(plan.badge) ? 'minmax(0, 1.75fr)' : 'minmax(0, 1fr)')).join(' ') : undefined);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="pricing__inner">
		{#if hasIntro}
			<div class="pricing__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="pricing__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul class={['pricing__plans', `pricing__plans--${count > 4 ? 'many' : count}`, wide && 'pricing__plans--wide', so_o?.grid]} style:--pricing-tracks={tracks}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', wide && featured && 'pricing__plan--wide', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						{#if has(plan.name) || featured}
							<div class="pricing__head">
								{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>{/if}
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
							</div>
						{/if}
						<div class="pricing__body">
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="pricing__description">{@render prose(plan.description)}</p>{/if}
							<p class="pricing__price-row">
								{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
								<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
								{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
								{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
							</p>
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
						</div>
						{#if has(plan.actionLabel)}
							<div class="pricing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={plan.id === primaryId ? 'primary' : 'secondary'} class="pricing__action">{plan.actionLabel}</SoLink>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.pricing:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.pricing:where(.pricing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.pricing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.pricing__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.pricing__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.pricing__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The plans: one under another on a phone, parted by space; from tablet, columns parted by column rules. */
	.pricing__plans {
		--pricing-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A plan's three rows: the name and its badge, the body (the rate first, then the sentence and what it includes), the
	 * button. */
	.pricing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: repeat(2, auto) 1fr;
		align-content: start;
		min-width: 0;
	}
	/* The badge stands after the name on its line, in small print, never over it (REVIEW.md D25). */
	.pricing__head {
		grid-row: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		min-width: 0;
	}
	.pricing__badge {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-brand);
	}
	:where(.pricing--tone-inverse) .pricing__eyebrow,
	:where(.pricing--tone-inverse) .pricing__badge {
		color: var(--so-color-accent);
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The plan's sentence is read: body text in full ink, taking its column (REVIEW.md D4, D8). */
	.pricing__description {
		order: 2;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* The price at heading size in the headline face, with "From", the period and its terms on its baseline. */
	.pricing__price-row {
		order: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.pricing__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.pricing__prefix,
	.pricing__period,
	.pricing__price-note {
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		word-break: auto-phrase;
	}
	/* The terms take a line of their own under the price and period. */
	.pricing__price-note {
		flex-basis: 100%;
	}

	/* The plan's body flows in one track: the rate xs under the name, then the sentence, then what it includes, so one
	 * plan's longer terms never open gaps in the others. */
	.pricing__body {
		grid-row: 2;
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin-block-start: var(--so-space-xs);
	}
	:where(.pricing__body) :global(.pricing__features) {
		order: 3;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/* The button closes the column: full width on a phone, its own width from tablet, level across the plans. */
	.pricing__actions {
		grid-row: 3;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: end;
		margin-block-start: var(--so-space-lg);
	}
	:where(.pricing__actions) :global(.pricing__action) {
		width: 100%;
	}
	:where(.pricing--tone-inverse) .pricing__prefix,
	:where(.pricing--tone-inverse) .pricing__period,
	:where(.pricing--tone-inverse) .pricing__price-note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet: two or three columns (two for four or more plans), each plan's name, body and button rows
	 * shared across its row, so names and buttons line up. Every plan after the first in its row carries the column rule. */
	@media (min-width: 768px) {
		.pricing__plans {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0;
		}
		.pricing__plans:where(.pricing__plans--1) {
			grid-template-columns: minmax(0, 1fr);
		}
		.pricing__plans:where(.pricing__plans--3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.pricing__plan {
			grid-row: span 3;
			grid-template-rows: subgrid;
			row-gap: 0;
			padding-inline: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--pricing-rule);
		}
		.pricing__plan:where(.pricing__plans--1 > *),
		.pricing__plan:where(.pricing__plans--2 > *:nth-child(2n + 1), .pricing__plans--4 > *:nth-child(2n + 1), .pricing__plans--many > *:nth-child(2n + 1)),
		.pricing__plan:where(.pricing__plans--3 > *:nth-child(3n + 1)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.pricing__plan:where(.pricing__plans--2 > *:nth-child(2n), .pricing__plans--4 > *:nth-child(2n), .pricing__plans--many > *:nth-child(2n)),
		.pricing__plan:where(.pricing__plans--3 > *:nth-child(3n)) {
			padding-inline-end: 0;
		}
		.pricing__plan:where(.pricing__plans--1 > *) {
			max-width: var(--so-container-reading);
		}
		/* A second row of plans stands apart from the first by space, not a rule. */
		.pricing__plan:where(.pricing__plans--4 > *:nth-child(n + 3), .pricing__plans--many > *:nth-child(n + 3)) {
			margin-block-start: var(--so-space-2xl);
		}
	}

	/* From desktop: as many columns as plans up to four; five or six take three to a row. The buttons no longer
	   fill their columns, so the column rules stand a little nearer the text before them (REVIEW.md D44). */
	@media (min-width: 1024px) {
		.pricing__plans:where(.pricing__plans--4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.pricing__plans:where(.pricing__plans--many) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.pricing__plan:where(.pricing__plan) {
			margin-block-start: 0;
			margin-inline-start: calc(var(--so-grid-gutter) / -7);
			padding-inline: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7) calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--pricing-rule);
		}
		:where(.pricing__actions) :global(.pricing__action) {
			width: auto;
		}
		.pricing__actions {
			align-items: start;
		}
		.pricing__plan:where(.pricing__plans--many > *:nth-child(n + 4)) {
			margin-block-start: var(--so-space-2xl);
		}
		.pricing__plan:where(.pricing__plans--1 > *),
		.pricing__plan:where(.pricing__plans--2 > *:nth-child(2n + 1)),
		.pricing__plan:where(.pricing__plans--3 > *:nth-child(3n + 1), .pricing__plans--many > *:nth-child(3n + 1)),
		.pricing__plan:where(.pricing__plans--4 > *:nth-child(4n + 1)) {
			margin-inline-start: 0;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.pricing__plan:where(.pricing__plans--2 > *:nth-child(2n)),
		.pricing__plan:where(.pricing__plans--3 > *:nth-child(3n), .pricing__plans--many > *:nth-child(3n)),
		.pricing__plan:where(.pricing__plans--4 > *:nth-child(4n)) {
			padding-inline-end: 0;
		}
		/* The recommended plan takes the wide track, a list of four or more in two columns, so the eye goes to it without a lift;
		 * a shorter list stays on the price's start edge. */
		.pricing__plans:where(.pricing__plans--wide) {
			grid-template-columns: var(--pricing-tracks);
		}
		:where(.pricing__plan--wide) :global(:where(.pricing__features) > :is(.so-rich--check, .so-rich--bullet):where(:has(> li:nth-child(4)))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
</style>
