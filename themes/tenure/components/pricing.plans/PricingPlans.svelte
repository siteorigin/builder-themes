<script>
	/**
	 * How the firm is paid, as a ruled fee schedule rather than plan cards: under an ink rule, each fee a row with its
	 * serif name, a line on what it is for, its price in tabular figures, what it includes and an action, a hairline
	 * between rows. From desktop the row reads across in three columns (the service, the fee, what it includes); on
	 * phones it stacks. The plan with a badge is the recommended one: its badge stands over its name, its fee takes the
	 * link colour and its action is the primary button. A note under the last hairline says what the fees do not include
	 * (third-party charges, tax), beside the fees it qualifies. Across, the stages stand side by side instead, each led by
	 * its fee set large, for a few stages that follow one another.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Fees',
		heading = 'How we are paid',
		headingLevel = 'h2',
		lead = 'Our fees are agreed in writing before any work begins. We take no commission from any product we recommend.',
		plans,
		noteLabel = '',
		note = '',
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

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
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
			<ul class={['pricing__plans', has(note) && 'pricing__plans--noted', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="pricing__service">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description]}>{@render prose(plan.description)}</p>{/if}
						</div>
						<p class="pricing__price-row">
							{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
							<span class="pricing__fee"><span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>{#if has(plan.period)}{' '}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}</span>
							{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
						</p>
						{#if has(plan.features) || has(plan.actionLabel)}
							<div class={['pricing__detail', so_o?.detail]}>
								{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
								{#if has(plan.actionLabel)}
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}
			<div class={['pricing__note', so_o?.note]} role="note">
				{#if has(noteLabel)}<p data-so-text={so_text?.('noteLabel')} class="pricing__note-label">{noteLabel}</p>{/if}
				<p data-so-text={so_text?.('note')} class="pricing__note-text">{@render prose(note)}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.pricing) {
		--pricing-rule: var(--so-color-border);
		--pricing-edge: var(--so-color-text);
		--pricing-mark: var(--so-color-brand);
		--pricing-quiet: var(--so-color-muted);
		--pricing-ink: var(--so-color-text);
	}
	.pricing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.pricing--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		--pricing-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		--pricing-rule: color-mix(in srgb, currentColor 22%, transparent);
		--pricing-edge: currentColor;
		--pricing-mark: var(--so-color-accent);
		--pricing-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--pricing-ink: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pricing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.pricing__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.pricing__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--pricing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.pricing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The schedule: an ink rule above, a hairline between fees. */
	.pricing__plans {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--pricing-edge);
	}
	.pricing__plan {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
		align-items: start;
		padding-block: var(--so-space-xl);
	}
	:where(.pricing__plan + *).pricing__plan {
		border-block-start: 1px solid var(--pricing-rule);
	}

	.pricing__service {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.pricing__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The recommended fee's badge: a small mark in the link colour, standing over the name. */
	.pricing__badge {
		order: -1;
		margin-block-end: var(--so-space-xs);
		color: var(--pricing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__description {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* The fee in the serif, like every figure in the theme; the terms around it small but in the ink, since they are the fee. */
	.pricing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		align-content: flex-start;
		gap: 0 var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	/* A word before the fee ("From") stands on its own line over it, so every fee starts on one edge down the schedule. */
	.pricing__prefix {
		flex-basis: 100%;
	}
	/* The fee and its period are one run of text, so a long fee ("[percentage] to [percentage]") wraps with its period beside its last word. */
	.pricing__fee {
		max-inline-size: 100%;
		text-wrap: balance;
	}
	.pricing__period {
		white-space: nowrap;
	}
	/* The fees are compared down the schedule, so their figures are tabular, in the serif like every figure in the theme. */
	/* A step under the section's heading at every width, so a fee never rivals it. */
	.pricing__price {
		color: var(--pricing-ink);
		font-family: var(--so-text-h2-family);
		font-size: min(calc(var(--so-text-h3-size) * 1.35), calc(var(--so-text-h2-size) * 0.9));
		font-weight: var(--so-text-h2-weight);
		font-variant-numeric: lining-nums tabular-nums;
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.pricing__plan--featured) .pricing__price {
		color: var(--pricing-mark);
	}
	.pricing__price-note {
		flex-basis: 100%;
	}

	.pricing__detail {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.pricing__detail) :global(.pricing__features) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* What the fees do not include: under the schedule's last hairline, in the ink at a readable size, never fine print. */
	/* A schedule with a note closes on a hairline, and the note reads as its last line, close under it. */
	.pricing__plans--noted {
		border-block-end: 1px solid var(--pricing-rule);
	}
	.pricing__note {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 44em;
		margin-block-start: calc(var(--so-space-md) - var(--so-space-2xl));
	}
	.pricing__note-label {
		color: var(--pricing-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.pricing__note-text {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* Phones: a bill. Each fee's name and its price share a line, the figures down the end edge, and what it covers runs
	   on beneath them, so every fee is in sight before any is explained. */
	@media (max-width: 767.98px) {
		.pricing__inner {
			gap: var(--so-space-lg);
		}
		.pricing__note {
			margin-block-start: 0;
		}
		.pricing__plan:where(.pricing--layout-default .pricing__plan) {
			grid-template-columns: minmax(min-content, 1fr) auto fit-content(58%);
			align-items: baseline;
			gap: var(--so-space-2xs) var(--so-space-xs);
			padding-block: var(--so-space-md) calc(var(--so-space-md) + var(--so-space-2xs));
		}
		:where(.pricing--layout-default) .pricing__service,
		:where(.pricing--layout-default) .pricing__price-row {
			display: contents;
		}
		:where(.pricing--layout-default) .pricing__name {
			order: -1;
			grid-column: 1;
			padding-inline-end: var(--so-space-2xs);
			overflow-wrap: break-word;
			hyphens: auto;
		}
		:where(.pricing--layout-default) .pricing__prefix {
			order: -1;
			grid-column: 2;
			overflow-wrap: break-word;
		}
		:where(.pricing--layout-default) .pricing__fee {
			order: -1;
			grid-column: 3;
			overflow-wrap: break-word;
			text-align: end;
		}
		:where(.pricing--layout-default) .pricing__price {
			font-size: var(--so-text-h3-size);
		}
		:where(.pricing--layout-default) .pricing__badge {
			order: -2;
			grid-column: 1 / -1;
			margin-block-end: 0;
		}
		:where(.pricing--layout-default) :is(.pricing__description, .pricing__price-note, .pricing__detail) {
			grid-column: 1 / -1;
			margin-block-start: 0;
		}
		:where(.pricing--layout-default) :is(.pricing__prefix, .pricing__fee, .pricing__price-note) {
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		:where(.pricing--layout-default) .pricing__detail {
			gap: var(--so-space-sm);
		}
		/* What is included runs on as words, parted by a point, rather than a column of ticks. */
		:where(.pricing--layout-default .pricing__detail) :global(ul.pricing__features),
		:where(.pricing--layout-default .pricing__detail) :global(.pricing__features ul) {
			display: block;
			padding: 0;
			list-style: none;
		}
		:where(.pricing--layout-default .pricing__detail) :global(.pricing__features li) {
			display: inline;
			padding: 0;
		}
		:where(.pricing--layout-default .pricing__detail) :global(.pricing__features li::before) {
			content: none;
		}
		:where(.pricing--layout-default .pricing__detail) :global(.pricing__features li::after) {
			content: none;
		}
		:where(.pricing--layout-default .pricing__detail) :global(.pricing__features li:where(:not(:last-child))::after) {
			content: ' · ';
			position: static;
			border: 0;
			transform: none;
		}
	}

	/* Phones: the primary action spans the row. */
	@media (max-width: 767.98px) {
		:where(.pricing__detail) :global(.pricing__action) {
			align-self: stretch;
			width: 100%;
		}
	}

	/* Tablet up: the service and its fee side by side, what it includes under them. */
	@media (min-width: 768px) {
		.pricing__plan {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		.pricing__detail {
			grid-column: 1 / -1;
		}
	}

	/* Desktop: the row reads across, the service, the fee, then what it includes and the action. */
	@media (min-width: 1024px) {
		.pricing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr);
		}
		.pricing__detail {
			grid-column: auto;
		}
	}

	/* Across: one column to a stage from tablet up, the fee first and large, every part on one line with its neighbours'. */
	.pricing__price-row:where(.pricing--layout-across .pricing__price-row) {
		order: -1;
	}
	.pricing__price:where(.pricing--layout-across .pricing__price) {
		font-size: calc(var(--so-text-h2-size) * 1.1);
		line-height: 1.1;
	}
	.pricing__fee:where(.pricing--layout-across .pricing__fee) {
		flex-basis: 100%;
	}
	@media (min-width: 768px) {
		.pricing__plans:where(.pricing--layout-across .pricing__plans) {
			grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
			column-gap: var(--so-space-xl);
		}
		.pricing__plan:where(.pricing--layout-across .pricing__plan) {
			grid-row: span 3;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: var(--so-space-lg);
			border-block-start: 0;
		}
		.pricing__detail:where(.pricing--layout-across .pricing__detail) {
			grid-column: auto;
		}
		/* A word before one fee keeps the fees beside it on its line. */
		.pricing__price-row:where(.pricing--layout-across .pricing__plans:has(.pricing__prefix) .pricing__price-row:not(:has(.pricing__prefix))) {
			padding-block-start: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		}
	}
</style>
