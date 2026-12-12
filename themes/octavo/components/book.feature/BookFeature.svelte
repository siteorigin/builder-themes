<script>
	/**
	 * Book feature, Octavo's own. The move: a book at trade proportion beside its catalogue entry. The cover keeps its
	 * own 2:3 shape, never cropped, in the site grid's start rail (a quarter of its columns), so the catalogue entry beside
	 * it starts on the column seam every headed band below starts its text on; beside it
	 * run the title and deck, the description, the book's facts as a compact ruled list of figures, a primary action,
	 * and a uniform group of outline buttons, one for each retailer that has a link. The cover comes first and stacks
	 * above the text on a phone; a layout option sets it at the end on a wide screen instead.
	 *
	 * A retailer with no link shows nothing, and with no retailer at all the whole group, its heading included, is
	 * left out: no dead buy button, no heading over nothing. Awards, quotes and sales are never part of it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'A novel',
		heading = 'The Salt Ledger',
		headingLevel = 'h2',
		subtitle = 'A quiet novel about a family that keeps tide tables.',
		cover = { assetId: null, alt: '' },
		body = [
			{ type: 'p', spans: [{ text: 'For four generations the Maren family has kept the tide tables for a small harbour, copying each year’s figures by hand into a ledger that nobody else is allowed to touch. When the last keeper falls ill, his granddaughter comes home to finish the year.' }] },
			{ type: 'p', spans: [{ text: 'The Salt Ledger is a novel about inheritance and attention: what a family hands down when it hands down a habit, and what it costs to keep one.' }] }
		],
		facts,
		retailerHeading = 'Where to buy',
		retailers = [],
		actionLabel = '',
		actionLink = null,
		variant_layout = 'cover-start',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	/** A fact needs both its label and its value; a retailer needs its label and its link, or it shows nothing. */
	const factList = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label) && has(fact?.value)));
	const retailerList = $derived((Array.isArray(retailers) ? retailers : []).filter((retailer) => has(retailer?.label) && has(retailer?.link)));
	const hasHead = $derived(has(eyebrow) || has(heading) || has(subtitle));
	/** With no cover the entry stands on type alone, from the start edge: no empty frame holds the cover's place. */
	const covered = $derived(has(cover));
</script>

