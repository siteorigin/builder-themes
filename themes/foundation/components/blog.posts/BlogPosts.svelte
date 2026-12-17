<script>
	/**
	 * Posts: the newest entries of a collection, in one of the layouts a collection's index offers (Full post aside: a
	 * placed list carries each entry's excerpt, not its text). Featured first holds the newest entry, picture over words,
	 * in the theme's coloured surround, with a ruled index of the next three beside it and any more in a grid below. Studio fills `items` from the collection, category,
	 * tag and count chosen; the component only draws them.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest articles',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		columns = '3',
		thumbnails = true,
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		showEmpty = false,
		emptyMessage = 'There are no posts here yet.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The shape each layout crops its pictures to unless told otherwise. Masonry keeps each picture's own; Text only shows none. */
	const SHAPES = { standard: '16/9', 'image-left': '3/2', 'image-right': '3/2', alternating: '3/2', grid: '3/2', featured: '3/2', index: '1/1' };
	const SHAPE_CHOICES = ['16/9', '3/2', '4/3', '1/1', '3/4', 'original'];
	/** The layouts in columns, and those that set the picture beside the text. */
	const IN_COLUMNS = ['grid', 'masonry', 'featured'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];
	/** How wide each picture is shown, for the browser to pick its file by. */
	const SIZES = {
		lead: '(min-width: 1024px) 700px, 100vw',
		column: '(min-width: 768px) 720px, 100vw',
		side: '(min-width: 768px) 40vw, 100vw',
		2: '(min-width: 768px) 50vw, 100vw',
		3: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
		4: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each entry's title is a heading one level below the section's (its own level with no section heading), so the page's outline lists the posts. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const entries = $derived((items ?? []).filter((item) => has(item?.pageLink) && has(item.title)));
	const empty = $derived(!entries.length && showEmpty);
	const shown = $derived(so_editing || entries.length || (empty && (hasIntro || has(emptyMessage))));
	const pictured = $derived(variant_layout !== 'text' && (variant_layout !== 'index' || thumbnails));
	const beside = $derived(BESIDE.includes(variant_layout));
	const across = $derived(IN_COLUMNS.includes(variant_layout) && ['2', '3', '4'].includes(String(columns)) ? String(columns) : '3');
	const shape = $derived(Object.hasOwn(SHAPES, variant_layout) ? (SHAPE_CHOICES.includes(imageShape) ? imageShape : SHAPES[variant_layout]) : '');
	// Opening a page with a lead story and its index, the introduction heads the index and the story has the full height.
	const spread = $derived(variant_layout === 'featured' && headingLevel === 'h1' && hasIntro && entries.length > 1 && entries.length < 5);
	// The entry itself is a notebook page whether or not others stand beside it yet.
	const notebook = $derived(spread || (variant_layout === 'featured' && headingLevel === 'h1' && entries.length === 1));
	const more = $derived(showReadMore && has(readMoreLabel));
	function sizes(first, indexed) {
		if (indexed || variant_layout === 'index') return '120px';
		if (first) return SIZES.lead;
		if (beside) return SIZES.side;
		if (variant_layout === 'standard' || entries.length === 1) return SIZES.column;
		return SIZES[Math.min(entries.length, Number(across))];
	}
</script>

{#snippet media(item, first, indexed)}
	<div class="posts__media">
		<SoImage image={item.image} sizes={sizes(first, indexed)} class={['posts__image', so_o?.cardImage]} />
	</div>
{/snippet}

{#snippet list(shown, from)}
	<ul class={['posts__list', `posts__list--columns-${across}`, so_o?.list]}>
		{#each shown as item, i (item.id)}
			{@const index = from + i}
			<li class={['posts__item', variant_layout === 'featured' && index === 0 && 'posts__item--lead']}>
				{@render card(item, index)}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet card(item, index)}
	{@const first = variant_layout === 'featured' && index === 0}
	{@const indexed = variant_layout === 'featured' && index > 0 && index < 4}
	<!-- Beside a page's opening entry the others are a list of words, so nothing competes with its picture. -->
	{@const image = pictured && has(item.image) && !(spread && indexed)}
	<article
		class={[
			'posts__card',
			first && 'posts__card--lead',
			(indexed || variant_layout === 'index') && 'posts__card--index',
			image && beside && 'posts__card--side',
			image && variant_layout === 'alternating' && index % 2 === 1 && 'posts__card--flip',
			more && 'posts__card--more',
			first && 'so-surface',
			so_o?.card
		]}
	>
		{#if image && !(notebook && first)}{@render media(item, first, indexed)}{/if}
		<div class={['posts__body', so_o?.cardBody]}>
			<!-- On a notebook page the picture is pasted among the words. -->
			{#if image && notebook && first}{@render media(item, first, indexed)}{/if}
			{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
			<svelte:element this={itemHeading} class="posts__title-heading"><SoLink link={item.pageLink} appearance="plain" class={['posts__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink></svelte:element>
			{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
				<p class={['posts__meta', so_o?.cardMeta]}>
					{#if showDate && has(item.dateLabel)}
						<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
					{/if}
					{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
				</p>
			{/if}
			{#if showExcerpt && !indexed && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
			{#if more}<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>{/if}
		</div>
	</article>
{/snippet}

{#if shown}
	<section
		class={[
			'posts', 'so-section',
			`posts--tone-${variant_tone}`,
			`posts--layout-${variant_layout}`,
			shape && `posts--shape-${shape.replace('/', '-')}`,
			imageShape === 'auto' && 'posts--auto',
			headingLevel === 'h1' && 'posts--opening',
			spread && 'posts--spread',
			notebook && 'posts--notebook',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['posts__inner', so_o?.container]}>
			<div class={['posts__flow', spread && so_o?.spread]}>
				{#if hasIntro}
					<div class="posts__intro">
						{#if has(eyebrow) || has(heading)}
							<div class="posts__intro-title">
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
								{/if}
							</div>
						{/if}
						{#if has(lead)}<div class="posts__intro-copy"><p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p></div>{/if}
					</div>
				{/if}
				{#if spread}
					<div class={['posts__item', 'posts__item--lead', so_o?.leadStory]}>{@render card(entries[0], 0)}</div>
					<div class={['posts__side', so_o?.indexSide]}>{@render list(entries.slice(1), 1)}</div>
				{:else if entries.length > 0}
					{@render list(entries, 0)}
				{:else if empty && has(emptyMessage)}
					<p data-so-text={so_text?.('emptyMessage')} class={['posts__notice', so_o?.notice]}>{emptyMessage}</p>
				{/if}
			</div>
		</div>
	</section>
{/if}

<style>
	.posts {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	/* Opening a page, the section takes a page introduction's room above rather than a section's. */
	.posts:where(.posts--opening) {
		padding-block-start: var(--so-space-hero, clamp(2rem, 1rem + 3.9vw, 4.25rem));
	}
	:where(.posts--opening.posts--layout-featured) .posts__inner {
		gap: var(--so-space-xl);
	}
	.posts:where(.posts--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.posts:where(.posts--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Measured by its own width, so a narrow column of a page lays the entries out as a phone does. */
	.posts__inner {
		container: posts / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The introduction and the posts, spaced as the container spaces them. The split is how many of twelve columns the lead
	   story takes beside the index, where they open a page. */
	.posts__flow {
		--posts-split: 8;
		display: flex;
		flex-direction: column;
		row-gap: inherit;
	}
	.posts__side,
	.posts__intro-copy {
		min-width: 0;
	}
	.posts__intro-title {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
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
	.posts__list {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	:where(.posts--layout-standard) .posts__list {
		max-width: var(--so-container-reading);
	}
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-text) .posts__item:where(:not(:first-child)) {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}

	/* Its split is how many of ten columns its picture takes beside its text, in the layouts that set them side by side. */
	.posts__card {
		--posts-card-split: 4;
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
		min-width: 0;
	}
	:where(.posts__card) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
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
	/* Masonry always leaves each picture its own shape. */
	:where(.posts--shape-original .posts__card) :global(.posts__image),
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
	}

	/* Grid and Featured first: even cards, one column on phones, two on tablets, three (or two, or four) from desktops. */
	:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* Masonry: columns of cards of their own heights, filled down one column and then the next. */
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-count: 1;
		column-gap: var(--so-space-xl);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: var(--so-space-xl);
	}
	/* An entry in columns with no picture hangs from a hairline, so it is plainly its own; a picture is edge enough. */
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__card:where(:not(.posts__card--lead, .posts__card--index, :has(.posts__media))) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/* Featured first: the newest entry large across every column, its picture beside its text where there is room. */
	.posts__item--lead {
		grid-column: 1 / -1;
	}
	/* The next three are an index: ruled rows of title and date, a small picture at the end. */
	.posts__card--index {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.posts__card--index:where(:has(.posts__media)) {
		grid-template-columns: minmax(0, 1fr) clamp(6rem, 20%, 7.5rem);
	}
	@container posts (width < 30rem) {
		.posts__card--index {
			column-gap: var(--so-space-md);
		}
		.posts__card--index:where(:has(.posts__media)) {
			grid-template-columns: minmax(0, 1fr) min(24%, 5.25rem);
		}
		:where(.posts__card--index) .posts__meta {
			column-gap: var(--so-space-sm);
		}
	}
	:where(.posts__card--index) .posts__media {
		grid-area: 1 / 2;
	}
	:where(.posts--layout-featured .posts__card--index) :global(.posts__image) {
		aspect-ratio: 1 / 1;
	}
	:where(.posts__card--index:has(.posts__media)) .posts__body {
		grid-area: 1 / 1;
	}
	/* A short contents page, with the date and writer in the margin.
	   Without them the title takes that space back. */
	:where(.posts--layout-index) .posts__list {
		gap: var(--so-space-lg);
	}
	:where(.posts--layout-index) .posts__card {
		align-items: center;
	}
	:where(.posts--layout-index) .posts__text {
		max-width: var(--so-container-reading);
	}
	@container posts (min-width: 44rem) {
		:where(.posts--layout-index) .posts__body:where(:has(.posts__meta)) {
			display: grid;
			grid-template-columns: minmax(9rem, 23%) minmax(0, 1fr);
			grid-template-rows: repeat(4, auto);
			row-gap: 0;
			column-gap: var(--so-space-lg);
		}
		:where(.posts--layout-index .posts__body:has(.posts__meta)) :is(.posts__category, .posts__title-heading, .posts__text, .posts__more) {
			grid-column: 2;
		}
		:where(.posts--layout-index .posts__body:has(.posts__meta)) :is(.posts__category, .posts__text, .posts__more) {
			margin-block-start: var(--so-space-sm);
		}
		:where(.posts--layout-index .posts__body:has(.posts__meta)) .posts__category {
			margin-block: 0 var(--so-space-sm);
		}
		:where(.posts--layout-index) .posts__meta {
			grid-area: 1 / 1 / -1;
			align-self: center;
			flex-direction: column;
			row-gap: var(--so-space-2xs);
		}
	}
	@container posts (width < 16rem) {
		.posts__card--index:where(:has(.posts__media)) {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-md);
		}
		:where(.posts__card--index) .posts__media {
			width: min(35%, 6rem);
		}
	}
	.posts__card--lead {
		gap: var(--so-space-lg);
		padding: var(--so-space-mat, var(--so-space-lg));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-mat, var(--so-color-surface-alt));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		color: var(--so-color-text);
	}
	:where(.posts__card--lead) .posts__body {
		gap: var(--so-space-md);
		/* Where the surround is narrow or gone the words keep a margin of their own. */
		padding: 0 max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw))) max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
	}
	/* With no picture above them they keep the same margin from the top. */
	:where(.posts__card--lead:not(:has(.posts__media))) .posts__body {
		padding-block-start: max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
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
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	:where(.posts__card--lead) .posts__meta,
	:where(.posts__card--lead) .posts__text {
		color: color-mix(in srgb, var(--so-color-text) 82%, var(--so-color-mat, var(--so-color-surface-alt)));
	}
	.posts__more {
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	:where(.posts--tone-inverse) .posts__eyebrow,
	:where(.posts--tone-inverse .posts__card:not(.posts__card--lead)) .posts__category,
	:where(.posts--tone-inverse .posts__card:not(.posts__card--lead)) .posts__more {
		color: var(--so-color-accent);
	}
	:where(.posts--tone-inverse) .posts__lead,
	:where(.posts--tone-inverse .posts__card:not(.posts__card--lead)) .posts__meta,
	:where(.posts--tone-inverse .posts__card:not(.posts__card--lead)) .posts__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@container posts (min-width: 59rem) {
		.posts__lead {
			margin-block-start: var(--so-space-md);
		}
		/* Over a frame as wide as the page, the title and its lead share one line. */
		:where(.posts--layout-featured) .posts__intro:where(:has(.posts__intro-title):has(.posts__intro-copy)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: end;
			column-gap: var(--so-space-2xl);
			max-width: none;
		}
		:where(.posts--layout-featured) .posts__lead {
			margin-block: 0 0.4em;
		}
		/* A page opening on posts is one spread: the lead story from the top, the introduction over the index beside it. */
		:where(.posts--spread) .posts__intro {
			display: flex;
			align-items: start;
			gap: var(--so-space-sm);
		}
		:where(.posts--spread) .posts__lead {
			margin-block: 0;
		}
	}

	/* Allow additional reading room as the reader increases their text size.
	   The first four posts in Featured first have their own places, then its
	   remaining grid follows the same column choice as a regular grid. */
	@container posts (min-width: 44rem) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-featured) .posts__list {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-featured) .posts__item {
			grid-column: span 6;
		}
		:where(.posts--layout-featured) .posts__item--lead {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured) .posts__item:where(:has(> .posts__card--index)) {
			grid-column: span 12;
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: 2;
		}
		/* The picture beside the text, on the reading side unless the layout says otherwise. */
		.posts__card--side {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--posts-card-split) / 10) minmax(0, 1fr);
			align-items: start;
			gap: var(--so-space-xl);
		}
		/* Image left and Image right keep their side of the screen whichever way the text runs; Alternating starts where reading starts. */
		.posts__card--flip,
		:where(.posts--layout-image-right) .posts__card--side:where(:dir(ltr)),
		:where(.posts--layout-image-left) .posts__card--side:where(:dir(rtl)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-xl)) * var(--posts-card-split) / 10);
		}
		:where(.posts__card--flip) .posts__media,
		:where(.posts--layout-image-right .posts__card--side:dir(ltr)) .posts__media,
		:where(.posts--layout-image-left .posts__card--side:dir(rtl)) .posts__media {
			grid-area: 1 / 2;
		}
		:where(.posts__card--flip) .posts__body,
		:where(.posts--layout-image-right .posts__card--side:dir(ltr)) .posts__body,
		:where(.posts--layout-image-left .posts__card--side:dir(rtl)) .posts__body {
			grid-area: 1 / 1;
		}
	}
	/* The heading only gives the title its place in the outline: the link inside carries the title's type. */
	.posts__title-heading {
		margin: 0;
		font: inherit;
		letter-spacing: inherit;
		text-transform: inherit;
	}
	@container posts (min-width: 59rem) {
		:where(.posts--layout-grid) .posts__list:where(:not(.posts__list--columns-2)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-featured .posts__list:not(.posts__list--columns-2)) .posts__item:where(:nth-child(n + 5)) {
			grid-column: span 4;
		}
		/* The lead story takes seven of the twelve columns and stands as tall as the index beside it. */
		:where(.posts--layout-featured) .posts__list:where(:has(> :nth-child(2))) {
			grid-template-rows: auto auto auto;
		}
		:where(.posts--layout-featured) .posts__item--lead:where(:not(:last-child)) {
			grid-row: 1 / span 3;
			grid-column: 1 / span 7;
			display: grid;
		}
		:where(.posts--layout-featured) .posts__item:where(:has(> .posts__card--index)) {
			grid-column: 8 / -1;
		}
		:where(.posts--layout-featured.posts--auto .posts__item--lead:not(:last-child)) .posts__media {
			flex: 1 0 auto;
			display: grid;
			min-height: 0;
		}
		/* Only the automatic crop grows taller with the index beside the lead story. */
		:where(.posts--layout-featured.posts--auto .posts__item--lead:not(:last-child)) :global(.posts__image) {
			min-height: 100%;
			aspect-ratio: 3 / 2;
			contain: size;
		}
		.posts__flow:where(.posts--spread *) {
			--posts-line: calc(var(--posts-split) + 1);
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-xl);
		}
		:where(.posts--spread) .posts__intro {
			grid-area: 1 / var(--posts-line) / 2 / -1;
			padding-block-start: var(--so-space-lg);
		}
		:where(.posts--spread) .posts__item--lead {
			grid-area: 1 / 1 / 3 / var(--posts-line);
		}
		.posts__side {
			grid-area: 2 / var(--posts-line) / 3 / -1;
			align-self: start;
		}
		:where(.posts--spread) .posts__list {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			row-gap: var(--so-space-lg);
		}
		:where(.posts--spread .posts__list) .posts__item:where(:has(> .posts__card--index)) {
			grid-column: 1 / -1;
		}
		:where(.posts--spread) .posts__card--lead {
			padding: var(--so-space-mat, var(--so-space-xl));
			padding-block-end: var(--so-space-lg);
		}
		/* With no picture the story stands in the middle of its frame, which stays as tall as the index beside it. */
		.posts__card--lead:where(.posts--spread *):where(:not(:has(.posts__media))) {
			height: 100%;
		}
		:where(.posts--spread .posts__card--lead:not(:has(.posts__media))) .posts__body {
			flex: 1 1 auto;
			justify-content: center;
			padding-block-start: max(0px, calc(var(--so-space-lg) - var(--so-space-mat, var(--so-space-xl))));
		}
		:where(.posts--spread .posts__card--lead) :global(.posts__title) {
			font-size: calc(var(--so-text-h1-size) * 1.1);
		}
		:where(.posts--layout-masonry) .posts__list:where(:not(.posts__list--columns-2)) {
			column-count: 3;
		}
	}
	@container posts (min-width: 75rem) {
		:where(.posts--layout-grid) .posts__list:where(.posts__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-4) {
			column-count: 4;
		}
		:where(.posts--layout-featured .posts__list--columns-4) .posts__item:where(:nth-child(n + 5)) {
			grid-column: span 3;
		}
	}
	@container posts (min-width: 44rem) {
		/* Do not reserve empty columns in a new collection. */
		:where(.posts--layout-grid) .posts__list:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.posts--layout-grid) .posts__list:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(:has(> :only-child)) {
			column-count: 1;
			max-width: var(--so-container-reading);
		}
		:where(.posts--layout-masonry) .posts__list:where(:has(> :nth-child(2):last-child)) {
			column-count: 2;
		}
	}

	/* We use the empty columns beside a last picture for the text of
	   that post. Its picture lines up with those in the first column. */
	@container posts (min-width: 44rem) {
		:where(.posts--layout-grid) .posts__item:where(:only-child),
		:where(.posts--layout-grid .posts__list--columns-2) .posts__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
			--posts-tail: grid;
		}
		:where(.posts--layout-grid .posts__item:last-child) .posts__card:where(:has(.posts__media)) {
			display: var(--posts-tail, flex);
			grid-template-columns: var(--posts-picture, minmax(0, 1fr)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
	}
	@container posts (44rem <= width < 59rem) {
		:where(.posts--layout-grid) .posts__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
			--posts-tail: grid;
		}
	}
	@container posts (min-width: 59rem) {
		:where(.posts--layout-grid .posts__list--columns-3) .posts__item:where(:last-child:nth-child(3n + 4)) {
			grid-column: 1 / -1;
			--posts-tail: grid;
			--posts-picture: calc((100% - 2 * var(--so-space-xl)) / 3);
		}
	}
	@container posts (59rem <= width < 75rem) {
		:where(.posts--layout-grid .posts__list--columns-4) .posts__item:where(:last-child:nth-child(3n + 4)) {
			grid-column: 1 / -1;
			--posts-tail: grid;
			--posts-picture: calc((100% - 2 * var(--so-space-xl)) / 3);
		}
	}
	@container posts (min-width: 75rem) {
		:where(.posts--layout-grid .posts__list--columns-4) .posts__item:where(:last-child:nth-child(4n + 5)) {
			grid-column: 1 / -1;
			--posts-tail: grid;
			--posts-picture: calc((100% - 3 * var(--so-space-xl)) / 4);
		}
	}

	/*
	 * Opening a page, the newest entry is a page of a notebook: its date first, the title, the picture pasted in a little
	 * askew, then the first lines on the rules. The rules, the margin and the tilt are the theme's own, and a site whose
	 * look sets none has the same page plain.
	 */
	:where(.posts--notebook) .posts__card--lead {
		--sheet-margin: var(--so-space-sheet-margin, 0px);
		--sheet-rule: var(--so-color-sheet-rule, transparent);
		--sheet-line-color: color-mix(in srgb, var(--sheet-rule) 60%, transparent);
		--sheet-edge: calc(var(--so-space-mat, var(--so-space-lg)) + var(--sheet-margin) - var(--so-space-md));
		background-image: linear-gradient(to right, var(--sheet-rule) 2px, transparent 2px);
		background-position: var(--sheet-edge) 0;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		gap: 0;
		/* However narrow the surround, the date keeps clear of the top of the page and the last line of its foot. */
		padding-block: max(var(--so-space-mat, 0px), var(--so-space-lg));
	}
	:where(.posts--notebook) .posts__card--lead:where(:dir(rtl)) {
		background-image: linear-gradient(to left, var(--sheet-rule) 2px, transparent 2px);
		background-position: calc(-1 * var(--sheet-edge)) 0;
	}
	/* The words and the picture are one column, spaced as the page is. */
	.posts__body:where(.posts--notebook .posts__card--lead *) {
		flex: 1 1 auto;
		justify-content: start;
		gap: inherit;
		padding: 0;
	}
	:where(.posts--notebook .posts__card--lead) .posts__meta {
		order: -3;
		padding-block-end: var(--so-space-xs);
		margin-block-end: var(--so-space-sm);
		border-block-end: 1px solid var(--sheet-line-color);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-style: italic;
		line-height: var(--so-text-h3-line-height);
	}
	:where(.posts--notebook .posts__card--lead) .posts__category {
		order: -4;
	}
	:where(.posts--notebook .posts__card--lead) .posts__title-heading {
		order: -2;
		padding-block-end: var(--so-space-lg);
	}
	/* The picture is pasted across the margin, a degree or so off true. */
	:where(.posts--notebook .posts__card--lead) .posts__media {
		order: -1;
		rotate: calc(-1 * atan2(var(--sheet-margin), 170rem));
	}
	:where(.posts--notebook .posts__card--lead) .posts__text {
		--sheet-line: 2.125rem;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--sheet-line);
		background-image: linear-gradient(to top, var(--sheet-line-color) 1px, transparent 1px);
		background-size: 100% var(--sheet-line);
	}
	/* With no picture the rules run on down the page. */
	:where(.posts--notebook .posts__card--lead:not(:has(.posts__media))) .posts__text {
		flex: 1 1 auto;
	}
	:where(.posts--notebook .posts__card--lead) .posts__meta,
	:where(.posts--notebook .posts__card--lead) .posts__category,
	:where(.posts--notebook .posts__card--lead) .posts__title-heading,
	:where(.posts--notebook .posts__card--lead) .posts__text {
		margin-inline: max(var(--sheet-margin), calc(var(--so-space-lg) - var(--so-space-mat, 100vw))) max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
	}
	@container posts (width < 30rem) {
		/* A narrow sheet opens on its title and its picture; the category, the date and the writer come after them. */
		:where(.posts--notebook .posts__card--lead) .posts__category,
		:where(.posts--notebook .posts__card--lead) .posts__meta {
			order: 0;
		}
		:where(.posts--notebook .posts__card--lead:has(.posts__media)) .posts__category,
		:where(.posts--notebook .posts__card--lead:has(.posts__media):not(:has(.posts__category))) .posts__meta {
			margin-block-start: var(--so-space-lg);
		}
		:where(.posts--notebook .posts__card--lead) .posts__meta {
			column-gap: var(--so-space-sm);
			margin-block-end: 0;
			padding-block-end: 0;
			border-block-end: 0;
			font-size: var(--so-text-body-size);
			line-height: 1.3;
		}
		:where(.posts--notebook .posts__card--lead) .posts__text {
			margin-block-start: var(--so-space-xs);
		}
	}
	/* On its own it keeps to a page's width. */
	:where(.posts--notebook:not(.posts--spread)) .posts__list {
		max-width: 800px;
	}
	/* The entries beside it are a loose list, parted by room alone. */
	:where(.posts--spread) .posts__card--index {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.posts--spread .posts__card--index) .posts__body {
		gap: var(--so-space-2xs);
	}
	:where(.posts--spread .posts__card--index) :global(.posts__title) {
		font-size: calc(var(--so-text-h3-size) * 1.27);
		line-height: 1.18;
	}

	/* Beside a notebook page they are its contents: each on a rule, the date and the writer in the same hand. */
	:where(.posts--notebook.posts--spread) .posts__card--index {
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid var(--so-color-sheet-rule, color-mix(in srgb, currentColor 14%, transparent));
	}
	:where(.posts--notebook.posts--spread .posts__card--index) .posts__meta {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-style: italic;
		color: var(--so-color-brand);
	}

	:where(.posts--tone-inverse.posts--spread) .posts__card--index {
		border-block-end-color: color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.posts--tone-inverse.posts--spread .posts__card--index) .posts__meta {
		color: var(--so-color-accent);
		opacity: 1;
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.posts__card) :global(a.posts__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/* A card's picture and words all lead to one post, so the whole card follows its title's link. */
	.posts__card {
		isolation: isolate;
	}
	:where(.posts__card) :global(a.posts__title:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a heading leaves out (REVIEW.md D12) */
		:where(.posts__card) :global(a.posts__title:hover) {
			color: var(--so-color-brand);
			text-decoration: none;
		}
		/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
		:where(.posts--tone-inverse .posts__card:not(.posts__card--lead)) :global(a.posts__title:hover) {
			color: var(--so-color-accent);
		}
	}

	.posts__notice {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
</style>
