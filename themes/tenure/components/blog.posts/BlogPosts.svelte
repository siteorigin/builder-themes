<script>
	/**
	 * Insights: a collection's newest entries as a ledger. Featured first (the default) shows the newest large, its
	 * picture beside a serif headline, then the rest as ruled rows under an ink top rule: the topic, date and author in
	 * a narrow start column, the serif title and excerpt beside them. Text only is the rows alone; Image left, Image
	 * right and Alternating put a small picture in each row; Standard is a single reading column with a picture above
	 * each entry; Grid and Masonry set the entries in columns with no boxes, the picture carrying each one.
	 *
	 * Every row is one link (the title's, stretched over it), so hover lands anywhere on it and turns the title the brand colour.
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, and
	 * nothing when there are none. The Read more cue follows the title's link too, but is left out of the Tab order and
	 * hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Insights',
		headingLevel = 'h2',
		lead = 'Notes from our planners on pensions, tax and estates, written for the families we advise and anyone deciding whether to talk to us.',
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

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	/** Rows of the ledger: every entry of Text only, and every entry after the first of Featured first. */
	const ruled = (index) => variant_layout === 'text' || (variant_layout === 'featured' && index > 0);
	const pictured = (item, index) => !ruled(index) && has(item.image);
	/** Titles sit one level below the section's heading, or take its level when the section shows none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	/** Whether a row has anything for its start column: a topic, a date or an author. */
	const aside = (item) => (showCategories && has(item.category)) || dated(item) || authored(item);
</script>

<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--columns-${columns}`,
		`posts--shape-${String(imageShape).replace('/', '-')}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', so_o?.list]}>
				{#each entries as item, index (item.id)}
					<li class={['posts__item', ruled(index) && 'posts__item--row', so_o?.entryRow]}>
						<article class={['posts__card', pictured(item, index) ? 'posts__card--pictured' : 'posts__card--bare', so_o?.card]}>
							{#if pictured(item, index)}<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />{/if}
							<div class={['posts__body', ruled(index) && aside(item) && 'posts__body--aside', so_o?.cardBody]}>
								{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
								<svelte:element this={itemHeading} class="posts__title-heading"><SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink></svelte:element>
								{#if dated(item) || authored(item)}
									<p class={['posts__meta', so_o?.cardMeta]}>
										{#if dated(item)}
											{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
										{/if}
										{#if authored(item)}<span>{item.byline}</span>{/if}
									</p>
								{/if}
								{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
								{#if showReadMore && has(readMoreLabel)}
									<SoLink link={item.pageLink} appearance="text" tabindex="-1" aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</SoLink>
								{/if}
							</div>
						</article>
					</li>
				{/each}
			</ul>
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
	:where(.posts__card) :global(.posts__image) {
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
	/* The title's heading adds the outline level and no box: the link inside is what the row lays out. */
	.posts__title-heading {
		display: contents;
	}
	:where(.posts__body) :global(.posts__title) {
		max-width: 26em;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	/* The title closes on an arrow at rest, as a person's name and a service do, so it reads as the way in before any
	   hover; joined to the last word, it never wraps alone. */
	:where(.posts__body) :global(.posts__title::after) {
		content: '\00a0\2192';
		display: inline-block;
		color: var(--posts-mark);
		font-family: var(--so-font-body);
		font-size: 0.8em;
		text-decoration: none;
	}
	:where(.posts__body:dir(rtl)) :global(.posts__title::after) {
		content: '\00a0\2190';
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
	:where(.posts__body) :global(.posts__more) {
		margin-block-start: auto;
		padding-block-start: var(--so-space-md);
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

	/* Image left, Image right, Alternating and Standard are ruled rows too, each with its picture. */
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
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
	}

	@media (min-width: 768px) {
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
		:where(.posts__item--row .posts__body) :global(.posts__title) {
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
		:where(.posts__item--row .posts__body) :global(.posts__more) {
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
		:where(.posts--layout-featured .posts__item:first-child .posts__body) :global(.posts__title) {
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
	@media (min-width: 1024px) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			columns: var(--posts-cols);
		}
	}
	/* Phones: the newest is a heading in the column like the rest, a little larger. */
	@media (max-width: 767.98px) {
		:where(.posts--layout-featured .posts__item:first-child .posts__body) :global(.posts__title) {
			font-size: calc(var(--so-text-h3-size) * 1.15);
		}
	}
</style>
