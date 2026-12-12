<script>
	/**
	 * Pricing as service rows: each plan is one line on a hairline, its name and what it is on the start side, what it
	 * includes beside it, and the price (with the words before and after it) and its action on the end edge. The plan
	 * with a badge is the recommended one: a small square mark before the badge's words and the filled button, with no
	 * lift, panel or shadow, so the rows stay equal. Below tablet width a row stacks in the same order.
	 *
	 * Under pictures, each plan hangs under an upright photograph of that kind of work, side by side, its price on the
	 * line after its name.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Sessions and commissions',
		headingLevel = 'h2',
		lead = 'Every fee is agreed in writing before the day, and covers the shoot, the editing and a private online gallery.',
		plans = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul class={['pricing__grid', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						{#if variant_layout === 'pictures' && has(plan.image)}<SoImage image={plan.image} sizes={`${cropped(plan.image, 4 / 5, '(min-width: 768px) 33vw')}, ${cropped(plan.image, 1, '100vw')}`} class={['pricing__image', so_o?.image, so_oi?.[plan.id]?.image]} />{/if}
						<div class="pricing__head">
							<div class="pricing__title-row">
								<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>
								{#if featured}<span data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</span>{/if}
							</div>
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>
						<p class="pricing__price-row">
							{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
							<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
							{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
							{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
						</p>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class={['pricing__features', so_o?.features]} />{/if}
						{#if has(plan.actionLabel)}
							<div class="pricing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'text'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}
									>{plan.actionLabel}</SoLink
								>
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
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--pricing-rule: var(--so-color-border);
		--pricing-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* Words are read on the look's reading sheet, where it has one (the page's own ground otherwise). */
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.pricing:where(.pricing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.pricing:where(.pricing--tone-inverse) {
		--pricing-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--pricing-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over the rows. */
	.pricing__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pricing-muted);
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
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pricing-muted);
	}

	.pricing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	/* One service on one hairline. A phone stacks its parts; tablet puts the price on the end edge. */
	.pricing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--pricing-rule);
	}
	.pricing__plan:where(:last-child) {
		border-block-end: 1px solid var(--pricing-rule);
	}

	.pricing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.pricing__title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The recommended plan's only mark: a small stone square before its words. */
	.pricing__badge {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pricing-muted);
	}
	.pricing__badge::before {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		background: var(--so-color-accent);
	}
	/* What the service is, read as prose: the body text, in the quiet ink. The small text is kept for labels. */
	.pricing__description {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--pricing-muted);
	}

	/* The amount in the heading's weight on a shared baseline, the words around it ("From", "per session") small. */
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.pricing__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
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
		color: var(--pricing-muted);
		text-wrap: pretty;
		word-break: auto-phrase;
	}

	/* What it includes is read item by item, so it is set in the body text too. */
	:where(.pricing__plan) :global(.pricing__features) {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	.pricing__actions {
		display: flex;
		flex-direction: column;
		align-items: start;
	}
	/* The text action is a line of words: padded to a fingertip's height, and optically level with the list's text. */
	:where(.pricing__actions) :global(.pricing__action) {
		padding-block: calc((2.75rem - 1lh) / 2);
	}

	@media (min-width: 768px) {
		.pricing__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.pricing__eyebrow,
		.pricing__heading {
			grid-column: 1 / 8;
		}
		.pricing__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}

		.pricing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.pricing__head {
			grid-column: 1;
			grid-row: 1;
		}
		.pricing__price-row {
			grid-column: 2;
			grid-row: 1;
			justify-content: flex-end;
			text-align: end;
		}
		:where(.pricing__plan) :global(.pricing__features) {
			grid-column: 1;
			grid-row: 2;
		}
		.pricing__actions {
			grid-column: 2;
			grid-row: 2;
			align-items: end;
		}
		/* A text action's label that wraps lines up on the end edge too, under the price. */
		:where(.pricing__actions) :global(.pricing__action:where(.so-btn--text)) {
			text-align: end;
		}
	}

	/* From desktop the row is the site's twelve columns: what it is, what it includes, then the price and action. */
	@media (min-width: 1024px) {
		.pricing__plan {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.pricing__head {
			grid-column: 1 / 6;
			grid-row: 1 / span 2;
		}
		:where(.pricing__plan) :global(.pricing__features) {
			grid-column: 6 / 10;
			grid-row: 1 / span 2;
		}
		.pricing__price-row {
			grid-column: 10 / -1;
		}
		.pricing__actions {
			grid-column: 10 / -1;
		}
	}

	/* Under pictures: the plans side by side, each a photograph, then its words on shared lines, so the names, the prices
	   and the actions line up across the row however long one plan's words are. */
	:where(.pricing--layout-pictures .pricing__plan) :global(.pricing__image) {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.pricing__plan:where(.pricing--layout-pictures *):where(:has(:global(.pricing__image))) {
		padding-block-start: 0;
		border-block: 0;
	}
	@media (max-width: 767.98px) {
		:where(.pricing--layout-pictures .pricing__plan) :global(.pricing__image) {
			aspect-ratio: 1;
		}
	}
	@media (min-width: 768px) {
		.pricing__grid:where(.pricing--layout-pictures *) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-2xl);
		}
		.pricing__plan:where(.pricing--layout-pictures *) {
			grid-row: span 5;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: var(--so-space-md);
			padding-block-end: 0;
			border-block-end: 0;
		}
		/* Placed as a box of its own: Firefox sizes shared rows wrongly from a picture whose wrapper has no box. */
		.pricing__plan:where(.pricing--layout-pictures *) > :global(picture) {
			display: block;
			min-width: 0;
			grid-row: 1;
		}
		:where(.pricing--layout-pictures .pricing__plan) :global(.pricing__image) {
			grid-row: 1;
		}
		.pricing__head:where(.pricing--layout-pictures *) {
			grid-column: 1;
			grid-row: 3;
		}
		.pricing__price-row:where(.pricing--layout-pictures *) {
			grid-column: 1;
			grid-row: 2;
			justify-content: flex-start;
			text-align: start;
		}
		:where(.pricing--layout-pictures .pricing__plan) :global(.pricing__features) {
			grid-column: 1;
			grid-row: 4;
		}
		.pricing__actions:where(.pricing--layout-pictures *) {
			grid-column: 1;
			grid-row: 5;
			align-items: start;
		}
		:where(.pricing--layout-pictures .pricing__actions) :global(.pricing__action:where(.so-btn--text)) {
			text-align: start;
		}
		.pricing__price:where(.pricing--layout-pictures *) {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
		}
	}
</style>
