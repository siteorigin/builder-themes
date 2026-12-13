<script>
	/**
	 * Class passes, memberships and packages as plain, softly framed panels (never a plan table): each with its name, a
	 * description, its price with the words before and after it, a note kept beside the price (what it covers, how to
	 * cancel), what it includes and an action. The plan with a badge is the one the owner marked as most chosen: it takes
	 * a modifier class, a brand edge and the primary button. Nothing is marked unless the owner does it. Rows of the
	 * panels share their lines (subgrid), so prices and actions sit level whatever the copy length. A plan with nothing to
	 * show is left out, and a section with none is left out of the page; the editor's Edit (so_editing) keeps them, to be
	 * filled.
	 */

	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Passes and memberships',
		headingLevel = 'h2',
		lead = 'Drop in for a class, buy a pass or join for the month.',
		plans,
		variant_tone = 'default',
		variant_layout = 'auto',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most); with the section's heading
	 * cleared it takes that heading's level itself, so the outline skips none either way. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A plan with something to show: a name, words, a price, what it includes or an action. */
	const usable = (plan) =>
		has(plan?.name) || has(plan?.description) || has(plan?.price) || has(plan?.priceNote) || has(plan?.features) ||
		(has(plan?.actionLabel) && has(plan?.actionLink));
	/** The plans a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(plans) ? plans : []).filter((plan) => so_editing || usable(plan)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const stack = $derived(variant_layout === 'stack' || shown.length === 1);
	const columns = $derived(variant_layout === 'pairs' ? 2 : shown.length === 4 ? 4 : Math.min(shown.length, 3));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- A section with no plan to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul class={['pricing__plans', stack ? 'pricing__plans--stack' : 'pricing__plans--rows', so_o?.grid]} style:--pricing-count={columns}>
				{#each plans ?? [] as plan (plan.id)}
					{#if shown.includes(plan)}
						{@const featured = has(plan.badge)}
						<li class={['pricing__plan', variant_tone !== 'inverse' && 'so-surface', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name) || featured}
								<div class="pricing__top">
									{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
									{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
								</div>
							{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
							{#if has(plan.price) || has(plan.priceNote)}
								<div class="pricing__cost">
									<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
									{#if has(plan.price)}
										<p class="pricing__price-row">
											{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
											<bdi data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', String(plan.price).length > 6 && 'pricing__price--long', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</bdi>
											{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
										</p>
									{/if}
									{#if has(plan.priceNote)}<p data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.note, so_oi?.[plan.id]?.note]}>{plan.priceNote}</p>{/if}
								</div>
							{/if}
							{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
							{#if has(plan.actionLabel) && has(plan.actionLink)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink}
									aria-label={has(plan.name) && !plan.actionLabel.includes(plan.name) ? [plan.actionLabel, plan.name].join(' · ') : undefined}
									appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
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
	:where(.pricing) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.pricing--tone-default) {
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.pricing {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.pricing__inner {
		container: pricing / inline-size;
	}
	.pricing__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.pricing__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.pricing__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The panels: softly framed, flat, one to four across; each spans five shared rows so its parts sit level. */
	.pricing__plans {
		display: grid;
		gap: var(--so-space-lg);
		align-items: stretch;
	}
	.pricing__plan {
		display: grid;
		row-gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border: 1px solid var(--sx-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--sx-panel);
		color: inherit;
	}
	.pricing__plan--featured {
		border-color: var(--so-surface-ink, var(--so-color-brand));
		box-shadow: inset 0 0 0 1px var(--so-surface-ink, var(--so-color-brand));
	}
	.pricing__top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	/* Said in words, not colour alone: the owner's own label for the plan they mark. */
	.pricing__badge {
		padding: 2px var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 14%, transparent);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.pricing__description {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.pricing__cost {
		container-type: inline-size;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--sx-rule);
		font-variant-numeric: tabular-nums;
	}
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	/* At display size the figures are proportional, so "£110" sets close rather than spaced out in tabular cells. */
	.pricing__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums proportional-nums;
	}
	.pricing__prefix,
	.pricing__period {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
	}
	.pricing__price-note {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.pricing__features) {
		align-self: start;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:global(.pricing__action) {
		align-self: end;
		width: 100%;
	}

	.pricing__plans:where(.pricing__plans--stack) {
		max-width: 36rem;
	}
	/* Across a row align the prices and actions. A stacked plan follows its own content. */
	@container pricing (min-width: 40rem) {
		:where(.pricing__plans--rows) .pricing__plan {
			grid-template-rows: subgrid;
			grid-row: span 5;
		}
		:where(.pricing__plans--rows) .pricing__top {
			grid-row: 1;
		}
		:where(.pricing__plans--rows) .pricing__description {
			grid-row: 2;
		}
		:where(.pricing__plans--rows) .pricing__cost {
			grid-row: 3;
		}
		:where(.pricing__plans--rows) :global(.pricing__features) {
			grid-row: 4;
		}
		:where(.pricing__plans--rows) :global(.pricing__action) {
			grid-row: 5;
		}
		.pricing__plans:where(.pricing__plans--rows) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.pricing__plan:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container pricing (min-width: 56rem) {
		.pricing__plans:where(.pricing__plans--rows) {
			grid-template-columns: repeat(var(--pricing-count, 3), minmax(0, 1fr));
		}
		.pricing__plan:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
	}

	/* A narrow plan leaves less room for prices with a prefix, a separator or cents. */
	@container (max-width: 16rem) {
		.pricing__price {
			font-size: var(--so-text-h2-size);
		}
		.pricing__price:where(.pricing__price--long) {
			font-size: var(--so-text-h3-size);
		}
	}
</style>
