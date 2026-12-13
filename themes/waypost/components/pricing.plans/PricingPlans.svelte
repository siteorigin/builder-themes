<script>
	/**
	 * Pricing as a rate sheet: a ruled list where each plan (a room, a tour option, a package) is one row. Its name and
	 * description sit at the start, what it includes in the middle, and its price, with the words before and after it,
	 * and its action at the end. A plan with a badge is the recommended one: its rule is marked with a short heavier bar
	 * and its action is the primary button. Without pictures or boxes, the rows read as a table of rates.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Rates at a glance',
		headingLevel = 'h2',
		lead = 'Illustrative rates for two guests, including breakfast.',
		plans,
		note = '',
		termsLabel = '',
		termsLink = null,
		variant_layout = 'rows',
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

	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${Math.min(has(heading) ? level + 1 : level, 6)}`);
	const entries = $derived((plans ?? []).filter((plan) => has(plan.name)));
	const columns = $derived(variant_layout === 'columns' && entries.length > 1);
	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing);
	const terms = $derived(has(termsLabel) && (has(termsLink) || so_editing));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || entries.length || so_editing}
	<section
		class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, columns && 'pricing--columns', so_o?.root, className]}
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
			{#if entries.length}
				<ul
					class={['pricing__plans', so_o?.grid]} role="list"
					style:--pricing-columns={columns && entries.length !== 2 && entries.length !== 4 ? 3 : 2}
				>
					{#each plans as plan (plan.id)}
						{#if has(plan.name)}
							{@const featured = has(plan.badge)}
							{@const buy = linked(plan) || has(plan.price)}
							<li class={[
								'pricing__plan', featured && 'pricing__plan--featured',
								!has(plan.features) && 'pricing__plan--bare', !buy && 'pricing__plan--details',
								so_o?.plan, so_oi?.[plan.id]?.plan
							]}>
								<div class={['pricing__head', so_o?.planHeader, so_oi?.[plan.id]?.planHeader]}>
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>
									{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
									{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								</div>
								{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
								{#if buy}
									<div class={['pricing__buy', so_o?.purchaseStack, so_oi?.[plan.id]?.purchaseStack]}>
										{#if has(plan.price)}
											<p class="pricing__price-row">
												{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
												<span data-so-text={so_text?.('plans.price', plan.id)} dir="auto" class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
												{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
												{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span>{/if}
											</p>
										{/if}
										{#if linked(plan)}
											<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
				{#if has(note) || terms}
					<div class="pricing__terms">
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['pricing__note', so_o?.note]}>{note}</p>{/if}
						{#if terms}<SoLink data-so-text={so_text?.('termsLabel')} link={termsLink} appearance="text" class={['pricing__terms-link', so_o?.terms]}>{termsLabel}</SoLink>{/if}
					</div>
				{/if}
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--pricing-rule: var(--so-color-border);
		--pricing-strong: var(--so-color-text);
		--pricing-muted: var(--so-color-muted);
		--pricing-accent: var(--so-color-brand);
	}
	.pricing:where(.pricing--tone-muted) {
		background: var(--so-color-surface-alt);
		--pricing-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.pricing:where(.pricing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pricing-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--pricing-strong: var(--so-color-on-inverse);
		--pricing-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--pricing-accent: var(--so-color-accent);
	}

	.pricing__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.pricing__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.pricing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pricing-accent);
	}
	.pricing__heading {
		max-width: 18ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.pricing__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--pricing-muted);
	}

	/* The rate sheet: a strong rule over the list, a hairline under every row. */
	.pricing__plans {
		--pricing-share: 3;
		container: waypost-pricing / inline-size;
		inline-size: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--pricing-strong);
	}
	.pricing__plan {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--pricing-rule);
	}
	/* The recommended plan: a short, heavier bar over the start of its rule. */
	.pricing__plan:where(.pricing__plan--featured)::before {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-2xs) / -2);
		inset-inline-start: 0;
		inline-size: var(--so-space-3xl);
		block-size: var(--so-space-2xs);
		background: var(--pricing-accent);
	}

	.pricing__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.pricing__badge {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pricing-accent);
	}
	/* A small square mark and a text label: the recommendation never rests on colour alone. */
	.pricing__badge::before {
		content: '';
		display: inline-block;
		inline-size: 0.6em;
		block-size: 0.6em;
		margin-inline-end: var(--so-space-xs);
		background: currentColor;
	}
	.pricing__description {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--pricing-muted);
	}

	.pricing__buy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.pricing__price-row {
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-2xs);
		margin: 0;
	}
	.pricing__prefix {
		flex-basis: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pricing-muted);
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
	.pricing__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--pricing-muted);
	}
	.pricing__price-note {
		flex-basis: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--pricing-muted);
	}

	:where(.pricing__plan) :global(.pricing__features) {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	.pricing__terms {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.pricing__note {
		max-inline-size: var(--so-container-reading);
		color: var(--pricing-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.pricing__terms) :global(.pricing__terms-link) {
		min-block-size: 44px;
	}
	@container waypost-pricing (min-width: 36rem) {
		:where(.pricing:not(.pricing--columns)) .pricing__plan {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.pricing:not(.pricing--columns) .pricing__plan) :global(.pricing__features) {
			grid-column: 1;
		}
		:where(.pricing:not(.pricing--columns)) .pricing__buy {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.pricing__plan--details.pricing__plan--bare) .pricing__head {
			grid-column: 1 / -1;
		}
		:where(.pricing:not(.pricing--columns) .pricing__plan--details) :global(.pricing__features) {
			grid-column: 2;
			grid-row: 1;
		}
	}
	@container waypost-pricing (min-width: 56rem) {
		:where(.pricing:not(.pricing--columns)) .pricing__plan {
			--pricing-end: calc((100% - 2 * var(--so-space-2xl)) * var(--pricing-share) / 12);
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, var(--pricing-end));
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-2xl);
		}
		:where(.pricing:not(.pricing--columns)) .pricing__plan:where(.pricing__plan--bare) {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--pricing-end));
		}
		:where(.pricing:not(.pricing--columns)) .pricing__plan:where(.pricing__plan--details) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:where(.pricing:not(.pricing--columns) .pricing__plan) :global(.pricing__features) {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.pricing:not(.pricing--columns)) .pricing__buy {
			grid-column: -2;
			grid-row: 1;
		}
	}

	/* Each column keeps a separate rule. Align inclusions and price rows across a shelf. */
	:where(.pricing--columns) .pricing__plans {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem,
			(100% - (var(--pricing-columns) - 1) * var(--so-grid-gutter)) / var(--pricing-columns)
		)), 1fr));
		column-gap: var(--so-grid-gutter);
		border: 0;
	}
	:where(.pricing--columns) .pricing__plan {
		border-block-start: 1px solid var(--pricing-strong);
		border-block-end: 0;
		align-content: start;
	}
	:where(.pricing--columns) .pricing__badge {
		order: 1;
	}
	:where(.pricing--columns) :global(.pricing__action) {
		margin-block-start: auto;
	}
	@supports (grid-template-rows: subgrid) {
		@container waypost-pricing (min-width: 36rem) {
			:where(.pricing--columns) .pricing__plan {
				grid-template-rows: subgrid;
				grid-row: span 3;
			}
			:where(.pricing--columns) .pricing__buy {
				grid-row: 3;
			}
		}
	}
</style>
