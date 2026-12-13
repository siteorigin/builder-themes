<script>
	/**
	 * Pricing: ruled columns, one per plan, each opened by a heavy rule: an index, the name in display type, the
	 * price large with its prefix and period small in the label face and any note on what moves it on its own line in
	 * small sentence-case text, a ruled check list and a button. A recommendation can carry a badge alone
	 * or stand on a solid field. From desktop the columns share their rows, so prices, lists and buttons line up.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Packages',
		heading = 'Three ways to start, one fee for each',
		headingLevel = 'h2',
		lead = 'Sample prices. Every fee is agreed in writing before work begins, and nothing is added without your say-so.',
		plans = [],
		numbered = true,
		variant_highlight = 'solid',
		variant_tone = 'default',
		variant_opening = 'stepped',
		variant_crop = 'portrait',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const linked = (plan) => has(plan.actionLabel) && (has(plan.actionLink) || so_editing === true);
	const filled = (plan) => has(plan.name) || has(plan.description) || has(plan.price) || has(plan.priceNote) || has(plan.features) || has(plan.image) || linked(plan);
	const rows = $derived(plans.filter(filled));
	/** One plan's picture opens them all on theirs. The editor then keeps an empty picture's place, to be filled. */
	const pictured = $derived(rows.some((plan) => has(plan.image)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each plan's name sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!hasIntro && !rows.length && so_editing !== true}
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--opening-${variant_opening}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
			<ul
				hidden={!rows.length}
				class={[
					'pricing__grid',
					pictured && 'pricing__grid--pictured',
					`pricing__grid--${variant_crop}`,
					rows.length === 1 && 'pricing__grid--one',
					rows.length === 4 && 'pricing__grid--four',
					so_o?.grid
				]}
			>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge) && variant_highlight !== 'badge'}
					<li
						hidden={!filled(plan)}
						class={[
							'pricing__plan',
							featured && 'pricing__plan--featured',
							pictured && has(plan.image) && 'pricing__plan--pictured',
							featured && variant_highlight === 'accent' && 'pricing__plan--accent',
							so_o?.plan,
							so_oi?.[plan.id]?.plan
						]}
					>
						{#if pictured && (so_editing === true || has(plan.image))}
							<div class="pricing__frame">
								<SoImage
									image={plan.image}
									sizes={rows.length >= 3 && rows.length !== 4 ? '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 50vw, 100vw'}
									class={['pricing__image', so_o?.planImage, so_oi?.[plan.id]?.planImage]}
								/>
							</div>
						{:else if pictured && numbered}
							<div class="pricing__frame pricing__frame--number" aria-hidden="true"></div>
						{/if}
						<div class="pricing__plan-head">
							<div class={['pricing__title-row', !numbered && 'pricing__title-row--plain']}>
								{#if has(plan.name)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.planName, so_oi?.[plan.id]?.planName]}>{plan.name}</svelte:element>
								{/if}
								{#if has(plan.badge)}<span data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</span>{/if}
							</div>
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>
						{#if has(plan.price) || has(plan.priceNote)}
							<p class="pricing__price-row">
								{#if has(plan.price)}
									{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
									<span
										data-so-text={so_text?.('plans.price', plan.id)}
										style:--pricing-digits={Math.max(String(plan.price).length, 9)}
										class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}
									>{plan.price}</span>
									{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
								{/if}
								{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
							</p>
						{/if}
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
						{#if has(plan.actionLabel)}
							<div hidden={!linked(plan)} class="pricing__actions">
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}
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
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.pricing__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.pricing__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__lead {
		color: var(--so-color-on-inverse);
	}

	/* The columns: each opens on a heavy rule, and the plans count themselves (the list's own count). */
	.pricing__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		counter-reset: pricing;
	}

	.pricing__plan {
		position: relative;
		container-type: inline-size;
		counter-increment: pricing;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xl);
		min-width: 0;
		padding-block: var(--so-space-xl);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		color: inherit;
		background: none;
	}
	/* A recommendation gets ink on a light page, brand on a dark one, or an accent field. Its buttons and
	   focus ring take the colours drawn on that ground. */
	.pricing__plan:where(.pricing__plan--featured) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-inline: var(--so-space-xl);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.pricing--tone-inverse) .pricing__plan:where(.pricing__plan--featured) {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.pricing__plan-head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* Index and badge on one line of markers, the name beneath. */
	.pricing__title-row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas: 'idx badge' 'name name';
		align-items: center;
		gap: var(--so-space-xs);
	}
	.pricing__title-row::before {
		grid-area: idx;
		content: counter(pricing, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__title-row::before,
	:where(.pricing__plan--featured) .pricing__title-row::before {
		color: inherit;
	}
	.pricing__name {
		grid-area: name;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.25);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	/* One lime mark, square, with ink on it. */
	.pricing__badge {
		grid-area: badge;
		justify-self: end;
		/* The badge sits in the marker line without making it taller than the index beside it. */
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		margin-block: calc(var(--so-space-2xs) * -1);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.pricing__description {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.pricing--tone-inverse) .pricing__description,
	:where(.pricing__plan--featured) .pricing__description {
		color: inherit;
	}

	/* The amount in display type; the words around it (from, per project, plus GST) small in the label face on its
	   baseline. */
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
	}
	.pricing__price {
		unicode-bidi: isolate;
		min-width: 0;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-body-size), 156cqi / var(--pricing-digits, 9), var(--so-text-h2-size));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	/* A note on the price (what moves it, what it includes) is a sentence: on its own line under the amount, in the
	   small text style rather than the label face, so it reads while plans are compared. */
	.pricing__price-note {
		flex-basis: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.pricing__prefix,
	.pricing__period {
		min-width: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
		word-break: auto-phrase;
	}
	:where(.pricing--tone-inverse) .pricing__prefix,
	:where(.pricing--tone-inverse) .pricing__period,
	:where(.pricing--tone-inverse) .pricing__price-note,
	:where(.pricing__plan--featured) .pricing__prefix,
	:where(.pricing__plan--featured) .pricing__period,
	:where(.pricing__plan--featured) .pricing__price-note {
		color: inherit;
	}

	/* A ruled check list: a hairline closes each line. */
	:where(.pricing__plan) :global(.pricing__features) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.pricing__plan) :global(.pricing__features > li) {
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}

	/* A full-width button on a phone, its own width from tablet. */
	.pricing__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
	}
	:where(.pricing__actions) :global(.pricing__action) {
		width: 100%;
	}

	@media (min-width: 768px) {
		.pricing__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.pricing__actions {
			align-items: start;
		}
		:where(.pricing__actions) :global(.pricing__action) {
			width: fit-content;
		}
	}

	/* Opened on pictures: no rule and no number over them, and the rows after the picture still line up. */
	.pricing__plan:where(.pricing__grid--pictured > *) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.pricing__plan:where(.pricing__grid--pictured > .pricing__plan--featured) {
		padding-block-start: var(--so-space-xl);
	}
	.pricing__title-row:where(.pricing__grid--pictured *)::before {
		content: none;
	}
	.pricing__frame {
		align-self: start;
		overflow: clip;
	}
	.pricing__frame:where(.pricing__frame--number) {
		display: grid;
		place-content: center;
		background: color-mix(in srgb, currentColor 8%, transparent);
		font-family: var(--so-text-stat-family);
		font-size: min(var(--so-text-stat-size) * 1.5, 32cqi);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.pricing__frame:where(.pricing__frame--number)::before {
		content: counter(pricing, decimal-leading-zero);
	}
	.pricing__frame:where(.pricing__frame--number),
	:where(.pricing__frame) :global(.pricing__image) {
		inline-size: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	:where(.pricing__grid--square) .pricing__frame:where(.pricing__frame--number),
	:where(.pricing__grid--square) :global(.pricing__image) {
		aspect-ratio: 1;
	}
	:where(.pricing__grid--landscape) .pricing__frame:where(.pricing__frame--number),
	:where(.pricing__grid--landscape) :global(.pricing__image) {
		aspect-ratio: 3 / 2;
	}

	/* On a tablet, two to a row, an odd last plan takes the whole row and stands beside its picture. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.pricing__plan:where(.pricing__plan--pictured:nth-last-child(1 of :not([hidden])):nth-child(odd of :not([hidden]))) {
			grid-column: 1 / -1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(3, auto) 1fr;
		}
		:where(.pricing__plan--pictured:nth-last-child(1 of :not([hidden])):nth-child(odd of :not([hidden]))) .pricing__frame {
			grid-row: 1 / span 4;
			align-self: start;
		}
	}

	/* From desktop each plan is four rows of the grid (head, price, features, button), shared across the row. */
	@media (min-width: 1024px) {
		.pricing__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(16rem, 27%)), 1fr));
		}
		/* The recommended plan's field stands a step above its neighbours and a step below them; what is on it stays in
		   line with theirs. */
		.pricing__grid:where(:has(> .pricing__plan--featured:not([hidden]))) {
			margin-block: var(--so-space-lg);
		}
		.pricing__plan:where(.pricing__plan--featured) {
			border-image: linear-gradient(var(--so-color-inverse) 0 0) fill 0 / 0 / var(--so-space-xl) 0;
		}
		:where(.pricing--tone-inverse) .pricing__plan:where(.pricing__plan--featured) {
			border-image-source: linear-gradient(var(--so-color-brand) 0 0);
		}
		.pricing__grid:where(.pricing__grid--one, .pricing__grid--four) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.pricing__plan-head {
			grid-row: 1;
		}
		.pricing__price-row {
			grid-row: 2;
		}
		:where(.pricing__plan) :global(.pricing__features) {
			grid-row: 3;
		}
		.pricing__plan {
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		.pricing__actions {
			grid-row: 4;
		}
		.pricing__plan:where(.pricing__grid--pictured > *) {
			grid-row: span 5;
		}
		.pricing__plan-head:where(.pricing__grid--pictured *) {
			grid-row: 2;
		}
		.pricing__price-row:where(.pricing__grid--pictured *) {
			grid-row: 3;
		}
		:where(.pricing__grid--pictured .pricing__plan) :global(.pricing__features) {
			grid-row: 4;
		}
		.pricing__actions:where(.pricing__grid--pictured *) {
			grid-row: 5;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. Split sets the heading up to the step line and the standfirst beside it, level with the heading's
	   last line; inset starts the whole opening on the step line, the content beneath back at the start edge. */
	@media (min-width: 768px) {
		.pricing__intro {
			--pricing-tracks: max(2, var(--so-grid-columns));
			--pricing-step: calc(round(down, var(--pricing-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--pricing-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--pricing-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.pricing__eyebrow:where(.pricing__intro > *),
		.pricing__heading:where(.pricing__intro > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.pricing__lead:where(.pricing__intro > *) {
			grid-column: var(--pricing-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		:where(.pricing--opening-inset) .pricing__intro > * {
			grid-column: var(--pricing-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.pricing__intro {
			--pricing-step: calc(round(down, var(--pricing-tracks) / 2, 1) + 1);
		}
		.pricing__heading:where(.pricing__intro > *) {
			grid-column: 1 / min(calc(var(--pricing-step) + 2), calc(var(--pricing-tracks) + 1));
		}
		.pricing__heading:where(.pricing--opening-inset .pricing__intro > *) {
			grid-column: var(--pricing-step) / -1;
		}
	}
	/* A single illustrated offer reads across the page. */
	@media (min-width: 1024px) {
		.pricing__grid:where(.pricing__grid--one.pricing__grid--pictured) {
			grid-template-columns: minmax(0, 1fr);
		}
		.pricing__plan:where(.pricing__grid--one.pricing__grid--pictured > *) {
			grid-row: auto;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: auto auto auto 1fr;
		}
		:where(.pricing__grid--one.pricing__grid--pictured) .pricing__frame {
			grid-row: 1 / -1;
		}
		:where(.pricing__grid--one.pricing__grid--pictured) .pricing__plan-head,
		:where(.pricing__grid--one.pricing__grid--pictured) .pricing__price-row,
		:where(.pricing__grid--one.pricing__grid--pictured) :global(.pricing__features),
		:where(.pricing__grid--one.pricing__grid--pictured) .pricing__actions {
			grid-row: auto;
		}
	}
	.pricing__title-row:where(.pricing__title-row--plain)::before {
		content: none;
	}
	.pricing__plan:where(.pricing__plan--accent) {
		--so-surface-ink: var(--so-color-inverse);
		--so-surface-ink-text: var(--so-color-on-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-inverse) 88%, var(--so-color-accent));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	:where(.pricing__plan--accent) .pricing__badge {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	@media (min-width: 1024px) {
		.pricing__plan:where(.pricing__plan--accent) {
			border-image-source: linear-gradient(var(--so-color-accent) 0 0);
		}
	}
	.pricing:where([hidden]),
	.pricing__grid:where([hidden]),
	.pricing__plan:where([hidden]),
	.pricing__actions:where([hidden]) {
		display: none;
	}
</style>
