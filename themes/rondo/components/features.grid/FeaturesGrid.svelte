<script>
	/**
	 * Services index: each card is a ruled row, an index, a display title, its description and an icon across the
	 * page, the list opened by a heavy rule. Options give two or four columns, stepped blocks, large titles or an opening pinned beside a
	 * single column of rows as they scroll past. A card's own picture (a logo, an app icon or a thumbnail) takes the
	 * icon's place in its own colours. A row with a link is that link: it stretches over the row, which moves on hover and
	 * takes the keyboard's ring; a row without one is still.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we do',
		heading = 'Services shaped around your project',
		headingLevel = 'h2',
		lead = 'Take one service on its own or the whole project from first workshop to launch. Every stage has a fixed fee, agreed before work begins.',
		items = [],
		showNumbers = true,
		markStyle = 'auto',
		variant_tone = 'default',
		variant_opening = 'split',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each card's title sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	/**
	 * A picture of a photo's shape (from 4:3 to 5:2: a thumbnail or a screenshot) runs across the card at its own shape.
	 * Any other stands as a mark of one height in every card: a square app icon or logo, a portrait, a wordmark or
	 * banner far wider than tall, or one whose size is unknown.
	 */
	const wide = (image) => markStyle === 'photo' || (markStyle === 'auto' && Number(image?.height) > 0 && image.width >= image.height * 1.3 && image.width <= image.height * 2.5);
	const marks = $derived(variant_layout !== 'large' && markStyle !== 'none');
	const present = (item) => so_editing === true || has(item.title) || has(item.description) || (marks && has(item.image)) || (has(item.linkLabel) && has(item.link));
	const count = $derived(items.filter(present).length);
	// Five, six and nine services finish with a fuller last row on a three-column stair.
	const thirds = $derived([3, 5, 6, 9].includes(count));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--opening-${variant_opening}`, `features--layout-${variant_layout}`, !showNumbers && 'features--unnumbered', !marks && 'features--plain', so_o?.root, className]}
	hidden={!hasIntro && !count && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul data-count={count} data-thirds={thirds || undefined} hidden={!count} class={['features__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li hidden={!present(item)} class={['features__card', has(item.linkLabel) && has(item.link) && 'features__card--linked', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if marks && (has(item.image) || has(item.icon))}
							<div class="features__mark">
								{#if has(item.image)}
									{#if wide(item.image)}
										<SoImage image={item.image} sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['features__image', 'features__image--wide', markStyle === 'photo' && 'features__image--crop', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									{:else}
										<SoImage image={item.image} sizes="auto, 4rem" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									{/if}
								{:else}
									<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
								{/if}
							</div>
						{/if}
						{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardAction, so_oi?.[item.id]?.cardAction]}>{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.features:where(.features--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the pinned heading takes beside the cards in the
	   sticky-split layout. */
	.features__inner {
		--features-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 52rem;
	}
	.features__eyebrow {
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
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* A ruled list: a heavy ink rule opens it, a hairline closes each row, and each row is a numbered statement with its
	   description beside it. The numbers are the list's own and count whatever the owner adds or removes. */
	.features__grid {
		--features-stair: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		counter-reset: features;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	/* On a phone the index, the title and the mark share the row's first line (the index and the mark centred on the
	   title's first line of type), and the description runs the full width beneath, so a long index reads title first;
	   a wide picture leads the row above them. */
	.features__card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas:
			'idx title mark'
			'text text text';
		align-content: start;
		align-items: start;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		color: inherit;
		background: none;
	}
	.features__card:where(:has(:global(.features__image--wide))) {
		grid-template-areas:
			'mark mark mark'
			'idx title title'
			'text text text';
	}
	.features__card::before {
		grid-area: idx;
		counter-increment: features;
		white-space: nowrap;
		content: counter(features, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		/* One line of the title's type tall, so the index sits centred on the title's first line. */
		line-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		color: var(--so-color-muted);
		font-variant-numeric: tabular-nums;
	}
	:where(.features--tone-inverse) .features__card::before {
		color: var(--so-color-accent);
	}
	.features__mark {
		grid-area: mark;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: end;
		min-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		font-size: var(--so-text-h3-size);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__mark {
		color: var(--so-color-accent);
	}
	/* A card's own picture keeps its colours and never stretches: a mark stands 3rem tall at its own width, and a wide
	   picture runs the card's width at its own height. */
	:where(.features__mark) :global(.features__image) {
		width: auto;
		max-width: 100%;
		height: 3rem;
		object-fit: contain;
	}
	:where(.features__mark) :global(.features__image--wide) {
		width: 100%;
		height: auto;
		border-radius: 0;
	}
	:where(.features__mark) :global(.features__image--crop) {
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.features__title {
		grid-area: title;
		min-inline-size: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.features__text {
		grid-area: text;
		min-width: 0;
		overflow-wrap: anywhere;
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__text {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}
	:where(.features__card) :global(.features__link) {
		grid-column: 1 / -1;
		justify-content: start;
		width: fit-content;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		text-align: start;
	}
	/* The row's one link covers the row (its ::after is the theme's arrow, so the cover is its ::before), and the
	   keyboard's ring goes round the row rather than the label. */
	:where(.features__card) :global(a.features__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.features__card) :global(a.features__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.features__card) :global(a.features__link:where(:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	:where(.features--tone-inverse .features__card) :global(a.features__link:where(:focus-visible))::before {
		outline-color: var(--so-color-on-inverse);
	}


	@media (min-width: 768px) {
		/* Index, statement, description and mark on one line, the link under the description. */
		.features__card {
			grid-template-columns: 3.5rem minmax(0, 5fr) minmax(0, 5fr) minmax(3rem, auto);
			grid-template-areas:
				'idx title text mark'
				'idx title link mark';
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
			padding-block: var(--so-space-xl);
			align-items: start;
		}
		/* A wide picture is a thumbnail at the row's end, a quarter of it, never a track as wide as the picture; every
		   row of a list that has one keeps the same columns, so the titles and descriptions still line up. */
		.features__card:where(.features__grid:has(:global(.features__image--wide)) > *) {
			grid-template-columns: 3.5rem minmax(0, 4fr) minmax(0, 4fr) minmax(0, 3fr);
		}
		.features__card::before {
			line-height: inherit;
			padding-block-start: var(--so-space-xs);
		}
		.features__title {
			line-height: var(--so-text-h2-line-height);
			font-size: calc(var(--so-text-h2-size) * 0.72);
		}
		.features__text {
			margin-block-start: var(--so-space-xs);
		}
		/* The row is already the link's target, so its label sits close under the description: it keeps a fingertip's
		   height (44 px), but pulled up into the row gap by the room that height leaves above its line, so the gap reads
		   as the row gap alone. */
		:where(.features__card) :global(.features__link) {
			grid-area: link;
			margin-block: calc(var(--so-space-xs) * -1);
		}
		@media (hover: hover) and (prefers-reduced-motion: no-preference) {
			.features__title {
				transition: translate 200ms cubic-bezier(0.2, 0, 0, 1);
			}
			/* Only a row that is a link moves under the pointer. */
			:where(.features__card--linked:hover:has(:global(a.features__link))) .features__title {
				translate: var(--so-space-xs) 0;
			}
			:where(.features__card--linked:hover:has(:global(a.features__link))) .features__title:where(:global([dir='rtl'] *)) {
				translate: calc(-1 * var(--so-space-xs)) 0;
			}
			:where(.features--layout-two-columns .features__card:hover) .features__title,
			:where(.features--layout-stair .features__card:hover) .features__title,
			:where(.features--layout-four-columns .features__card:hover) .features__title {
				translate: none;
			}
		}

		/* Two columns: each card a stacked statement under its own heavy rule. */
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
		:where(.features--layout-two-columns) .features__card,
		:where(.features--layout-four-columns) .features__card {
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas:
				'idx mark'
				'title title'
				'text text'
				'link link';
			border-block-start: var(--so-space-rule, 2px) solid currentColor;
			border-block-end: 0;
			padding-block: var(--so-space-sm) var(--so-space-xl);
		}
		/* Stacked, a wide picture leads the card above its index. */
		:where(.features--layout-two-columns, .features--layout-four-columns) .features__card:where(:has(:global(.features__image--wide))) {
			grid-template-areas:
				'mark mark'
				'idx idx'
				'title title'
				'text text'
				'link link';
		}
		:where(.features--layout-two-columns) .features__title,
		:where(.features--layout-four-columns) .features__title {
			font-size: var(--so-text-h3-size);
		}

		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: min(var(--so-grid-gutter), 85% / var(--features-columns));
		}
		:where(.features--layout-sticky-split) .features__intro {
			max-width: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
			grid-column: 1 / var(--features-line);
		}
		:where(.features--layout-sticky-split) .features__heading {
			max-width: 52rem;
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: var(--features-line) / -1;
		}
		:where(.features--layout-sticky-split) .features__grid:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* Beside the pinned heading the room is narrower: the description drops under the statement. */
		:where(.features--layout-sticky-split) .features__card {
			column-gap: min(var(--so-grid-gutter), 5%);
			grid-template-columns: min(10%, 3.5rem) minmax(0, 1fr) auto;
			grid-template-areas:
				'idx title mark'
				'idx text text'
				'idx link link';
		}
		:where(.features--layout-sticky-split) .features__card:where(.features__grid:has(:global(.features__image--wide)) > *) {
			grid-template-columns: min(10%, 3.5rem) minmax(0, 1fr) minmax(0, min(32%, 12rem));
		}
		:where(.features--layout-sticky-split) .features__title {
			font-size: var(--so-text-h3-size);
		}
	}

	/* On a tablet the rows have about two thirds of a desktop's width: four tracks there leave the statement and its
	   description a few words a line each. So the description drops under the statement, the index hanging beside
	   both, as the rows sit beside a pinned heading; from desktop they share the line again. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.features__card:where(.features--layout-default *) {
			grid-template-columns: 3.5rem minmax(0, 1fr) auto;
			grid-template-areas:
				'idx title mark'
				'idx text text'
				'idx link link';
		}
		.features__card:where(.features--layout-default .features__grid:has(:global(.features__image--wide)) > *) {
			grid-template-columns: 3.5rem minmax(0, 1fr) minmax(0, 12rem);
		}
	}

	@media (min-width: 1024px) {
		.features__lead {
			margin-block-start: var(--so-space-sm);
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
	}

	/* Printed, the pinned heading takes its place above the list. */
	@media print {
		:where(.features--layout-sticky-split) .features__inner {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.features--layout-sticky-split) .features__intro {
			position: static;
			grid-column: 1 / -1;
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: 1 / -1;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. Split sets the heading up to the step line and the standfirst beside it, level with the heading's
	   last line; inset starts the whole opening on the step line, the content beneath back at the start edge. */
	@media (min-width: 768px) {
		.features__intro:where(.features:not(.features--layout-sticky-split) *) {
			--features-tracks: max(2, var(--so-grid-columns));
			--features-step: calc(round(down, var(--features-tracks) / 3, 1) + 1);
			--features-half: calc(round(down, var(--features-tracks) / 2, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--features-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--features-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.features__eyebrow:where(.features__intro:where(.features:not(.features--layout-sticky-split) *) > *),
		.features__heading:where(.features__intro:where(.features:not(.features--layout-sticky-split) *) > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.features__lead:where(.features__intro:where(.features:not(.features--layout-sticky-split) *) > *) {
			grid-column: var(--features-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		/* Without a heading the standfirst stays under its eyebrow at the start edge, unless the whole opening is inset. */
		.features__lead:where(.features:not(.features--opening-inset) .features__intro:where(.features:not(.features--layout-sticky-split) *):not(:has(> .features__heading)) > *) {
			grid-column: 1 / -1;
		}
		/* Split, from a tablet: the eyebrow and heading up to the half-way line, kept clear of it, and the standfirst
		   beside them from that line, level with the heading's first line, however long either runs. With no heading,
		   or no standfirst, the opening keeps its stepped shape. */
		.features__eyebrow:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead) > *) {
			grid-row: 1;
			grid-column: 1 / var(--features-half);
		}
		.features__heading:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead) > *) {
			grid-row: 2;
			grid-column: 1 / var(--features-half);
			align-self: start;
			padding-inline-end: var(--so-space-xl);
		}
		.features__lead:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead) > *) {
			grid-row: 2;
			grid-column: var(--features-half) / -1;
			align-self: start;
			margin-block-start: 0;
			padding-block-start: var(--so-space-xs);
		}
		/* With no eyebrow the pair takes the first row. */
		.features__heading:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead):not(:has(> .features__eyebrow)) > *),
		.features__lead:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead):not(:has(> .features__eyebrow)) > *) {
			grid-row: 1;
		}
		:where(.features--opening-inset) .features__intro:where(.features:not(.features--layout-sticky-split) *) > * {
			grid-column: var(--features-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.features__intro:where(.features:not(.features--layout-sticky-split) *) {
			--features-step: calc(round(down, var(--features-tracks) / 2, 1) + 1);
		}
		.features__heading:where(.features__intro:where(.features:not(.features--layout-sticky-split) *) > *) {
			grid-column: 1 / min(calc(var(--features-step) + 2), calc(var(--features-tracks) + 1));
		}
		.features__heading:where(.features--opening-inset .features__intro:where(.features:not(.features--layout-sticky-split) *) > *) {
			grid-column: var(--features-step) / -1;
		}
		.features__heading:where(.features--opening-split .features__intro:where(.features:not(.features--layout-sticky-split) *):has(> .features__heading + .features__lead) > *) {
			grid-column: 1 / var(--features-half);
		}
	}

	/* Stair: the cards are solid blocks, each a step lower than the one before, in the theme's field, soft and dark grounds
	   in turn. On a phone they stack flush, each stepped in a little further. */
	.features__grid:where(.features--layout-stair *) {
		border-block-start: 0;
	}
	.features__card:where(.features--layout-stair *) {
		--features-ground: var(--so-color-field, var(--so-color-brand));
		--features-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--features-mark: var(--so-color-field-accent, currentColor);
		--so-surface-ink: var(--features-ink);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 56%, transparent);
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas:
			'idx mark'
			'title title'
			'text text'
			'link link';
		/* The title starts on the block's lower half, whatever its neighbour's height. */
		grid-template-rows: auto minmax(min-content, 1fr) auto auto;
		padding: var(--so-space-lg);
		border-block-end: 0;
		background: var(--features-ground);
		color: var(--features-ink);
	}
	.features__card:where(.features--layout-stair *):where(:nth-child(3n + 2 of :not([hidden]))) {
		--features-ground: var(--so-color-surface-alt);
		--features-ink: var(--so-color-text);
		--features-mark: var(--so-color-brand);
	}
	.features__card:where(.features--layout-stair.features--tone-muted *):where(:nth-child(3n + 2 of :not([hidden]))) {
		--features-ground: var(--so-color-surface);
	}
	.features__card:where(.features--layout-stair *):where(:nth-child(3n of :not([hidden]))) {
		--features-ground: var(--so-color-inverse);
		--features-ink: var(--so-color-on-inverse);
		--features-mark: var(--so-color-accent);
	}
	.features__card:where(.features--layout-stair.features--tone-inverse *):where(:nth-child(3n of :not([hidden]))) {
		--features-ground: var(--so-color-background);
		--features-ink: var(--so-color-text);
		--features-mark: var(--so-color-brand);
	}
	.features__card:where(.features--layout-stair *)::before,
	.features__text:where(.features--layout-stair *) {
		color: inherit;
		opacity: 1;
	}
	.features__mark:where(.features--layout-stair *) {
		color: var(--features-mark);
	}
	.features__title:where(.features--layout-stair *) {
		align-self: end;
		margin-block-start: var(--so-space-2xl);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		overflow-wrap: anywhere;
	}
	:where(.features--layout-stair .features__card) :global(.features__link) {
		--so-btn-fg: currentColor;
	}
	:where(.features--layout-stair .features__card) :global(a.features__link:where(:focus-visible))::before {
		outline-color: var(--features-ink);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	:where(.features--layout-stair) .features__inner {
		container: service-stair / inline-size;
	}
	/* Keep a photo beside the whole number, including a two-digit index on a narrow card. */
	:where(.features--layout-stair) .features__card:where(:has(:global(.features__image--wide))) {
		grid-template-columns: 2.25ch minmax(0, 1fr);
	}
	:where(.features--layout-stair) .features__grid {
		--features-fall: 0px;
		grid-template-columns: repeat(var(--features-count, 1), minmax(0, 1fr));
		padding-block-end: calc(var(--features-fall) * (var(--features-count, 1) - 1));
	}
	/* On a phone the edge takes the step. A run of three starts again on the paper's edge. */
	@container service-stair (width < 36rem) {
		:where(.features--layout-stair) .features__card:where(:nth-child(3n + 2 of :not([hidden]))) {
			margin-inline-start: calc(var(--so-space-xs) * var(--features-stair) / 100);
		}
		:where(.features--layout-stair) .features__card:where(:nth-child(3n of :not([hidden]))) {
			margin-inline-start: calc(var(--so-space-xs) * 2 * var(--features-stair) / 100);
		}
	}
	/* The number of columns and the repeat of the drop must always agree. If an extra column
	   fits, or one is lost, guessing with auto-fit can put two services on top of one another. */
	@container service-stair (min-width: 36rem) {
		:where(.features--layout-stair) .features__grid:where(:not([data-count='1'])) {
			--features-count: 2;
			--features-fall: calc(min(var(--so-space-xl), var(--so-space-step, var(--so-space-xl))) * var(--features-stair) / 100);
		}
		:where(.features--layout-stair) .features__card {
			padding-block-end: var(--so-space-xl);
			translate: 0 calc(var(--features-offset, 0) * var(--features-fall));
		}
		:where(.features--layout-stair) .features__card:where(:nth-child(even of :not([hidden]))) {
			--features-offset: 1;
		}
	}
	@container service-stair (min-width: 46rem) {
		:where(.features--layout-stair) .features__grid:where([data-thirds]) {
			--features-count: 3;
		}
		:where(.features--layout-stair) .features__card:where([data-thirds] > :nth-child(3n + 1 of :not([hidden]))) {
			--features-offset: 0;
		}
		:where(.features--layout-stair) .features__card:where([data-thirds] > :nth-child(3n + 2 of :not([hidden]))) {
			--features-offset: 1;
		}
		:where(.features--layout-stair) .features__card:where([data-thirds] > :nth-child(3n of :not([hidden]))) {
			--features-offset: 2;
		}
		/* In a run of three the same colour repeats directly underneath. Give the two jobs a boundary. */
		:where(.features--layout-stair) .features__card:where([data-thirds] > :nth-child(n + 4 of :not([hidden]))) {
			border-block-start: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		}
		:where(.features--layout-stair) .features__card:where([data-count='1'] > *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-areas:
				'idx mark'
				'title text'
				'title link';
			grid-template-rows: auto 1fr auto;
			column-gap: var(--so-grid-gutter);
			padding: var(--so-space-xl);
		}
		:where(.features--layout-stair [data-count='1'] > .features__card) .features__text {
			align-self: end;
		}
	}
	@container service-stair (min-width: 60rem) {
		:where(.features--layout-stair) .features__grid {
			--features-fall: calc(var(--so-space-step, var(--so-space-2xl)) * var(--features-stair) / 100);
		}
		:where(.features--layout-stair) .features__grid:where(:not([data-thirds]):has(> :nth-child(4 of :not([hidden])))) {
			--features-count: 4;
			grid-auto-rows: minmax(22rem, auto);
		}
		:where(.features--layout-stair) .features__card:where(:not([data-thirds]) > :nth-child(4n + 3 of :not([hidden]))) {
			--features-offset: 2;
		}
		:where(.features--layout-stair) .features__card:where(:not([data-thirds]) > :nth-child(4n + 4 of :not([hidden]))) {
			--features-offset: 3;
		}
	}

	/* Large: each title is a line of the page's first-heading type, the words small at its end. */
	.features__title:where(.features--layout-large *) {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 0.86);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.features__card:where(.features--layout-large *) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'title'
			'text';
		row-gap: var(--so-space-sm);
	}
	.features__card:where(.features--layout-large *)::before,
	.features__mark:where(.features--layout-large *) {
		display: none;
	}
	@media (min-width: 768px) {
		.features__card:where(.features--layout-large *) {
			grid-template-areas:
				'title'
				'text'
				'link';
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (min-width: 1024px) {
		.features__card:where(.features--layout-large *) {
			grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
			grid-template-areas:
				'title text'
				'title link';
			grid-template-rows: auto 1fr;
			row-gap: var(--so-space-xs);
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		.features__title:where(.features--layout-large *) {
			padding-inline-end: var(--so-space-xl);
		}
	}
	@media (hover: hover) {
		:where(.features--layout-large:not(.features--tone-inverse) .features__card--linked:hover:has(:global(a.features__link))) .features__title {
			color: var(--so-color-brand);
		}
	}

	:where(.features--layout-stair.features--unnumbered) .features__mark:where(:has(:global(.features__image--wide))) {
		grid-column: 1 / -1;
	}
	.features__card:where(.features--unnumbered *)::before {
		display: none;
	}
	:where(.features--unnumbered) .features__title {
		grid-column-start: 1;
	}
	:where(.features--unnumbered.features--layout-sticky-split) .features__text,
	:where(.features--unnumbered.features--layout-sticky-split .features__card) :global(.features__link) {
		grid-column-start: 1;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.features--layout-default.features--unnumbered) .features__text,
		:where(.features--layout-default.features--unnumbered .features__card) :global(.features__link) {
			grid-column-start: 1;
		}
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default.features--plain) .features__card {
			grid-template-columns: 3.5rem minmax(0, 5fr) minmax(0, 5fr) 0;
		}
	}
	.features:where([hidden]),
	.features__grid:where([hidden]),
	.features__card:where([hidden]) {
		display: none;
	}
</style>
