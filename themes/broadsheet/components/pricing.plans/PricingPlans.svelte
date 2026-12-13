<script>
	/**
	 * Broadsheet's rates box: the plans as columns of type parted by thin column rules, never cards. Each column leads with the
	 * rate: the plan's name in the headline face, the price under it at heading size in the same face with its period
	 * and terms on its baseline in the label face, then a sentence on what it is, what it includes, and the plan's
	 * button. The columns are equal (REVIEW.md D45). The recommended plan (the one with a badge) is
	 * named in red beside its name; it is not lifted, widened, boxed or ruled. From tablet the columns share their rows, so names, prices, sentences and buttons
	 * line up across them. One button is filled: the only plan's with a button, else the first
	 * recommended plan's.
	 *
	 * Layouts: "Columns" (the default) parts the plans by column rules; "Boxes" sets each in a thin square frame, the
	 * recommended plan's in full ink with its label on the top line (REVIEW.md D47).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Four issues a year, and the whole archive while you wait',
		headingLevel = 'h2',
		lead = 'Every subscription includes all fourteen issues online. Prices are in US dollars, with postage in the US included.',
		plans = [],
		note = [],
		so_editing = false,
		variant_layout = 'columns',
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
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const action = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink));
	const visible = (plan) => so_editing || has(plan.name) || has(plan.price) || has(plan.priceNote)
		|| has(plan.description) || has(plan.features) || action(plan);
	const listed = $derived((plans ?? []).filter(visible));
	const count = $derived(listed.length);
	// An unlinked label never takes the filled button from a working link.
	const primaryId = $derived.by(() => {
		const actionable = listed.filter(action);
		return (actionable.length === 1 ? actionable[0] : actionable.find((plan) => has(plan.badge)))?.id;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !count && !has(note)}
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, `pricing--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="pricing__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['pricing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul role="list" hidden={!count} class={['pricing__plans', `pricing__plans--${count > 4 ? 'many' : count}`, so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li hidden={!visible(plan)} class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						{#if has(plan.name) || featured}
							<div class="pricing__head">
								{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['pricing__name', so_o?.planName, so_oi?.[plan.id]?.planName]}>{plan.name}</svelte:element>{/if}
								{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['pricing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
							</div>
						{/if}
						<div class="pricing__body">
							{#if has(plan.price) || has(plan.priceNote)}
								<p class="pricing__price-row">
									{#if has(plan.price) && has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class={['pricing__prefix', so_o?.prefix, so_oi?.[plan.id]?.prefix]}>{plan.pricePrefix}</span>{/if}
									{#if has(plan.price)}<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>{/if}
									{#if has(plan.price) && has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class={['pricing__period', so_o?.period, so_oi?.[plan.id]?.period]}>{plan.period}</span>{/if}
									{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class={['pricing__price-note', so_o?.priceNote, so_oi?.[plan.id]?.priceNote]}>{plan.priceNote}</span>{/if}
								</p>
							{/if}
							<div class="pricing__terms">
								{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class={['pricing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p>{/if}
								{#if has(plan.features)}
									<div class={['pricing__features', so_o?.benefits, so_oi?.[plan.id]?.benefits]}>
										<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
									</div>
								{/if}
							</div>
						</div>
						{#if has(plan.actionLabel)}
							<div class="pricing__actions" hidden={!action(plan)}>
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={plan.id === primaryId ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}
			<div class={['pricing__note', so_o?.note]}>
				<SoRichText data-so-text={so_text?.('note')} value={note} />
			</div>
		{/if}
	</div>
</section>

<style>
	.pricing {
		container: rates / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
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
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.pricing__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
		--pricing-line-scale: 100;
		--pricing-box-gap-scale: 100; /* The space between the plans in Boxes, as a percentage of its own. */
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
		--pricing-extra-block: 0;
		--pricing-extra-sides: 0;
		--pricing-inset: calc(var(--pricing-extra-block) * 1rem);
		padding-block: var(--pricing-inset);
		padding-inline: min(10%, calc(var(--pricing-extra-sides) * 1rem));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: repeat(2, auto) 1fr;
		align-content: start;
		min-width: 0;
	}
	/* The badge stands after the name on its line, in the kicker's red capitals, never over it (REVIEW.md D46). */
	.pricing__head {
		grid-row: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		min-width: 0;
	}
	.pricing__badge {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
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

	/* The rate xs under the name, then the sentence and what it includes. From tablet the rate takes a row the plans
	 * share, so their sentences start level (REVIEW.md D45); each list follows its own sentence. */
	.pricing__body {
		grid-row: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		margin-block-start: var(--so-space-xs);
	}
	:where(.pricing__body) :global(.pricing__features) {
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

	/* From tablet the opening stands centred over the plans (REVIEW.md D11), `space.2xl` over the plans. Two or three equal
	 * columns (two for four or more plans), each plan's name, rate, sentence and button rows shared across its row, so
	 * they line up. Every plan after the first in its row has a column rule in the gutter before it. */
	@container rates (min-width: 42rem) {
		.pricing__inner {
			row-gap: var(--so-space-2xl);
		}
		.pricing__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.pricing__lead {
			text-wrap: balance;
		}
		.pricing__plans {
			/* How far the rule stands from the gutter's middle towards the text before it (REVIEW.md D44): the buttons fill
			 * their columns here, so it stands in the middle. */
			--pricing-lean: 0px;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
		}
		.pricing__plans:where(.pricing__plans--3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A plan alone stands on the reading measure under the opening. */
		.pricing__plans:where(.pricing__plans--1) {
			grid-template-columns: minmax(0, var(--so-container-reading));
			justify-content: center;
		}
		.pricing__plan {
			position: relative;
			grid-row: span 4;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		.pricing__body {
			grid-row: 2 / span 2;
			grid-template-rows: subgrid;
			align-content: normal;
		}
		.pricing__terms {
			grid-row: 2;
		}
		.pricing__actions {
			grid-row: 4;
		}
		.pricing__plan::after {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--pricing-lean));
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.pricing__plan:where(.pricing__plans--2 > :nth-child(2n of :not([hidden])), .pricing__plans--4 > :nth-child(2n of :not([hidden])), .pricing__plans--many > :nth-child(2n of :not([hidden])))::after,
		.pricing__plan:where(.pricing__plans--3 > :not(:nth-child(3n + 1 of :not([hidden]))))::after {
			content: '';
		}
		/* A second row of plans stands apart from the first by space, not a rule. */
		.pricing__plan:where(.pricing__plans--4 > :nth-child(n + 3 of :not([hidden])), .pricing__plans--many > :nth-child(n + 3 of :not([hidden]))) {
			margin-block-start: var(--so-space-2xl);
		}
	}

	/* From desktop: as many columns as plans up to four; five or six take three to a row. The buttons no longer
	   fill their columns, so the column rules stand a little nearer the text before them (REVIEW.md D44). */
	@container rates (min-width: 57rem) {
		.pricing__plans {
			--pricing-lean: calc(var(--so-grid-gutter) / 7);
		}
		.pricing__plans:where(.pricing__plans--4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.pricing__plans:where(.pricing__plans--many) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.pricing--layout-columns .pricing__actions) :global(.pricing__action) {
			width: auto;
		}
		.pricing__actions:where(.pricing--layout-columns *) {
			align-items: start;
		}
		.pricing__plan:where(.pricing__plans--4 > :not(:nth-child(1 of :not([hidden]))), .pricing__plans--many > :not(:nth-child(3n + 1 of :not([hidden]))))::after {
			content: '';
		}
		.pricing__plan:where(.pricing__plans--many > :nth-child(3n + 1 of :not([hidden])))::after {
			content: none;
		}
		.pricing__plan:where(.pricing__plans--4 > *, .pricing__plans--many > :nth-child(3 of :not([hidden]))) {
			margin-block-start: 0;
		}
	}

	/*
	 * Boxes (REVIEW.md D47): each plan in a thin square frame, `space.lg` apart, its button as wide as the box. The
	 * recommended plan's frame is the full ink and its label stands on the top line, on the section's own ground, which
	 * every box between the two hands down.
	 */
	.pricing__inner:where(.pricing--layout-boxes *),
	.pricing__plans:where(.pricing--layout-boxes *),
	.pricing__head:where(.pricing--layout-boxes *) {
		background-color: inherit;
	}
	.pricing__plans:where(.pricing--layout-boxes *) {
		--pricing-pad: var(--so-space-lg);
		--pricing-box-gap: calc(var(--so-space-lg) * var(--pricing-box-gap-scale) / 100);
		gap: var(--pricing-box-gap);
	}
	.pricing__plan:where(.pricing--layout-boxes *) {
		position: relative;
		--pricing-inset: calc(max(var(--pricing-pad), var(--so-space-lg)) + var(--pricing-extra-block) * 1rem);
		padding-inline: min(16%, calc(var(--pricing-pad) + var(--pricing-extra-sides) * 1rem));
		border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		border-radius: var(--so-radius-md);
		background-color: inherit;
	}
	.pricing__plan:where(.pricing--layout-boxes .pricing__plan--featured) {
		border-color: currentColor;
	}
	.pricing__plan:where(.pricing--layout-boxes *)::after {
		content: none;
	}
	/* Sit the label across the top rule but keep it in flow. Each additional line moves
	   the name down by a line, including when the reader enlarges the text. */
	.pricing__head:where(.pricing--layout-boxes *) {
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: start;
	}
	.pricing__badge:where(.pricing--layout-boxes *) {
		order: -1;
		margin-block: calc(-1 * var(--pricing-inset) - 0.5lh) calc(var(--pricing-inset) - 0.5lh);
		margin-inline-start: calc(-1 * var(--so-space-xs));
		max-width: calc(100% + var(--so-space-xs));
		padding-inline: var(--so-space-xs);
		background-color: inherit;
	}
	/* The plans share their rows from tablet, so the space between two rows of boxes is the second row's margin. */
	@container rates (min-width: 42rem) {
		.pricing__plans:where(.pricing--layout-boxes *) {
			row-gap: 0;
		}
		.pricing__plans:where(.pricing--layout-boxes .pricing__plans--3) {
			--pricing-pad: var(--so-space-md);
		}
		.pricing__plan:where(.pricing--layout-boxes .pricing__plans--4 > :nth-child(n + 3 of :not([hidden])), .pricing--layout-boxes .pricing__plans--many > :nth-child(n + 3 of :not([hidden]))) {
			margin-block-start: var(--pricing-box-gap);
		}
	}
	/* Four boxes stay two by two until there is room for four. */
	@container rates (min-width: 57rem) {
		.pricing__plans:where(.pricing--layout-boxes *) {
			--pricing-pad: var(--so-space-xl);
		}
		.pricing__plans:where(.pricing--layout-boxes .pricing__plans--4) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.pricing__plan:where(.pricing--layout-boxes .pricing__plans--many > :nth-child(3 of :not([hidden]))) {
			margin-block-start: 0;
		}
	}
	@container rates (min-width: 73rem) {
		.pricing__plans:where(.pricing--layout-boxes .pricing__plans--4) {
			--pricing-pad: var(--so-space-lg);
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.pricing__plan:where(.pricing--layout-boxes .pricing__plans--4 > *) {
			margin-block-start: 0;
		}
	}

	/*
	 * Lines: each plan is one line as large as a headline, its name and then its rate in the second ink, with the sentence,
	 * what it includes and the button in a row under it. The plans follow one another down the page, parted by space.
	 */
	.pricing__intro:where(.pricing--layout-lines *) {
		display: block;
		text-align: start;
	}
	.pricing__plans:where(.pricing--layout-lines .pricing__inner > *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
	}
	.pricing__plan:where(.pricing--layout-lines .pricing__plans > *) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--pricing-line-gap);
		margin-block-start: 0;
		--pricing-line-size: calc(var(--so-text-display-size) * var(--pricing-line-scale) / 100);
		--pricing-line-gap: calc(var(--pricing-line-size) * 0.28);
	}
	.pricing__plan:where(.pricing--layout-lines .pricing__plans > *)::after {
		content: none;
	}
	.pricing__body:where(.pricing--layout-lines *) {
		display: contents;
	}
	.pricing__head:where(.pricing--layout-lines *) {
		display: contents;
	}
	.pricing__name:where(.pricing--layout-lines *),
	.pricing__price:where(.pricing--layout-lines *) {
		min-width: 0;
		font-family: var(--so-text-display-family);
		font-size: var(--pricing-line-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-variant-numeric: lining-nums;
	}
	.pricing__price:where(.pricing--layout-lines *) {
		color: var(--so-color-brand);
	}
	.pricing__price:where(.pricing--layout-lines.pricing--tone-inverse *) {
		color: var(--so-color-accent);
	}
	/* The badge closes the line, after the rate. */
	.pricing__badge:where(.pricing--layout-lines *) {
		order: 1;
	}
	/* The line ends here, however short it is. */
	.pricing__plan:where(.pricing--layout-lines .pricing__plans > *)::before {
		content: '';
		order: 2;
		flex: 0 0 100%;
	}
	.pricing__terms:where(.pricing--layout-lines *) {
		order: 3;
		flex: 1 0 100%;
		min-width: 0;
	}
	.pricing__description:where(.pricing--layout-lines *) {
		max-width: var(--so-container-reading);
	}
	.pricing__actions:where(.pricing--layout-lines *) {
		order: 4;
		flex: 0 1 auto;
		margin-block-start: var(--so-space-lg);
	}
	.pricing__price-row:where(.pricing--layout-lines *) {
		min-width: 0;
	}
	.pricing__price-note:where(.pricing--layout-lines *) {
		flex-basis: auto;
	}
	.pricing__period:where(.pricing--layout-lines *) {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * var(--pricing-line-scale) / 100);
		line-height: var(--so-text-h2-line-height);
		font-weight: 400;
		font-style: italic;
		color: inherit;
	}
	/* What a plan includes runs on as one line, so the three lines stay near enough to read as one sentence. */
	:where(.pricing--layout-lines .pricing__terms) :global(.pricing__features) {
		margin-block-start: var(--so-space-2xs);
	}
	:where(.pricing--layout-lines .pricing__terms) :global(:where(.pricing__features) .so-rich--check) {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	.pricing__description:where(.pricing--layout-lines *) {
		margin-block-start: var(--so-space-2xs);
	}
	/* From desktop the words and the button share the row under the line. */
	@container rates (min-width: 57rem) {
		/* A line of small print more than the space inside a plan: each is whole, and the three still read together. */
		.pricing__plans:where(.pricing--layout-lines .pricing__inner > *) {
			row-gap: calc(var(--so-space-lg) + var(--so-text-small-size) * var(--so-text-small-line-height));
		}
		.pricing__terms:where(.pricing--layout-lines *) {
			flex: 1 1 0;
		}
		.pricing__actions:where(.pricing--layout-lines *) {
			flex: 0 0 18rem;
			align-items: end;
			margin-block-start: var(--so-space-md);
		}
	}

	.pricing__note {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
	}
	.pricing__lead:where(:first-child),
	.pricing__body:where(:first-child),
	.pricing__description:where(.pricing__terms:only-child *),
	.pricing__features:where(.pricing__terms:only-child > :first-child) {
		margin-block-start: 0;
	}
	.pricing__actions:where([hidden]),
	.pricing__plan:where([hidden]),
	.pricing__plans:where([hidden]) {
		display: none;
	}
	.pricing__name, .pricing__badge {
		min-width: 0;
	}
	@container rates (min-width: 42rem) {
		.pricing__note:where(:not(.pricing--layout-lines *)) {
			justify-self: center;
			text-align: center;
		}
	}
	@media print {
		.pricing__plan {
			break-inside: avoid;
		}
	}
</style>
