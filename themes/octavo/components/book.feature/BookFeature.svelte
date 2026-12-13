<script>
	/**
	 * Book feature, Octavo's own. The move: a book at trade proportion beside its catalogue entry. The cover keeps its
	 * own 2:3 shape, never cropped, in the site grid's start rail (a quarter of its columns), so the catalogue entry beside
	 * it starts on the column seam every headed band below starts its text on; beside it
	 * run the title and deck, the description, the book's facts as a compact ruled list of figures, a primary action,
	 * and a uniform group of outline buttons, one for each retailer that has a link. The cover comes first and stacks
	 * above the text on a phone; a layout option sets it at the end on a wide screen instead.
	 *
	 * Jacket is a page's first screen: the book stands large on a field of cover ink that runs off the page's edge from
	 * the masthead down, and its title is set like a title page beside it, very large in the reading face. The jacket's own
	 * title and author can be typeset over the cover's artwork, so a picture with no lettering is still a book.
	 *
	 * Landscape is the cover opened out: a wide picture runs from edge to edge under the masthead with the title set in its
	 * sky, as on the jacket, and the deck, the facts and the action stand on the page beneath it.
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
		coverTitle = '',
		coverAuthor = '',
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
		variant_ink = 'second',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	/** A fact needs both its label and its value; a retailer needs its label and its link, or it shows nothing. */
	const factList = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label) && has(fact?.value)));
	const retailerList = $derived((Array.isArray(retailers) ? retailers : []).filter((retailer) => has(retailer?.label) && has(retailer?.link)));
	const hasHead = $derived(has(eyebrow) || has(heading) || has(subtitle));
	/** With no cover the entry stands on type alone, from the start edge: no empty frame holds the cover's place. */
	const covered = $derived(has(cover));
	const jacket = $derived(variant_layout === 'jacket');
	const landscape = $derived(variant_layout === 'landscape' && covered);
	/** A title page sets a short title as large as the column takes; a long one, or one with a long word, steps down. */
	const shortTitle = $derived(String(heading ?? '').length <= 18 && String(heading ?? '').split(/\s+/).every((word) => [...word].length <= 7));
	const longTitle = $derived(String(heading ?? '').length > 26 || String(heading ?? '').split(/\s+/).some((word) => [...word].length > 10));
</script>

