<script>
	/**
	 * Posts: the newest entries of a collection, in one of the layouts a collection's index offers (Full post aside: a
	 * placed list carries each entry's excerpt, not its text). The Builder fills `items` from the collection, category,
	 * tag and count chosen. A picture shelf follows the shop, with the same portrait crop.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From the journal',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		columns = '3',
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		items = [],
		fallback = [],
		so_eager = undefined,
		so_px = undefined,
		archiveLabel = '',
		archiveLink = null,
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The shape each layout crops its pictures to unless told otherwise. Masonry keeps each picture's own; Text only shows none. */
	const SHAPES = { standard: '16/9', 'image-left': '3/2', 'image-right': '3/2', alternating: '3/2', grid: '3/2', featured: '3/2', shelf: '4/5' };
	const SHAPE_CHOICES = ['16/9', '3/2', '4/3', '1/1', '3/4', '4/5'];
	/** The layouts in columns, and those that set the picture beside the text. */
	const IN_COLUMNS = ['grid', 'shelf', 'masonry', 'featured'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];
	/** How wide each picture is shown, for the browser to pick its file by. */
	const SIZES = {
		lead: '(min-width: 768px) 50vw, 100vw',
		column: '(min-width: 768px) 720px, 100vw',
		side: '(min-width: 768px) 40vw, 100vw',
		1: '100vw',
		2: '(min-width: 768px) 50vw, 100vw',
		3: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
		4: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
	// A chosen page can stand in until this feed has an article. The two sources never mix.
	const usable = (rows) => Array.isArray(rows) ? rows.filter((item) => has(item?.pageLink) && has(item.title)) : [];
	const published = $derived(usable(items));
	const entries = $derived(published.length ? published : usable(fallback));
	const illustratedShelf = $derived(variant_layout === 'shelf' && entries.some((item) => has(item.image)));
	const pictured = $derived(variant_layout !== 'text');
	const beside = $derived(BESIDE.includes(variant_layout));
	// Use only the columns there are cards to fill. In Featured first the lead has its own row.
	const chosen = $derived(IN_COLUMNS.includes(variant_layout) && ['2', '3', '4'].includes(String(columns)) ? Number(columns) : 3);
	const following = $derived(entries.length - Number(variant_layout === 'featured'));
	const across = $derived(String(Math.max(1, Math.min(chosen, following))));
	const shape = $derived(Object.hasOwn(SHAPES, variant_layout) ? (SHAPE_CHOICES.includes(imageShape) ? imageShape : SHAPES[variant_layout]) : '');
	const more = $derived(showReadMore && has(readMoreLabel));
	const sizes = (first, lone = false) => (first ? SIZES.lead : beside || lone ? SIZES.side : variant_layout === 'standard' ? SIZES.column : SIZES[across]);
</script>

{#snippet introduction()}
	{#if hasIntro}
		<div class={['posts__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
{/snippet}

{#snippet words(item)}
	<div class={['posts__body', so_o?.cardBody]}>
		{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
		<svelte:element this={itemHeading} class="posts__name">
			<SoLink link={item.pageLink} appearance="plain" class={['posts__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
		</svelte:element>
		{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
			<p class={['posts__meta', so_o?.cardMeta]}>
				{#if showDate && has(item.dateLabel)}
					<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
				{/if}
				{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
			</p>
		{/if}
		{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
		{#if more}<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>{/if}
	</div>
{/snippet}

{#snippet list()}
	{#if entries.length > 0}
		<ul class={['posts__list', `posts__list--columns-${across}`, so_o?.list]}>
			{#each entries as item, index (item.id)}
				{@const first = variant_layout === 'featured' && index === 0}
				{@const lone = variant_layout === 'featured' && index === 1 && entries.length === 2}
				{@const image = pictured && has(item.image)}
				<li class={['posts__item', (first || lone) && 'posts__item--lead']}>
					<article
						class={[
							'posts__card',
							first && 'posts__card--lead',
							illustratedShelf && !image && 'posts__card--note',
							image && first && 'posts__card--split',
							image && (beside || lone) && 'posts__card--side',
							image && variant_layout === 'alternating' && index % 2 === 1 && 'posts__card--flip',
							more && 'posts__card--more',
							image && first && so_o?.leadCard,
							so_o?.card
						]}
					>
						{#if image}
							<div class={['posts__media', first && so_o?.leadFrame]}>
								<SoImage image={item.image} eager={so_eager && index === 0} frame={so_px?.cardImage} sizes={sizes(first, lone)} class={['posts__image', so_o?.cardImage]} />
							</div>
						{/if}
						{#if image && first}<div class={['posts__lead-copy', so_o?.leadCopy]}>{@render words(item)}</div>{:else}{@render words(item)}{/if}
					</article>
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

<section
	class={['posts', 'so-section', `posts--tone-${variant_tone}`, `posts--layout-${variant_layout}`, shape && `posts--shape-${shape.replace('/', '-')}`, imageShape === 'auto' && 'posts--shape-auto', entries.length === 0 && 'posts--empty', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if variant_layout === 'text' && has(heading)}
			<div class={['posts__columns', so_o?.columns]}>
				<div class={['posts__rail', so_o?.introColumn]}>{@render introduction()}</div>
				{#if entries.length > 0}<div class={['posts__entries', so_o?.postsColumn]}>{@render list()}</div>{/if}
			</div>
		{:else}
			{@render introduction()}
			{@render list()}
		{/if}
		{#if entries.length && has(archiveLink) && has(archiveLabel)}
			<SoLink link={archiveLink} appearance="text" data-so-text={so_text?.('archiveLabel')} class={['posts__archive', so_o?.archive]}>{archiveLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	/* Every layout's hairlines are one rule: the theme's border on a light ground, a faint line of the text colour on a
	   dark one. */
	.posts {
		overflow-wrap: anywhere;
		--posts-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.posts:where(.posts--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.posts:where(.posts--tone-inverse) {
		--posts-rule: color-mix(in srgb, currentColor 24%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Measured by its own width, so a narrow column of a page lays the entries out as a phone does. */
	.posts__inner {
		container: posts / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.posts__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.posts__lead {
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

	/*
	 * One column, each entry ruled off from the next: Standard and Text only at a reading width, the side by side layouts
	 * across the section. Grid, Masonry and Featured first lay their cards in columns (below).
	 */
	/* The Posts part. Its variables: how many of twelve columns a picture takes beside its text, the size of Grid's
	   thumbnails and the space in Masonry, each a percentage of the standard one. */
	.posts__list {
		--posts-picture-split: 4.8;
		--posts-thumbnail-scale: 100;
		--posts-masonry-spacing: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	:where(.posts--layout-standard, .posts--layout-text) .posts__list {
		max-width: var(--so-container-reading);
	}
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-text) .posts__item:where(:not(:first-child)) {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--posts-rule);
	}

	/* Text only, under a heading: the heading over the list, the container's own gap apart, and from desktop up in a
	   column of its own beside it. The split is how many of twelve columns the heading takes. */
	.posts__columns {
		--posts-split: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	@container posts (min-width: 944px) {
		.posts__columns {
			flex-direction: row;
			align-items: flex-start;
		}
		.posts__rail {
			flex: var(--posts-split) 1 0;
			min-width: 0;
		}
		.posts__entries {
			flex: calc(12 - var(--posts-split)) 1 0;
			min-width: 0;
		}
		/* With no entries yet (in the editor), the heading keeps its column. */
		.posts__columns:where(.posts--empty *)::after {
			content: '';
			flex: calc(12 - var(--posts-split)) 1 0;
		}
		.posts__intro:where(.posts__columns *),
		.posts__list:where(.posts__columns *) {
			max-width: none;
		}
	}

	/* The Featured post part, on the first card of Featured first: how many of twelve columns its picture takes. */
	.posts__card {
		--posts-lead-split: 6;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.posts__media {
		overflow: clip;
		min-width: 0;
	}
	:where(.posts__card) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	:where(.posts--shape-16-9 .posts__card) :global(.posts__image) {
		aspect-ratio: 16/9;
	}
	:where(.posts--shape-4-3 .posts__card) :global(.posts__image) {
		aspect-ratio: 4/3;
	}
	:where(.posts--shape-1-1 .posts__card) :global(.posts__image) {
		aspect-ratio: 1/1;
	}
	:where(.posts--shape-3-4 .posts__card) :global(.posts__image) {
		aspect-ratio: 3/4;
	}
	:where(.posts--shape-4-5 .posts__card) :global(.posts__image) {
		aspect-ratio: 4/5;
	}
	/* Masonry leaves each picture its own shape. */
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
	}

	/* Grid and Featured first: even cards, one column on phones, two on tablets, three (or two, or four) from desktops. */
	:where(.posts--layout-grid, .posts--layout-shelf, .posts--layout-featured) .posts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* Masonry: columns of cards of their own heights, filled down one column and then the next. */
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-count: 1;
		column-gap: calc(var(--so-space-xl) * var(--posts-masonry-spacing) / 100);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: calc(var(--so-space-xl) * var(--posts-masonry-spacing) / 100);
	}
	/* A card in Masonry is a bordered box with no fill, so an entry without a picture is plainly its own. Grid and
	   Featured first are Barrow's flat index instead: no box, the picture, the title and the excerpt on the ground. */
	:where(.posts--layout-masonry) .posts__card {
		height: 100%;
		padding: var(--so-space-md);
		border: 1px solid var(--posts-rule);
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	/* Featured first: the newest entry large across every column, its picture beside its text where there is room. */
	.posts__item--lead {
		grid-column: 1 / -1;
	}
	.posts__card--lead {
		gap: var(--so-space-md);
	}
	:where(.posts__card--lead) .posts__body {
		gap: var(--so-space-md);
	}
	:where(.posts__card--lead) :global(.posts__image) {
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}

	.posts__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.posts__card) :global(.posts__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	:where(.posts__card--lead) :global(.posts__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.posts__text {
		color: var(--so-color-muted);
	}
	.posts__more {
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	:where(.posts--tone-inverse) .posts__eyebrow,
	:where(.posts--tone-inverse) .posts__category,
	:where(.posts--tone-inverse) .posts__more {
		color: var(--so-color-accent);
	}
	:where(.posts--tone-inverse) .posts__lead,
	:where(.posts--tone-inverse) .posts__meta,
	:where(.posts--tone-inverse) .posts__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	@container posts (min-width: 944px) {
		.posts__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/*
	 * Measured against the section's own width, at the widths a section across the page has on a 768, 1024 and 1280 px
	 * screen. Below the first, every layout is one column, each picture above its text. In pixels, as the index's
	 * breakpoints are: the widest is the content width itself, which a larger default text size never reaches in rem.
	 */
	@container posts (min-width: 704px) {
		:where(.posts--layout-grid, .posts--layout-shelf, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: 2;
		}
		/* The picture beside the text, on the reading side unless the layout says otherwise. */
		.posts__card--side {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-xl);
		}
		/* Image left and Image right keep their side of the screen whichever way the text runs; Alternating starts where reading starts. */
		.posts__card--flip,
		:where(.posts--layout-image-right) .posts__card--side:where(:dir(ltr)),
		:where(.posts--layout-image-left) .posts__card--side:where(:dir(rtl)) {
			flex-direction: row-reverse;
		}
		:where(.posts__card--side) .posts__media {
			flex: var(--posts-picture-split) 1 0;
		}
		:where(.posts__card--side) .posts__body {
			flex: calc(12 - var(--posts-picture-split)) 1 0;
		}
		.posts__card--split {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.posts__card--split) .posts__media {
			flex: var(--posts-lead-split) 1 0;
		}
		.posts__lead-copy {
			flex: calc(12 - var(--posts-lead-split)) 1 0;
			min-width: 0;
		}
	}
	@container posts (min-width: 944px) {
		:where(.posts--layout-grid, .posts--layout-shelf, .posts--layout-featured) .posts__list:where(:not(.posts__list--columns-1, .posts__list--columns-2)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(:not(.posts__list--columns-1, .posts__list--columns-2)) {
			column-count: 3;
		}
	}
	@container posts (min-width: 1200px) {
		:where(.posts--layout-grid, .posts--layout-shelf, .posts--layout-featured) .posts__list:where(.posts__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-4) {
			column-count: 4;
		}
	}

	/*
	 * Grid, until three cards fit: a ruled list, not a column of large cards or two cards and an orphan. Each entry is a
	 * row, a small square picture beside its title and excerpt, the rows between two hairlines like Barrow's other
	 * indexes, so three guides take a phone's screen rather than three.
	 */
	@container posts (max-width: 943.98px) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			border-block: 1px solid var(--posts-rule);
		}
		:where(.posts--layout-grid) .posts__item:where(:not(:first-child)) {
			border-block-start: 1px solid var(--posts-rule);
		}
		:where(.posts--layout-grid) .posts__card {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-md);
			padding-block: var(--so-space-md);
		}
		:where(.posts--layout-grid) .posts__media {
			flex: none;
			width: min(29%, calc(5.5rem * var(--posts-thumbnail-scale) / 100));
		}
		:where(.posts--layout-grid .posts__card) :global(.posts__image) {
			border-radius: var(--so-radius-picture, var(--so-radius-sm));
		}
		/* The compact list's thumbnails are square unless the author chose a shape. */
		:where(.posts--layout-grid.posts--shape-auto .posts__card) :global(.posts__image) {
			aspect-ratio: 1 / 1;
		}
		:where(.posts--layout-grid) .posts__body {
			flex: 1 1 auto;
			gap: var(--so-space-xs);
		}
		:where(.posts--layout-grid) .posts__text {
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
	}

	.posts__name {
		font: inherit;
		letter-spacing: inherit;
	}
	.posts__meta > :where(span) {
		min-width: 0;
	}
	:where(.posts__inner) :global(.posts__archive) {
		align-self: start;
		min-height: 44px;
		max-width: 100%;
	}
	/* One card always owns its row. A single portrait still reads at the size of a column. */
	:where(.posts--layout-grid, .posts--layout-shelf) .posts__list:where(.posts__list--columns-1),
	:where(.posts--layout-featured) .posts__list:where(.posts__list--columns-1) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-1) {
		column-count: 1;
	}
	:where(.posts--layout-shelf) .posts__list {
		column-gap: var(--so-space-shelf-gap, var(--so-space-xs));
	}
	:where(.posts--layout-shelf) .posts__body {
		max-width: 34em;
		padding-inline-end: var(--so-space-md);
	}
	:where(.posts--layout-shelf) .posts__card:where(:not(:has(.posts__media))) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	:where(.posts--layout-shelf) .posts__list:where(.posts__list--columns-1),
	:where(.posts--layout-grid) .posts__list:where(.posts__list--columns-1) {
		max-width: var(--so-container-reading);
	}
	@container posts (width < 17rem) {
		:where(.posts--layout-grid) .posts__card {
			flex-direction: column;
		}
		:where(.posts--layout-grid) .posts__media {
			width: 100%;
		}
	}
	/* A missing photo on a shelf is a typeset panel in the same space as a pictured article. */
	.posts__card--note {
		height: 100%;
		justify-content: center;
		padding: var(--so-space-xl) var(--so-space-md);
		border-block-start: 0;
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	:where(.posts--layout-shelf .posts__card:not(:has(.posts__media))) :global(.posts__title) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	:where(.posts__card--note) .posts__category,
	:where(.posts__card--note) .posts__more,
	:where(.posts__card--note) .posts__meta,
	:where(.posts__card--note) .posts__text {
		color: inherit;
		opacity: 1;
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px), (any-pointer: coarse) {
		:where(.posts__card) :global(a.posts__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/*
	 * The card follows its title's link: the picture and the title are one target, under a mouse as under a finger.
	 * Under a mouse the excerpt and the date stand above the link, so their words can still be selected; wherever a
	 * finger can tap, or while the card shows Read more (a cue only, which the card's one link covers), the whole card
	 * is the target.
	 */
	.posts__card {
		isolation: isolate;
	}
	:where(.posts__card) :global(a.posts__title:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (not (any-pointer: coarse)) {
		:where(.posts__card:not(.posts__card--more)) .posts__text,
		:where(.posts__card:not(.posts__card--more)) .posts__meta {
			position: relative;
			z-index: 2;
		}
	}

	/* A list with no entries yet (an empty collection, a tag nothing carries) is left off the published page rather than
	   showing a heading over nothing; in the editor it stays, to be set up. */
	:global(:where(html:not([data-so-editing]))) .posts:where(.posts--empty) {
		display: none;
	}
</style>
