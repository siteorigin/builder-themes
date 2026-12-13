<script>
	/**
	 * Insights: a collection's newest entries as a ledger. Featured first (the default) shows the newest large, its
	 * picture beside a serif headline, then the rest as ruled rows under an ink top rule: the topic, date and author in
	 * a narrow start column, the serif title and excerpt beside them. Text only is the rows alone; Picture at the start, Picture
	 * at the end and Alternating put a small picture in each row; Standard is a single reading column with a picture above
	 * each entry; Grid and Masonry set the entries in columns with no boxes, the picture carrying each one.
	 *
	 * Every row is one link (the title's, stretched over it), so hover lands anywhere on it and turns the title the brand colour.
	 * The Builder fills the feed. An owner can also choose particular reading in place of it. In either case
	 * each article needs a destination and a title, and has just one link, the headline.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Insights',
		headingLevel = 'h2',
		lead = 'Our planners answer questions that come up in meetings, from combining pensions to passing on a family business.',
		collection = '',
		category = '',
		tag = '',
		count = 4,
		columns = '3',
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		showPictures = true,
		handpicked = false,
		selection = [],
		emptyText = '',
		so_editing,
		archiveLabel = '',
		archiveLink = null,
		items = [],
		variant_tone = 'default',
		variant_layout = 'featured',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(((handpicked ? selection : items) ?? []).filter((item) => has(item.pageLink) && has(item.title)));
	const empty = $derived(!so_editing && !entries.length && !has(emptyText));
	/** Rows of the ledger: every entry of Text only, and every entry after the first of Featured first. */
	const ruled = (index) => variant_layout === 'text' || (variant_layout === 'featured' && index > 0);
	const pictured = (item, index) => showPictures && !ruled(index) && has(item.image);
	/** Titles sit one level below the section's heading, or take its level when the section shows none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	/** Whether a row has anything for its start column: a topic, a date or an author. */
	const aside = (item) => (showCategories && has(item.category)) || dated(item) || authored(item);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'posts',
		!empty && 'so-section',
		!empty && `posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--columns-${columns}`,
		`posts--shape-${String(imageShape).replace('/', '-')}`,
		so_o?.root,
		className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['posts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{@render prose(lead)}</p>{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', entries.length === 1 && 'posts__list--single', entries.length === 2 && 'posts__list--pair', so_o?.list]}>
				{#each entries as item, index (item.id)}
					<li class={['posts__item', ruled(index) && 'posts__item--row', so_o?.entryRow]}>
						<article class={['posts__card', pictured(item, index) ? 'posts__card--pictured' : 'posts__card--bare', so_o?.card]}>
							{#if pictured(item, index)}
								<div class="posts__frame">
									<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />
								</div>
							{/if}
							<div class={['posts__body', ruled(index) && aside(item) && 'posts__body--aside', so_o?.cardBody]}>
								{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
								<svelte:element this={itemHeading} class={['posts__title-heading', so_o?.cardTitle]}>
									<SoLink link={item.pageLink} appearance="plain" class="posts__title">{item.title}</SoLink>
								</svelte:element>
								{#if dated(item) || authored(item)}
									<p class={['posts__meta', so_o?.cardMeta]}>
										{#if dated(item)}
											{#if isDate(item.date)}<time class="posts__date" datetime={item.date}>{item.dateLabel}</time>{:else}<span class="posts__date">{item.dateLabel}</span>{/if}
										{/if}
										{#if authored(item)}<span class="posts__author">{item.byline}</span>{/if}
									</p>
								{/if}
								{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{@render prose(item.excerpt)}</p>{/if}
								{#if showReadMore && has(readMoreLabel)}
									<span aria-hidden="true" data-so-text={so_text?.('readMoreLabel')} class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
								{/if}
							</div>
						</article>
					</li>
				{/each}
			</ul>
			{#if has(archiveLabel) && has(archiveLink)}
				<SoLink link={archiveLink} appearance="text" class={['posts__archive', so_o?.archive]}>
					<span data-so-text={so_text?.('archiveLabel')}>{archiveLabel}</span>
				</SoLink>
			{/if}
		{:else if has(emptyText)}
			<p class={['posts__empty', so_o?.message]} data-so-text={so_text?.('emptyText')}>{emptyText}</p>
		{/if}
	</div>
</section>

<style>
	/* The ground's colours and the options' values, all weightless, so each option below overrides the default. */
	:where(.posts) {
		--posts-rule: var(--so-color-border);
		--posts-edge: var(--so-color-text);
		--posts-mark: var(--so-color-brand);
		--posts-soft: var(--so-color-muted);
		--posts-hover: var(--so-color-brand);
		--posts-ratio: 3 / 2;
		--posts-cols: 3;
	}
	.posts {
		container: reading / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.posts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.posts--tone-inverse) {
		--posts-rule: color-mix(in srgb, currentColor 20%, transparent);
		--posts-edge: currentColor;
		--posts-mark: var(--so-color-accent);
		--posts-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--posts-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.posts--layout-standard) {
		--posts-ratio: 16 / 9;
	}
	:where(.posts--shape-16-9) {
		--posts-ratio: 16 / 9;
	}
	:where(.posts--shape-3-2) {
		--posts-ratio: 3 / 2;
	}
	:where(.posts--shape-4-3) {
		--posts-ratio: 4 / 3;
	}
	:where(.posts--shape-1-1) {
		--posts-ratio: 1 / 1;
	}
	:where(.posts--shape-3-4) {
		--posts-ratio: 3 / 4;
	}
	:where(.posts--columns-2) {
		--posts-cols: 2;
	}
	:where(.posts--columns-4) {
		--posts-cols: 4;
	}

	.posts:where([hidden]) {
		display: none;
	}
	.posts__card:where(:has(:global(.posts__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	:where(.posts__body) :global(.posts__title:where(:focus-visible)) {
		outline: none;
	}
	.posts__empty {
		margin-block: var(--so-space-md) 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.posts__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.posts__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The heading group: eyebrow close above the title, the lead a step below, the entries well clear of both. */
	.posts__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--posts-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.posts__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.posts__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.posts__list {
		--posts-picture-share: 4;
		--posts-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.posts__eyebrow, .posts__heading, .posts__lead) + .posts__list {
		margin-block-start: var(--so-space-2xl);
	}

	/* An entry: a picture (when it has one) above or beside its words, the title's link stretched over the whole. */
	.posts__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		height: 100%;
	}
	.posts__frame {
		overflow: hidden;
		min-width: 0;
		border-radius: var(--so-radius-sm);
	}
	:where(.posts__frame) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.posts__body {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.posts__category {
		margin-block-end: var(--so-space-xs);
		color: var(--posts-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.posts__title-heading {
		min-width: 0;
		max-width: min(100%, 26em);
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.posts__body) :global(.posts__title) {
		--title-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-height: 2.75rem;
		min-width: 2.75rem;
		max-width: 100%;
		margin-block: calc(-1 * var(--title-inset));
		padding-block: var(--title-inset);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	/* The title closes on an arrow at rest, as a person's name and a service do, so it reads as the way in before any
	   hover. The arrow is a box of its own, so the hover underline stays on the words; it counts no width, so it keeps to
	   the last word's line and never wraps alone, and draws in the room the title keeps at its end. */
	:where(.posts__body) :global(.posts__title) {
		/* The arrow's indent and glyph (1.25em) at its 0.8em size. */
		padding-inline-end: calc(1.25em * 0.8);
	}
	:where(.posts__body) :global(.posts__title::after) {
		content: '\2192' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
		color: var(--posts-mark);
		font-family: var(--so-font-body);
		font-size: 0.8em;
	}
	:where(.posts__body:dir(rtl)) :global(.posts__title::after) {
		content: '\2190' / '';
	}
	:where(.posts__body:has(.posts__more)) :global(.posts__title) {
		padding-inline-end: 0;
	}
	:where(.posts__body:has(.posts__more)) :global(.posts__title::after) {
		content: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.posts__body) :global(.posts__title) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	:where(.posts__body) :global(.posts__title::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__title) {
			color: var(--posts-hover);
			text-decoration-line: underline;
		}
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		margin-block-start: var(--so-space-xs);
		color: var(--posts-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.posts__text {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* The cue sits at the foot of its entry, so a row of entries ends on one line. */
	.posts__more {
		pointer-events: none;
		color: var(--posts-mark);
		font-family: var(--so-text-small-family);
		font-weight: var(--so-text-eyebrow-weight);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		margin-block-start: auto;
		padding-block-start: var(--so-space-md);
	}

	.posts__more::after {
		content: '\00a0\2192' / '';
	}
	.posts__more:where(:dir(rtl))::after {
		content: '\00a0\2190' / '';
	}
	:where(.posts__inner) :global(.posts__archive) {
		align-self: start;
		margin-block-start: var(--so-space-lg);
	}

	/* The ledger: an ink rule above the first row, hairlines between, one below the last. */
	.posts__item {
		min-width: 0;
	}
	:where(.posts__item--row) {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--posts-rule);
	}
	:where(.posts__item--row:first-child, .posts__item:not(.posts__item--row) + .posts__item--row) {
		border-block-start-color: var(--posts-edge);
	}
	:where(.posts__item--row:last-child) {
		border-block-end: 1px solid var(--posts-rule);
	}
	/* Featured first: the newest stands apart from the rows under it. */
	:where(.posts--layout-featured .posts__item:first-child:not(:last-child)) {
		margin-block-end: var(--so-space-2xl);
	}

	/* Pictures at the start, end, above or alternating are ruled rows too, each with its picture. */
	:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-standard) .posts__item {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-standard) .posts__item:where(:first-child) {
		border-block-start-color: var(--posts-edge);
	}
	:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-standard) .posts__item:where(:last-child) {
		border-block-end: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-standard) .posts__list {
		max-width: var(--so-container-reading);
	}

	/* Grid and a bare entry in it: with no picture, its words hang from a rule instead. */
	:where(.posts--layout-grid, .posts--layout-masonry) .posts__list {
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	:where(.posts--layout-grid, .posts--layout-masonry) .posts__card:where(.posts__card--bare) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--posts-edge);
	}
	:where(.posts--layout-masonry.posts--shape-auto .posts__frame) :global(.posts__image) {
		aspect-ratio: auto;
	}

	@container reading (min-width: 48rem) {
		:where(.posts--layout-grid, .posts--layout-masonry) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			display: block;
			columns: 2;
			column-gap: var(--so-grid-gutter);
		}
		:where(.posts--layout-masonry) .posts__item {
			break-inside: avoid;
			padding-block-end: var(--so-space-2xl);
		}

		/* A row: the topic, date and author in a narrow start column, the title and excerpt beside them. */
		:where(.posts__item--row) .posts__body:where(.posts__body--aside) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			grid-template-areas: 'category title' 'meta text' 'meta more';
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts__item--row) .posts__category {
			grid-area: category;
			margin-block: 0.3em 0;
		}
		:where(.posts__item--row) .posts__title-heading {
			grid-area: title;
		}
		:where(.posts__item--row) .posts__meta {
			grid-area: meta;
			flex-direction: column;
		}
		:where(.posts__item--row:not(:has(.posts__category))) .posts__meta {
			grid-row: 1 / span 3;
			margin-block-start: 0.3em;
		}
		:where(.posts__item--row) .posts__text {
			grid-area: text;
		}
		:where(.posts__item--row) .posts__more {
			grid-area: more;
			justify-self: start;
		}

		/* A picture beside the words: a third of the row, at the start, the end, or by turns. */
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card:where(.posts__card--pictured) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--posts-picture-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-grid-gutter)) * var(--posts-picture-share) / 12);
		}
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__body {
			grid-row: 1;
			grid-column: 1;
		}

		/* The newest, large: its picture and a serif headline beside it. */
		:where(.posts--layout-featured .posts__item:first-child) .posts__card:where(.posts__card--pictured) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--posts-featured-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__body {
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--posts-edge);
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__title-heading {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			font-weight: var(--so-text-h2-weight);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
			text-decoration-thickness: 2px;
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__meta {
			margin-block-start: var(--so-space-md);
		}
	}
	@container reading (min-width: 64rem) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			columns: var(--posts-cols);
		}
	}
	/* Let the available entries set the limit. Keep a single reading column within a comfortable measure. */
	:where(.posts--layout-grid, .posts--layout-masonry) .posts__list:where(.posts__list--single) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
	}
	:where(.posts--layout-grid, .posts--layout-masonry) .posts__list:where(.posts__list--pair) {
		--posts-cols: 2;
	}

	/* Phones: the newest is a heading in the column like the rest, a little larger. */
	@container reading (max-width: 47.999rem) {
		:where(.posts--layout-featured .posts__item:first-child) .posts__title-heading {
			font-size: calc(var(--so-text-h3-size) * 1.15);
		}
	}
</style>