<section
	class={['book', 'so-section', `book--layout-${variant_layout}`, `book--tone-${variant_tone}`, covered && 'book--covered', jacket && `book--ink-${variant_ink}`, jacket && longTitle && 'book--long', jacket && shortTitle && 'book--short', landscape && 'book--wide', landscape && longTitle && 'book--long', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['book__inner', so_o?.container]}>
		{#if covered}
			<figure class={['book__figure', jacket ? so_o?.jacketField : so_o?.figure]}>
				<div class={['book__jacket', so_o?.jacket]}>
					<SoImage image={cover} fallbackAlt={heading} eager={(jacket || landscape) && so_eager} sizes={landscape ? '(min-width: 768px) 100vw, 270vw' : jacket ? '(min-width: 768px) 32vw, 60vw' : '(min-width: 768px) 25vw, 240px'} class={['book__cover', so_o?.cover]} />
					{#if !landscape && (has(coverTitle) || has(coverAuthor))}
						<!-- The lettering on the jacket: part of the picture, so the title beside it is the one that is read out. -->
						<div class="book__lettering" aria-hidden="true">
							{#if has(coverTitle)}<span data-so-text={so_text?.('coverTitle')} class="book__lettering-title">{coverTitle}</span>{/if}
							{#if has(coverAuthor)}<span data-so-text={so_text?.('coverAuthor')} class="book__lettering-author">{coverAuthor}</span>{/if}
						</div>
					{/if}
				</div>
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
			{#if has(body) || factList.length || has(actionLabel) || retailerList.length}
			<div class="book__reading">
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
		--book-jacket-split: 5;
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

	/* The jacket: the cover and the lettering set over it, sized against the cover itself. */
	.book__jacket {
		--book-focus: 50;
		position: relative;
		container-type: inline-size;
	}
	.book__lettering {
		position: absolute;
		inset: 7cqi 7cqi auto;
		display: grid;
		row-gap: 4cqi;
		color: var(--so-color-on-cover-3, var(--so-color-inverse));
		pointer-events: none;
	}
	.book__lettering-title {
		font-family: var(--so-font-body);
		font-size: 19cqi;
		line-height: 0.9;
		font-weight: 500;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.book__lettering-author {
		font-family: var(--so-text-eyebrow-family);
		font-size: 5.6cqi;
		line-height: 1.2;
		font-weight: var(--so-text-eyebrow-weight);
	}

	.book__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	/* The description, facts and ways to buy: one run with the title, and on a phone a box of its own under it. */
	.book__reading {
		display: contents;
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

	/* Jacket: the ink, and the title page beside it. The field meets the masthead, so the section has no room above it. */
	.book:where(.book--ink-first) {
		--book-field: var(--so-color-cover, var(--so-color-brand));
	}
	.book:where(.book--ink-second) {
		--book-field: var(--so-color-cover-2, var(--so-color-inverse));
	}
	.book:where(.book--ink-third) {
		--book-field: var(--so-color-cover-3, var(--so-color-accent));
	}
	.book:where(.book--layout-jacket) {
		container-type: inline-size;
		padding-block-start: 0;
	}
	:where(.book--layout-jacket) .book__heading {
		font-family: var(--so-font-body);
		font-size: calc(var(--so-text-display-size) * 1.72);
		line-height: 0.88;
		font-weight: 500;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.book--layout-jacket.book--short) .book__heading {
		font-size: calc(var(--so-text-display-size) * 1.95);
		line-height: 0.84;
		letter-spacing: calc(var(--so-text-display-tracking) * 1.4);
	}
	:where(.book--layout-jacket.book--long) .book__heading {
		font-size: calc(var(--so-text-display-size) * 1.08);
		line-height: 0.96;
	}
	:where(.book--layout-jacket) .book__figure {
		display: grid;
		place-items: center;
		max-width: none;
		margin-inline: calc(-1 * var(--so-container-gutter));
		padding: var(--so-space-lg) var(--so-container-gutter);
		background-color: var(--book-field);
	}
	/* Flat, as everything here is: the book lifts off its field by one hard-edged shadow of the field's own ink. */
	:where(.book--layout-jacket) .book__jacket {
		width: 100%;
		max-width: 13.5rem;
		box-shadow: 0.75rem 0.75rem 0 color-mix(in srgb, var(--so-color-on-cover-3, var(--so-color-inverse)) 45%, var(--book-field));
	}
	:where(.book--layout-jacket) .book__inner {
		gap: var(--so-space-lg);
	}
	:where(.book--layout-jacket) .book__content {
		gap: var(--so-space-lg);
	}
	:where(.book--layout-jacket) .book__subtitle {
		margin-block-start: var(--so-space-md);
		max-width: 27em;
	}
	:where(.book--layout-jacket) .book__eyebrow {
		margin-block-end: 0;
	}
	@container (min-width: 42rem) {
		:where(.book--layout-jacket.book--covered) .book__inner {
			display: grid;
			--book-gap: clamp(var(--so-space-lg), 4cqi, var(--so-space-2xl));
			grid-template-columns: calc((100% - var(--book-gap)) * var(--book-jacket-split) / 11) minmax(0, 1fr);
			column-gap: var(--book-gap);
			align-items: stretch;
		}
		:where(.book--layout-jacket) .book__figure {
			grid-row: 1;
			grid-column: 1;
			margin-inline: calc(-1 * (var(--so-container-gutter) + max(0px, (100cqi - var(--so-container-content)) / 2))) 0;
			padding: var(--so-space-lg);
			min-block-size: clamp(34rem, 100svh - 6rem, 45rem);
		}
		:where(.book--layout-jacket) .book__jacket {
			max-width: 24rem;
			box-shadow: 1.125rem 1.125rem 0 color-mix(in srgb, var(--so-color-on-cover-3, var(--so-color-inverse)) 45%, var(--book-field));
		}
		:where(.book--layout-jacket) .book__content {
			grid-row: 1;
			grid-column: 2;
			padding-block: var(--so-space-xl) var(--so-space-lg);
		}
		:where(.book--layout-jacket.book--short) .book__heading {
			max-inline-size: 5.2em;
			font-size: min(calc(var(--so-text-display-size) * 2.75), 12.6cqi);
		}
		:where(.book--layout-jacket) .book__head {
			max-width: none;
			gap: var(--so-space-lg);
		}
		/* The facts and the way to buy stand together at the foot; any height to spare is over them. */
		:where(.book--layout-jacket) .book__facts {
			margin-block-start: auto;
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
			column-gap: var(--so-space-lg);
			max-width: none;
		}
	}
	@container (max-width: 41.99rem) {
		:where(.book--layout-jacket) .book__facts {
			width: 100%;
			max-width: none;
		}
	}

	/*
	 * On a phone the kicker and title come first on the whole measure, at the first heading's size, so the book is the
	 * largest thing on the first screen whatever the length of its title; the cover then sits beside the subtitle (under a
	 * third of the width), as the podcast's sleeve sits beside its deck, and the description, facts and buying links run
	 * the full width under both. Each is placed by name: the description is the rich-text runtime's element, reached
	 * through :global().
	 */
	@media (max-width: 767.98px) {
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__inner {
			display: grid;
			grid-template-columns: minmax(5.5rem, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			row-gap: 0;
			align-items: start;
		}
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) :is(.book__content, .book__head) {
			display: contents;
		}
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__eyebrow {
			grid-column: 1 / -1;
			grid-row: 1;
			margin: 0 0 var(--so-space-xs);
		}
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__heading {
			grid-column: 1 / -1;
			grid-row: 2;
			text-wrap: balance;
		}
		.book__figure:where(.book--covered:not(.book--layout-jacket, .book--wide) .book__figure) {
			grid-column: 1;
			grid-row: 3;
			max-width: none;
			margin-block-start: var(--so-space-lg);
		}
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__subtitle {
			grid-column: 2;
			grid-row: 3;
			margin-block-start: var(--so-space-lg);
		}
		/* The Content's own gap and padding are the reading's here, where the two share no box. */
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__content {
			gap: var(--so-space-lg);
		}
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__reading {
			grid-column: 1 / -1;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: inherit;
			min-width: 0;
			margin-block-start: var(--so-space-lg);
			padding: inherit;
		}
		:where(.book:not(.book--layout-jacket, .book--wide)) .book__facts {
			width: 100%;
			max-width: none;
		}
	}

	/* From a tablet up the cover and the text sit side by side on the site's grid, the cover on its share of it. */
	@media (min-width: 768px) {
		:where(.book--covered:not(.book--layout-jacket, .book--wide)) .book__inner {
			--book-columns: max(2, var(--so-grid-columns));
			--book-span: round(max(1, min(var(--book-columns) - 1, var(--book-columns) * var(--book-split) / 12)), 1);
			--book-line: calc(var(--book-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--book-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.book:not(.book--layout-jacket, .book--wide)) .book__figure {
			grid-row: 1;
			grid-column: 1 / var(--book-line);
			max-width: none;
		}
		:where(.book:not(.book--layout-jacket, .book--wide)) .book__content {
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

	/*
	 * Wide, with the cover first: the facts take the last columns (one more than the cover's share), level with the
	 * kicker, and the title, deck, description and buying links keep the columns between, so the opener uses the
	 * page's width instead of stopping two thirds across.
	 */
	@media (min-width: 72rem) {
		:where(.book--covered:not(.book--layout-cover-end, .book--layout-jacket, .book--wide)) .book__content:where(:has(> .book__reading > .book__facts)) {
			/* The facts' columns: one more than the cover's share, but never so many that the title has under five. */
			--book-facts-span: max(2, min(var(--book-span) + 1, var(--book-columns) - var(--book-span) - 5));
			display: grid;
			grid-template-columns: subgrid;
			grid-auto-flow: row dense;
			align-items: start;
			row-gap: var(--so-space-xl);
		}
		/* Every part but the facts, the description (the rich-text runtime's element) among them, keeps the middle columns. */
		:where(.book--covered:not(.book--layout-cover-end, .book--layout-jacket, .book--wide) .book__content:has(> .book__reading > .book__facts)) > .book__head,
		:where(.book--covered:not(.book--layout-cover-end, .book--layout-jacket, .book--wide) .book__content:has(> .book__reading > .book__facts) > .book__reading) > :global(*) {
			grid-column: 1 / calc(-1 - var(--book-facts-span));
		}
		:where(.book--covered:not(.book--layout-cover-end, .book--layout-jacket, .book--wide) .book__reading) > .book__facts {
			grid-column: calc(-1 - var(--book-facts-span)) / -1;
			grid-row: 1 / span 3;
			max-width: none;
		}
		/* With no cover, the same placement on the whole width: the facts in the last third, level with the kicker. */
		:where(.book:not(.book--covered)) .book__content:where(:has(> .book__reading > .book__facts)) {
			--book-facts: round(max(1, max(2, var(--so-grid-columns)) / 3), 1);
			display: grid;
			grid-template-columns: repeat(max(2, var(--so-grid-columns)), minmax(0, 1fr));
			grid-auto-flow: row dense;
			column-gap: var(--so-grid-gutter);
			align-items: start;
			row-gap: var(--so-space-xl);
		}
		:where(.book:not(.book--covered) .book__content:has(> .book__reading > .book__facts)) > .book__head,
		:where(.book:not(.book--covered) .book__content:has(> .book__reading > .book__facts) > .book__reading) > :global(*) {
			grid-column: 1 / calc(-1 - var(--book-facts));
		}
		:where(.book:not(.book--covered) .book__reading) > .book__facts {
			grid-column: calc(-1 - var(--book-facts)) / -1;
			grid-row: 1 / span 3;
			max-width: none;
		}
	}

	/* With no cover the words open the section, so they keep their own room under the masthead. */
	@container (max-width: 41.99rem) {
		.book__inner:where(.book--layout-jacket:not(.book--covered) .book__inner) {
			padding-block-start: var(--so-space-lg);
		}
	}

	/*
	 * Landscape: the picture is the page's first rows, from edge to edge, and the kicker and the title stand in its sky in
	 * the cover's own ink. Everything else takes the rows beneath it, on the page.
	 */
	.book:where(.book--wide) {
		container-type: inline-size;
		padding-block: 0 var(--so-space-section);
	}
	.book__inner:where(.book--wide .book__inner) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		gap: 0;
	}
	:is(.book__content, .book__head):where(.book--wide *) {
		display: contents;
	}
	.book__figure:where(.book--wide .book__figure) {
		grid-area: 1 / 1 / 4 / -1;
		max-width: none;
		margin-inline: calc(-1 * (var(--so-container-gutter) + max(0px, (100cqi - var(--so-container-content)) / 2)));
	}
	.book__jacket:where(.book--wide .book__jacket) {
		container-type: normal;
	}
	:where(.book--wide .book__figure) :global(.book__cover) {
		aspect-ratio: 3 / 4;
		object-fit: cover;
		object-position: calc(var(--book-focus) * 1%) 100%;
	}
	.book__eyebrow:where(.book--wide .book__eyebrow) {
		z-index: 1;
		grid-area: 1 / 1 / auto / -1;
		margin: 0;
		padding-block: var(--so-space-md) var(--so-space-xs);
		color: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.book__heading:where(.book--wide .book__heading) {
		z-index: 1;
		grid-area: 2 / 1 / auto / -1;
		font-family: var(--so-font-body);
		font-size: 21cqi;
		line-height: 0.84;
		font-weight: 500;
		letter-spacing: calc(var(--so-text-display-tracking) * 1.4);
		color: var(--so-color-on-cover-3, var(--so-color-inverse));
		text-wrap: balance;
	}
	.book__heading:where(.book--wide.book--long .book__heading) {
		font-size: 13cqi;
		line-height: 0.92;
	}
	.book__subtitle:where(.book--wide .book__subtitle) {
		max-width: 27em;
		padding-block: var(--so-space-md);
	}
	.book__facts:where(.book--wide .book__facts) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-md);
		max-width: none;
		border-block-start: 0;
	}
	.book__fact:where(.book--wide .book__fact) {
		display: flex;
		column-gap: var(--so-space-2xs);
		padding-block: 0;
		border-block-end: 0;
	}
	.book__buy:where(.book--wide .book__buy) {
		padding-block-start: var(--so-space-md);
	}
	@container (min-width: 42rem) {
		.book__inner:where(.book--wide .book__inner) {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--so-space-xl);
		}
		:where(.book--wide .book__figure) :global(.book__cover) {
			aspect-ratio: 1536 / 755;
			max-height: 56rem;
		}
		.book__heading:where(.book--wide .book__heading) {
			font-size: min(calc(var(--so-text-display-size) * 3.6), 15.6cqi);
			white-space: nowrap;
		}
		.book__heading:where(.book--wide.book--long .book__heading) {
			font-size: min(calc(var(--so-text-display-size) * 2), 8cqi);
			white-space: normal;
		}
		:is(.book__subtitle, .book__facts):where(.book--wide *) {
			grid-column: 1;
		}
		.book__buy:where(.book--wide .book__buy) {
			grid-area: 4 / 2 / span 2 / auto;
			padding-block-start: var(--so-space-lg);
		}
	}
</style>
