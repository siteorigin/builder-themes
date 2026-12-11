<script>
	/**
	 * Posts: the work index and the journal. A collection's newest entries as captioned pictures: the picture, the
	 * title as the link (it covers the whole entry, so the picture is the target), then a caption of category and
	 * date. No excerpts or author unless asked for, and no card around anything.
	 *
	 * Layouts: Grid (two to four across), Masonry (each picture keeps its own shape), Sequence (a monograph's rhythm: a
	 * large plate, then a pair of unequal width, then a plate on the other side, each picture with its caption under
	 * it and more room between entries than inside one), Featured first (the first entry large with its details
	 * beside it, the rest in the grid), Standard (a single journal column), Image left, Image right and Alternating (a
	 * row each: picture and details), and Text only (a ruled index of titles). Masonry with no
	 * more entries than columns is one row at one picture height, like a contact sheet. On a phone the pictures stack,
	 * or, with Compact rows, each entry is a row with its picture small beside its title (more of the work under an
	 * entry, where the list leads on rather than showing the work again).
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, and
	 * nothing when there are none. The Read more cue follows the title's link too, but is left out of the Tab order
	 * and hidden from screen readers, which hear the title's link once. The text link after the entries (All projects,
	 * say) leads on to the whole collection.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Selected work',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 6,
		columns = '3',
		imageShape = 'auto',
		showExcerpt = false,
		showDate = true,
		showAuthor = false,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		linkLabel = '',
		link = undefined,
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		variant_phone = 'stacked',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	// A picture's width over its height, for a masonry row that sets its pictures to one height.
	const ratio = (image) => (Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : undefined);
	// A masonry row of a few entries is a contact sheet: each entry's column is as wide as its picture at the row's one
	// height, held between 3:4 and 2:1, so a panorama can't take most of the row and a tall work keeps room for its
	// title. A chosen shape gives every entry that shape's width.
	const SHAPES = { '16/9': 16 / 9, '3/2': 3 / 2, '4/3': 4 / 3, '1/1': 1, '3/4': 3 / 4 };
	const share = (item) => Math.min(2, Math.max(0.75, SHAPES[imageShape] ?? ratio(item.image) ?? 1.5));
	const sheet = $derived(variant_layout === 'masonry' ? entries.reduce((sum, item) => sum + share(item), 0) : 0);
	const sheetColumns = $derived(variant_layout === 'masonry' ? entries.map((item) => `minmax(0, ${share(item).toFixed(3)}fr)`).join(' ') : '');
	const pictured = $derived(variant_layout !== 'text');
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const sorted = (item) => showCategories && has(item.category);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Each entry's title is a heading a level under the section's (Heading 6 at most, in the Builder's own form), so a
	// visitor can move from work to work by heading.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
	const sizes = $derived(
		variant_layout === 'standard'
			? '(min-width: 768px) 704px, 100vw'
			: variant_layout === 'sequence'
				? '(min-width: 1320px) 1010px, (min-width: 1024px) 80vw, 100vw'
			: variant_layout === 'masonry'
				? // A contact sheet's entry can be as wide as 2:1 at 20rem high; a row of columns is narrower.
					'(min-width: 768px) 40rem, 100vw'
			: variant_layout === 'grid' || variant_layout === 'featured'
				? `(min-width: 1024px) ${Math.round(100 / Number(columns))}vw, (min-width: 768px) 50vw, 100vw`
				: '(min-width: 1024px) 58vw, 100vw'
	);
</script>

<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--columns-${columns}`,
		`posts--shape-${String(imageShape).replace('/', '-')}`,
		`posts--phone-${variant_phone}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['posts__intro', split && 'posts__intro--split', has(eyebrow) && 'posts__intro--eyebrow']}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', so_o?.list]} style:--posts-sheet={sheet || undefined} style:--posts-sheet-gaps={sheet ? entries.length - 1 : undefined} style:--posts-sheet-columns={sheetColumns || undefined}>
				{#each entries as item, i (item.id)}
					<li class="posts__item">
						<article class={['posts__card', so_o?.card]}>
							{#if pictured && has(item.image)}<SoImage image={item.image} sizes={variant_layout === 'featured' && i === 0 ? '(min-width: 1024px) 66vw, 100vw' : sizes} class={['posts__image', so_o?.cardImage]} />{/if}
							<div class={['posts__body', so_o?.cardBody]}>
								<svelte:element this={itemHeading} class="posts__name"><SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink></svelte:element>
								{#if sorted(item)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
								{#if dated(item) || authored(item)}
									<p class={['posts__meta', so_o?.cardMeta]}>{#if dated(item)}{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}{/if}{#if dated(item) && authored(item)},&nbsp;{/if}{#if authored(item)}<span>{item.byline}</span>{/if}</p>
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
		{#if has(linkLabel)}
			<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['posts__all', so_o?.link]}>{linkLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.posts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.posts--tone-inverse) {
		/* The quiet ink on the dark ground: mixed from the inverse ink, so captions and labels keep their contrast. */
		--posts-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture's shape: the layout's own unless the placement chose one, Masonry keeping each picture's. */
	:where(.posts) {
		--posts-ratio: 3 / 2;
		--posts-cols: 3;
	}
	:where(.posts--layout-standard) {
		--posts-ratio: 16 / 9;
	}
	:where(.posts--layout-masonry.posts--shape-auto, .posts--layout-sequence.posts--shape-auto) {
		--posts-ratio: auto;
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

	.posts {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.posts__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.posts--tone-inverse) .posts__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.posts__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--posts-quiet, var(--so-color-muted));
	}
	.posts__heading {
		max-width: 22ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.posts__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--posts-quiet, var(--so-color-muted));
	}

	/* The entries: one column on a phone. */
	.posts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.posts__item {
		min-width: 0;
	}

	/* An entry is a picture over its caption; the title's link is stretched over the whole entry. */
	.posts__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.posts__card) :global(.posts__image) {
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: var(--so-radius-sm);
	}
	.posts__body {
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		min-width: 0;
		max-width: 52ch;
	}
	/* The heading holds only the title's link, which keeps the title's type and tap target as a block of its own. */
	.posts__name {
		flex: 0 0 100%;
		min-width: 0;
	}
	:where(.posts__body) :global(.posts__title) {
		display: block;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		/* A touch target of 44px or more that takes no more room than the line. */
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
	}
	:where(.posts__body) :global(.posts__title)::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	.posts__category,
	.posts__meta {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--posts-quiet, var(--so-color-muted));
	}
	/* A comma joins the category to the date that follows it. */
	.posts__category:where(:has(+ .posts__meta))::after {
		content: ',\00a0';
	}
	/* An excerpt keeps a readable measure in its own small size, however wide the entry. */
	.posts__text {
		flex: 0 0 100%;
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		color: var(--posts-quiet, var(--so-color-muted));
	}
	:where(.posts__body) :global(.posts__more) {
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-xs) - var(--so-space-sm)) calc(-1 * var(--so-space-sm));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}

	/* The text link after the entries starts on the list's edge. */
	:where(.posts__inner) :global(.posts__all) {
		align-self: start;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}

	/* Sequence: each entry a plate with its caption under it, the title carrying the arrow that says it leads into the
	   project. Entries sit further apart than a picture and its caption, so where one project ends is never in doubt.
	   An entry without a picture hangs its caption from a hairline instead. */
	:where(.posts--layout-sequence) .posts__list {
		row-gap: var(--so-space-2xl);
	}
	:where(.posts--layout-sequence) .posts__card {
		gap: var(--so-space-sm);
	}
	:where(.posts--layout-sequence) .posts__card:where(:not(:has(:global(.posts__image)))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.posts--layout-sequence .posts__card) :global(.posts__image) {
		object-position: 50% 50%;
	}
	/* A Text only entry has no picture to say it leads somewhere, so its title carries the same arrow. */
	:where(.posts--layout-sequence .posts__body, .posts--layout-text .posts__body) :global(.posts__title)::after {
		content: '→';
		content: '→' / '';
		margin-inline-start: var(--so-space-xs);
	}
	:where(.posts--layout-sequence .posts__body, .posts--layout-text .posts__body) :global(.posts__title:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	/* The whole plate is the link, so the focus ring is drawn round the whole plate, on the paper outside it, rather
	   than round the title (whose outline would cut into the picture) and the picture separately. */
	:where(.posts--layout-sequence .posts__body) :global(.posts__title:where(:focus-visible)) {
		outline: none;
	}
	:where(.posts--layout-sequence .posts__card:has(:global(.posts__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
	}

	/* Under a pointer the picture's tone lowers and the title underlines; nothing moves. */
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__image) {
			filter: brightness(0.92);
		}
		:where(.posts__card:hover) :global(.posts__title) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.posts__card) :global(.posts__image) {
			transition: filter 200ms ease;
		}
	}
	/* The link's focus ring is round the title; the picture it stands for takes one too (Sequence rings the whole plate
	   instead, above). */
	:where(.posts:not(.posts--layout-sequence) .posts__card:has(:global(.posts__title):focus-visible)) :global(.posts__image) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}

	/* Standard: a single journal column, entries one under another. */
	:where(.posts--layout-standard) .posts__list {
		max-width: var(--so-container-reading);
	}

	/* Masonry: each picture in its own shape, in rows that read in order, left to right, as the keyboard goes. Each
	   entry takes two rows of the list (its picture's and its caption's), so the pictures of a row stand on one line,
	   no taller than 20rem (an upright one narrower rather than towering over its neighbours), and the captions start
	   together on the next. */
	@media (min-width: 768px) {
		:where(.posts--layout-grid, .posts--layout-featured, .posts--layout-masonry) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			row-gap: 0;
		}
		:where(.posts--layout-masonry) .posts__item,
		:where(.posts--layout-masonry) .posts__card {
			grid-row: span 2;
			display: grid;
			grid-template-rows: subgrid;
			row-gap: var(--so-space-xs);
		}
		:where(.posts--layout-masonry) .posts__item {
			margin-block-end: var(--so-space-2xl);
		}
		:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
			align-self: end;
			width: auto;
			max-width: 100%;
			max-height: 20rem;
		}
		/* An entry without a picture keeps its caption on the captions' line. */
		:where(.posts--layout-masonry) .posts__body {
			grid-row: 2;
		}
		/* Rows: a picture and its details, the details hung from a hairline level with the picture's top edge, as the
		   content-with-image section hangs its copy. A row is a case in brief: its title at the third heading size and
		   its one line at reading size. */
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts--layout-image-left .posts__body, .posts--layout-image-right .posts__body, .posts--layout-alternating .posts__body) :global(.posts__title) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__text {
			font-size: var(--so-text-body-size);
		}
		:where(.posts--layout-image-left .posts__card, .posts--layout-image-right .posts__card, .posts--layout-alternating .posts__card) :global(.posts__image) {
			grid-column: 1 / span 7;
			grid-row: 1;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__body {
			grid-column: 8 / -1;
			grid-row: 1;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.posts--layout-image-right .posts__card, .posts--layout-alternating .posts__item:nth-child(even) .posts__card) :global(.posts__image) {
			grid-column: 6 / -1;
		}
		:where(.posts--layout-image-right) .posts__body,
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__body {
			grid-column: 1 / span 5;
		}
		/* Sequence on a tablet: the first of every three entries across the width, the next two as an even pair. */
		:where(.posts--layout-sequence) .posts__list {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.posts--layout-sequence) .posts__item {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(3n + 2)) {
			grid-column: 1 / span 6;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(3n)) {
			grid-column: 7 / -1;
		}
		/* Text only: a ruled index, the title and then its caption on one row. */
		:where(.posts--layout-text) .posts__body {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
			max-width: none;
		}
		:where(.posts--layout-text) .posts__name {
			grid-column: 1 / span 7;
		}
		:where(.posts--layout-text) .posts__category,
		:where(.posts--layout-text) .posts__meta {
			grid-row: 1;
		}
		:where(.posts--layout-text) .posts__category {
			grid-column: 8 / span 3;
		}
		:where(.posts--layout-text) .posts__category::after {
			content: none;
		}
		:where(.posts--layout-text) .posts__meta {
			grid-column: 11 / -1;
		}
		:where(.posts--layout-text .posts__body) > .posts__meta:where(:first-of-type) {
			grid-column: 8 / -1;
		}
		:where(.posts--layout-text) .posts__text {
			grid-column: 1 / span 5;
			grid-row: 2;
		}
		:where(.posts--layout-text .posts__body) :global(.posts__more) {
			grid-column: 1 / span 7;
			justify-self: start;
		}
	}
	/* Text only on a tablet: a column more for the date, so a long one stays on one line. Sequence on a tablet: the
	   pair stands further apart than a picture from its caption, so the two read as two projects. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.posts--layout-sequence) .posts__list {
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-text) .posts__name {
			grid-column: 1 / span 6;
		}
		:where(.posts--layout-text) .posts__category {
			grid-column: 7 / span 3;
		}
		:where(.posts--layout-text) .posts__meta {
			grid-column: 10 / -1;
		}
		:where(.posts--layout-text .posts__body) > .posts__meta:where(:first-of-type) {
			grid-column: 7 / -1;
		}
	}
	/* Text only on a phone: the ruled index, one entry over the next. */
	:where(.posts--layout-text) .posts__list {
		row-gap: 0;
	}
	:where(.posts--layout-text) .posts__item {
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--so-color-border);
	}
	:where(.posts--layout-text) .posts__item:where(:first-child) {
		border-block-start: 1px solid var(--so-color-border);
	}

	@media (min-width: 1024px) {
		.posts__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.posts__eyebrow,
		.posts__heading {
			grid-column: 1 / span 5;
		}
		.posts__lead {
			grid-column: 1 / span 6;
		}
		:where(.posts__intro--split) .posts__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.posts__intro--eyebrow) .posts__lead {
			grid-row: 1 / span 2;
		}

		:where(.posts--layout-grid, .posts--layout-featured, .posts--layout-masonry) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__body {
			grid-column: 9 / -1;
		}
		:where(.posts--layout-image-right) .posts__body,
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__body {
			grid-column: 1 / span 4;
		}

		/* Sequence from desktop: a plate of ten columns set in from one edge, then a pair of six and five columns with a
		   column of paper between them; the next plate is set in from the other edge, and its pair is mirrored. The
		   pictures keep their own proportions, top-aligned, so a pair reads as two plates on one spread. */
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n + 1)) {
			grid-column: 3 / -1;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n + 4)) {
			grid-column: 1 / span 10;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n + 2)) {
			grid-column: 1 / span 6;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n + 3)) {
			grid-column: 8 / -1;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n + 5)) {
			grid-column: 1 / span 5;
		}
		:where(.posts--layout-sequence) .posts__item:where(:nth-child(6n)) {
			grid-column: 7 / -1;
		}

		/* Featured first: the first entry across the whole width, large, with its details in the margin beside it. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__card {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.posts--layout-featured .posts__item:first-child .posts__card) :global(.posts__image) {
			grid-column: 1 / span 8;
			grid-row: 1;
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__body {
			grid-column: 10 / -1;
			grid-row: 1;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.posts--layout-featured .posts__item:first-child .posts__body) :global(.posts__title) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
		}
	}

	/* Masonry with no more entries than it has columns is one row, set like a contact sheet: every picture at one
	   height, none cropped, each entry's column as wide as that height and its proportions make it (held between 3:4
	   and 2:1, above). The row is a preview, so the height is 20rem at most, and the list is no wider than its entries
	   at that height. A panorama, shorter than the rest at its 2:1 column, stands on the same line as its neighbours;
	   a work narrower than 3:4 keeps the row's height at the start of its column. */
	@media (min-width: 768px) {
		:where(.posts--layout-masonry.posts--columns-2) .posts__list:where(:not(:has(> :nth-child(3)))),
		:where(.posts--layout-masonry.posts--columns-3) .posts__list:where(:not(:has(> :nth-child(4)))),
		:where(.posts--layout-masonry.posts--columns-4) .posts__list:where(:not(:has(> :nth-child(5)))) {
			--posts-sheet-height: calc((100cqi - var(--posts-sheet-gaps, 0) * var(--so-grid-gutter)) / var(--posts-sheet, 1));
			grid-template-columns: var(--posts-sheet-columns, repeat(var(--posts-cols), minmax(0, 1fr)));
			max-width: calc(var(--posts-sheet, 3) * 20rem + var(--posts-sheet-gaps, 2) * var(--so-grid-gutter));
			container-type: inline-size;
		}
		:where(.posts--layout-masonry.posts--columns-2 .posts__list:not(:has(> :nth-child(3)))) > .posts__item,
		:where(.posts--layout-masonry.posts--columns-3 .posts__list:not(:has(> :nth-child(4)))) > .posts__item,
		:where(.posts--layout-masonry.posts--columns-4 .posts__list:not(:has(> :nth-child(5)))) > .posts__item {
			margin-block-end: 0;
		}
		:where(.posts--layout-masonry.posts--columns-2 .posts__list:not(:has(> :nth-child(3)))) :global(.posts__image),
		:where(.posts--layout-masonry.posts--columns-3 .posts__list:not(:has(> :nth-child(4)))) :global(.posts__image),
		:where(.posts--layout-masonry.posts--columns-4 .posts__list:not(:has(> :nth-child(5)))) :global(.posts__image) {
			max-height: min(20rem, var(--posts-sheet-height));
		}
	}
	/* An entry with no picture in a layout that sets the picture beside its words (rows, or the featured opener)
	   gives its words the whole row rather than leaving the picture's columns empty. Last, so it wins at every width. */
	@media (min-width: 768px) {
		:where(.posts--layout-image-left .posts__card:not(:has(:global(.posts__image))), .posts--layout-image-right .posts__card:not(:has(:global(.posts__image))), .posts--layout-alternating .posts__card:not(:has(:global(.posts__image))), .posts--layout-featured .posts__item:first-child .posts__card:not(:has(:global(.posts__image)))) .posts__body {
			grid-column: 1 / -1;
		}
	}
	/* Stacked on a phone, a masonry preview keeps its own proportions and is held to 32rem high: an upright 2:3
	   picture still fills the phone's measure, as the landscapes beside it do, without running past a screen. Compact rows (the phone option) make the list a list of links rather than a second
	   gallery, as more of the work under an entry: each entry a row, its picture whole within an 8.5rem square beside
	   its title. */
	@media (max-width: 767.98px) {
		:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
			align-self: start;
			width: auto;
			max-width: 100%;
			max-height: 32rem;
		}
		:where(.posts--phone-rows) .posts__list {
			row-gap: var(--so-space-lg);
		}
		:where(.posts--phone-rows) .posts__card:where(:has(:global(.posts__image))) {
			display: grid;
			grid-template-columns: 8.5rem minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: start;
		}
		:where(.posts--phone-rows .posts__card) :global(.posts__image) {
			align-self: start;
			width: auto;
			max-width: 100%;
			max-height: 8.5rem;
		}
		/* Whole, unless the owner chose a shape. */
		:where(.posts--phone-rows.posts--shape-auto .posts__card) :global(.posts__image) {
			aspect-ratio: auto;
		}
	}
</style>