<section
	class={['book', 'so-section', `book--layout-${variant_layout}`, `book--tone-${variant_tone}`, covered && 'book--covered', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['book__inner', so_o?.container]}>
		{#if covered}
			<figure class={['book__figure', so_o?.figure]}>
				<SoImage image={cover} fallbackAlt={heading} sizes="(min-width: 768px) 25vw, 240px" class={['book__cover', so_o?.cover]} />
			</figure>
		{/if}
		<div class={['book__content', so_o?.content]}>
			{#if hasHead}
				<div class="book__head">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['book__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['book__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(subtitle)}<p data-so-text={so_text?.('subtitle')} class={['book__subtitle', so_o?.subtitle]}>{subtitle}</p>{/if}
				</div>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['book__body', so_o?.body]} />{/if}
			{#if factList.length}
				<dl class={['book__facts', so_o?.facts]}>
					{#each factList as fact (fact.id)}
						<div class="book__fact">
							<dt data-so-text={so_text?.('facts.label', fact.id)} class="book__fact-label">{fact.label}</dt>
							<dd data-so-text={so_text?.('facts.value', fact.id)} class="book__fact-value">{fact.value}</dd>
						</div>
					{/each}
				</dl>
			{/if}
			{#if has(actionLabel) || retailerList.length}
				<div class="book__buy">
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['book__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if retailerList.length}
						<div class="book__retail" role="group" aria-labelledby={has(retailerHeading) ? uid + '-retail' : undefined}>
							{#if has(retailerHeading)}<p data-so-text={so_text?.('retailerHeading')} class={['book__retail-heading', so_o?.retailHeading]} id={uid + '-retail'}>{retailerHeading}</p>{/if}
							<ul class={['book__retailers', so_o?.retailers]} role="list">
								{#each retailerList as retailer (retailer.id)}
									<li class="book__retailer-item">
										<SoLink data-so-text={so_text?.('retailers.label', retailer.id)} link={retailer.link} appearance="secondary" class={['book__retailer', so_o?.retailer]}>{retailer.label}</SoLink>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.book {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.book:where(.book--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.book:where(.book--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The cover comes first and stacks above the text; the cover's share of the site grid is the part's own variable. */
	.book__inner {
		--book-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.book__figure {
		max-width: 15rem;
		margin: 0;
	}
	/* The cover is never cropped: it takes its own height. With none chosen, the theme's quiet frame stands at 2:3. */
	:where(.book__figure) :global(.book__cover) {
		display: block;
		width: 100%;
		height: auto;
		object-fit: contain;
	}
	:where(.book__figure) :global(.book__cover:where(.so-img)) {
		outline: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		outline-offset: -1px;
	}

	.book__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.book__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34em;
	}
	.book__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.book--tone-inverse) .book__eyebrow {
		color: var(--so-color-accent);
	}
	.book__heading {
		margin: 0;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	/* The deck is set in the reading face, in the text's own ink, as every deck in the theme is. */
	.book__subtitle {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The description is SoRichText's element: reached through :global() from the content column that holds it. */
	:where(.book__content) :global(.book__body) {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* The facts: a compact ruled list in muted sans, figures set tabular, the label in a fixed column. */
	.book__facts {
		align-self: stretch;
		max-width: 26rem;
		margin: 0;
		border-block-start: 1px solid currentColor;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.book--tone-inverse) .book__facts {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}
	.book__fact {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.book__fact-label,
	.book__fact-value {
		margin: 0;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.book__fact-value {
		color: var(--so-color-text);
	}
	:where(.book--tone-inverse) .book__fact-value {
		color: var(--so-color-on-inverse);
	}

	/* The primary action, then the retailer group under it: one outline button each, all the same width. */
	.book__buy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		align-self: stretch;
	}
	.book__retail {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		align-self: stretch;
	}
	.book__retail-heading {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.book--tone-inverse) .book__retail-heading {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
	}
	.book__retailers {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--so-space-sm);
		max-width: 34rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.book__retailer-item {
		display: flex;
		min-width: 0;
	}
	:where(.book__retailer-item) :global(.book__retailer) {
		width: 100%;
		min-height: 46px;
	}

	/*
	 * On a phone the kicker and title come first on the whole measure, at the first heading's size, so the book is the
	 * largest thing on the first screen whatever the length of its title; the cover then sits beside the subtitle (under a
	 * third of the width), as the podcast's sleeve sits beside its deck, and the description, facts and buying links run
	 * the full width under both. Each is placed by name: the description is the rich-text runtime's element, reached
	 * through :global().
	 */
	@media (max-width: 767.98px) {
		:where(.book--covered) .book__inner {
			display: grid;
			grid-template-columns: minmax(5.5rem, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			row-gap: 0;
			align-items: start;
		}
		:where(.book--covered) :is(.book__content, .book__head) {
			display: contents;
		}
		:where(.book--covered) .book__eyebrow {
			grid-column: 1 / -1;
			grid-row: 1;
			margin: 0 0 var(--so-space-xs);
		}
		:where(.book--covered) .book__heading {
			grid-column: 1 / -1;
			grid-row: 2;
			text-wrap: balance;
		}
		.book__figure:where(.book--covered .book__figure) {
			grid-column: 1;
			grid-row: 3;
			max-width: none;
			margin-block-start: var(--so-space-lg);
		}
		:where(.book--covered) .book__subtitle {
			grid-column: 2;
			grid-row: 3;
			margin-block-start: var(--so-space-lg);
		}
		:where(.book--covered) :is(.book__facts, .book__buy),
		:where(.book--covered .book__content) > :global(.book__body) {
			grid-column: 1 / -1;
			margin-block-start: var(--so-space-lg);
		}
		.book__facts {
			width: 100%;
			max-width: none;
		}
	}

	/* From a tablet up the cover and the text sit side by side on the site's grid, the cover on its share of it. */
	@media (min-width: 768px) {
		:where(.book--covered) .book__inner {
			--book-columns: max(2, var(--so-grid-columns));
			--book-span: round(max(1, min(var(--book-columns) - 1, var(--book-columns) * var(--book-split) / 12)), 1);
			--book-line: calc(var(--book-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--book-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.book__figure {
			grid-row: 1;
			grid-column: 1 / var(--book-line);
			max-width: none;
		}
		.book__content {
			grid-row: 1;
			grid-column: var(--book-line) / -1;
		}
		/* The cover at the end: the text keeps its columns, at the start. */
		:where(.book--layout-cover-end) .book__inner {
			--book-line: calc(var(--book-columns) - var(--book-span) + 1);
		}
		:where(.book--layout-cover-end) .book__figure {
			grid-column: var(--book-line) / -1;
		}
		:where(.book--layout-cover-end) .book__content {
			grid-column: 1 / var(--book-line);
		}
	}
	/* On a tablet the cover takes at least four of twelve columns, so it reads as the book and not a thumbnail of it. */
	@media (min-width: 768px) and (max-width: 55.99rem) {
		:where(.book--covered) .book__inner {
			--book-span: round(max(1, min(var(--book-columns) - 1, var(--book-columns) * max(var(--book-split), 4) / 12)), 1);
		}
	}
	/*
	 * Wide, with the cover first: the facts take the last columns (one more than the cover's share), level with the
	 * kicker, and the title, deck, description and buying links keep the columns between, so the opener uses the
	 * page's width instead of stopping two thirds across.
	 */
	@media (min-width: 72rem) {
		:where(.book--covered:not(.book--layout-cover-end)) .book__content:where(:has(> .book__facts)) {
			/* The facts' columns: one more than the cover's share, but never so many that the title has under five. */
			--book-facts-span: max(2, min(var(--book-span) + 1, var(--book-columns) - var(--book-span) - 5));
			display: grid;
			grid-template-columns: subgrid;
			grid-auto-flow: row dense;
			align-items: start;
			row-gap: var(--so-space-xl);
		}
		/* Every part but the facts, the description (the rich-text runtime's element) among them, keeps the middle columns. */
		:where(.book--covered:not(.book--layout-cover-end) .book__content:has(> .book__facts)) > :global(*) {
			grid-column: 1 / calc(-1 - var(--book-facts-span));
		}
		:where(.book--covered:not(.book--layout-cover-end) .book__content) > .book__facts {
			grid-column: calc(-1 - var(--book-facts-span)) / -1;
			grid-row: 1 / span 3;
			max-width: none;
		}
		/* With no cover, the same placement on the whole width: the facts in the last third, level with the kicker. */
		:where(.book:not(.book--covered)) .book__content:where(:has(> .book__facts)) {
			--book-facts: round(max(1, max(2, var(--so-grid-columns)) / 3), 1);
			display: grid;
			grid-template-columns: repeat(max(2, var(--so-grid-columns)), minmax(0, 1fr));
			grid-auto-flow: row dense;
			column-gap: var(--so-grid-gutter);
			align-items: start;
			row-gap: var(--so-space-xl);
		}
		:where(.book:not(.book--covered) .book__content:has(> .book__facts)) > :global(*) {
			grid-column: 1 / calc(-1 - var(--book-facts));
		}
		:where(.book:not(.book--covered) .book__content) > .book__facts {
			grid-column: calc(-1 - var(--book-facts)) / -1;
			grid-row: 1 / span 3;
			max-width: none;
		}
	}
</style>
