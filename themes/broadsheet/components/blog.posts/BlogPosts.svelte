<script>
	/**
	 * Broadsheet's index of a collection's newest entries. Standard and Text only are the index proper: a dateline column
	 * at the start, then the department, headline, standfirst and byline on the reading measure,
	 * rows parted by space (and by a hairline only when there are no standfirsts, the compact index). Grid and Featured
	 * first set the entries as columns of type parted by column rules, Featured first under a lead entry that takes the
	 * row; every entry, the lead too, is a Heading 3 under the section's Heading 2, so the index never opens a second
	 * lead under the page's own (REVIEW.md D11). As editorial indexes set them, an entry's department stands over its
	 * headline in the muted capitals a repeated label takes (D32), the date beside it, and the writer's name under the
	 * standfirst in plain small type (D58);
	 * Masonry lets the columns run to their own heights under the same rules; Image left, Image right and Alternating set
	 * a 3:2 picture beside each entry's text. Pictures are optional everywhere: an entry without one reads complete.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them. With
	 * none the visitor sees no section at all, not a heading over nothing, unless its heading is the page's title; the
	 * editor keeps it in view. The Read more cue is words only: the entry's one link is its headline, which stretches
	 * over the entry wherever a finger can tap, and under a mouse while the cue shows.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Recently published',
		headingLevel = 'h2',
		lead = 'The newest pieces first, each with its writer and the day it was published.',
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
		readMoreLabel = 'Continue reading',
		items = [],
		so_editing = false,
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
	const SHAPES = { standard: '3/2', 'image-left': '3/2', 'image-right': '3/2', alternating: '3/2', grid: '3/2', featured: '3/2' };
	const SHAPE_CHOICES = ['16/9', '3/2', '4/3', '1/1', '3/4'];
	/** The layouts in columns, the index rows with a dateline column, and those that set the picture beside the text. */
	const IN_COLUMNS = ['grid', 'masonry', 'featured'];
	const INDEX = ['standard', 'text'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];
	/** How wide each picture is shown, for the browser to pick its file by. */
	const SIZES = {
		lead: '(min-width: 1024px) 400px, 100vw',
		index: '(min-width: 768px) 224px, 100vw',
		side: '(min-width: 768px) 40vw, 100vw',
		2: '(min-width: 768px) 50vw, 100vw',
		3: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
		4: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
	const pictured = $derived(variant_layout !== 'text');
	const beside = $derived(BESIDE.includes(variant_layout));
	const indexed = $derived(INDEX.includes(variant_layout));
	const across = $derived(IN_COLUMNS.includes(variant_layout) && ['2', '3', '4'].includes(String(columns)) ? String(columns) : '3');
	const shape = $derived(Object.hasOwn(SHAPES, variant_layout) ? (SHAPE_CHOICES.includes(imageShape) ? imageShape : SHAPES[variant_layout]) : '');
	const more = $derived(showReadMore && has(readMoreLabel));
	// The compact index: rows with no standfirst under the headline, which a hairline parts where space alone would not.
	const compact = $derived(indexed && !(showExcerpt && entries.some((item) => has(item.excerpt))));
	// An index with no date to show keeps no empty dateline column: its rows start at the section's edge, under the heading.
	const undated = $derived(indexed && !(showDate && entries.some((item) => has(item.dateLabel))));
	const sizes = (first) => (first ? SIZES.lead : indexed ? SIZES.index : beside ? SIZES.side : SIZES[across]);
</script>

{#if entries.length > 0 || so_editing || headingLevel === 'h1'}
<section
	class={['posts', 'so-section', `posts--tone-${variant_tone}`, `posts--layout-${variant_layout}`, shape && `posts--shape-${shape.replace('/', '-')}`, compact && 'posts--compact', undated && 'posts--undated', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class="posts__inner">
		{#if hasIntro}
			<div class="posts__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['posts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', `posts__list--columns-${across}`, so_o?.list]}>
				{#each entries as item, index (item.id)}
					{@const first = variant_layout === 'featured' && index === 0}
					{@const image = pictured && has(item.image)}
					{@const dated = showDate && has(item.dateLabel)}
					{@const authored = showAuthor && has(item.byline)}
					{@const filed = showCategories && has(item.category)}
					{@const cue = more && has(item.title)}
					<li class={['posts__item', first && 'posts__item--lead', so_o?.row]}>
						<article
							class={[
								'posts__card',
								first && 'posts__card--lead',
								image && 'posts__card--pictured',
								image && beside && 'posts__card--side',
								image && variant_layout === 'alternating' && index % 2 === 1 && 'posts__card--flip',
								cue && 'posts__card--more',
								so_o?.card
							]}
						>
							{#if image}
								<div class="posts__media">
									<SoImage image={item.image} sizes={sizes(first)} class={['posts__image', so_o?.cardImage]} />
								</div>
							{/if}
							<div class="posts__body">
								{#if filed || dated}
									<p class={['posts__kicker', so_o?.cardMeta]}>
										{#if filed}<span class={['posts__category', so_o?.cardCategory]}>{item.category}</span>{/if}
										{#if dated}
											<span class="posts__date">{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
										{/if}
									</p>
								{/if}
								<!-- An entry with no title has no headline link: a link with no words would name nothing. -->
								{#if has(item.title)}<SoLink link={item.pageLink} appearance="plain" class={['posts__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>{/if}
								{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
								{#if authored}<p class={['posts__byline', so_o?.cardByline]}>{item.byline}</p>{/if}
								{#if cue}<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>{/if}
							</div>
						</article>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.posts {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.posts:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.posts:where(.posts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Measured by its own width, so a narrow column of a page lays the entries out as a phone does. */
	.posts__inner {
		--posts-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		/* The site grid's gutter (REVIEW.md D18), and how far a column rule stands from its middle towards the text before
		   it (REVIEW.md D44). */
		--posts-gutter: var(--so-grid-gutter);
		--posts-lean: calc(var(--so-grid-gutter) / 7);
		container: posts / inline-size;
	}

	/* The kicker, heading and an italic standfirst on one start edge, then the index `space.xl` below: closer than the
	   entries' `space.2xl` to each other, so the heading reads as its entries' own (REVIEW.md D1); the opening's parts
	   are spaced by D19 (label `space.lg` over the heading, the heading `space.md` over the standfirst). */
	.posts__intro {
		margin-block-end: var(--so-space-xl);
	}
	.posts__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* A section opening's heading is no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.posts__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.posts__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.posts__lead {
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

	/* The dated index's date column in rem, wide enough for the longest English date in its tracked capitals ("September
	 * 30, 2026") on one line, a longer localised date wrapping; then the picture beside the text, as a percentage of what
	 * the gutter leaves, and the lead entry's, in twelfths of it. */
	.posts__list {
		--posts-date-width: 12;
		--posts-side-picture: 40;
		--posts-lead-picture: 4;
		--posts-date-track: calc(var(--posts-date-width) * 1rem);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.posts__item {
		position: relative;
		min-width: 0;
	}

	/* An entry: the picture, then the department and date, the headline, the standfirst and the byline. */
	.posts__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		height: 100%;
	}
	.posts__media {
		width: 100%;
		min-width: 0;
	}
	:where(.posts__card) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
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
	/* A square in the index stays a small plate on a phone, over its date. */
	@media (max-width: 599.98px) {
		.posts__media:where(.posts--layout-standard.posts--shape-1-1 *) {
			max-width: 12rem;
		}
	}
	:where(.posts--shape-3-4 .posts__card) :global(.posts__image) {
		aspect-ratio: 3/4;
	}
	/* Masonry leaves each picture its own shape. */
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
	}

	.posts__body {
		display: flex;
		flex-direction: column;
		align-items: start;
		width: 100%;
		min-width: 0;
	}
	/* Every entry's headline is a Heading 3 and takes its column (REVIEW.md D4, D11). */
	:where(.posts__body) :global(.posts__title) {
		order: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	/* The excerpt is a sentence the reader reads: body text in full ink, taking its column (REVIEW.md D4, D8). */
	.posts__text {
		order: 2;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
	}
	/* The lead entry takes the row: without a picture beside it, its excerpt stands alone and keeps the reading measure. */
	.posts__text:where(.posts__card--lead:not(.posts__card--pictured) *) {
		max-width: var(--so-container-reading);
	}
	/* Over the headline, the department and the date in the label face's tracked capitals and the ground's muted ink: a
	   label every entry repeats, so the title reads first (REVIEW.md D7, D32, D58). */
	.posts__kicker {
		order: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-sm);
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	/* Under the standfirst, the writer's name in plain small type and the headline's ink (D58). */
	.posts__byline {
		order: 3;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* Its arrow stands out of the flow in the room kept after the words, so the hover's line marks the words alone
	   (REVIEW.md D21). */
	.posts__more {
		order: 4;
		position: relative;
		padding-inline-end: calc(var(--so-space-xs) + 1.1em);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	.posts__more::after {
		content: '→' / '';
		position: absolute;
		margin-inline-start: var(--so-space-xs);
	}
	.posts__more:where(:dir(rtl))::after {
		content: '←' / '';
	}

	/* The dark ground: the section's kicker and the cue in the light red, an entry's department and date in the paper
	   ink at 80 per cent (its small print's muted ink), the standfirst in the ground's own ink (REVIEW.md D7, D8). */
	:where(.posts--tone-inverse) .posts__eyebrow,
	:where(.posts--tone-inverse) .posts__more {
		color: var(--so-color-accent);
	}
	:where(.posts--tone-inverse) .posts__kicker {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The compact index: no standfirsts, so one hairline parts each row from the next and the rows sit closer. */
	.posts__list:where(.posts--compact *) {
		row-gap: 0;
	}
	.posts__item:where(.posts--compact *) {
		padding-block: var(--so-space-lg);
	}
	.posts__item:where(.posts--compact *:not(:first-child)) {
		border-block-start: var(--posts-rule);
	}
	.posts__item:where(.posts--compact *:first-child) {
		padding-block-start: 0;
	}
	.posts__item:where(.posts--compact *:last-child) {
		padding-block-end: 0;
	}

	/* Masonry: columns of entries of their own heights, filled down one column and then the next, parted by rules. */
	.posts__list:where(.posts--layout-masonry *) {
		display: block;
		column-count: 1;
		column-gap: var(--posts-gutter);
		column-rule: var(--posts-rule);
	}
	.posts__item:where(.posts--layout-masonry *) {
		break-inside: avoid;
		padding-block-end: var(--so-space-2xl);
	}

	/*
	 * Measured against the section's own width, at about the widths a section across the page has on a 768, 1024 and
	 * 1280 px screen. Below the first, every layout is one column, each picture above its text.
	 */
	@container posts (min-width: 680px) {
		/* A picture fills its column, so the rules beside one stand in the gutter's middle. */
		.posts__list:where(:has(> .posts__item:not(.posts__item--lead) .posts__media)) {
			--posts-lean: 0px;
		}
		/* Columns of type: each entry carries a column rule in the gutter before it, and the list clips the
		 * rule the first entry of each row would draw past the start edge, so the rules follow the columns at any count.
		 * The clip leaves room for a headline's focus ring, which its touch-size box carries past the list's edge. */
		.posts__list:where(.posts--layout-grid *, .posts--layout-featured *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--posts-gutter);
			overflow: clip;
			overflow-clip-margin: var(--so-space-md);
		}
		.posts__item:where(.posts--layout-grid *, .posts--layout-featured *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			/* As wide as the gutter itself, which an empty grid inherits as its one gap, and moved back half of it, so the
			 * rule stays in the middle of whatever gap the list is given. */
			inset-inline-end: 100%;
			display: grid;
			grid-template-columns: 0 0;
			column-gap: inherit;
			border-inline-start: var(--posts-rule);
			translate: calc(50% + 0.5px - var(--posts-lean)) 0;
		}
		.posts__item:where(.posts--layout-grid *, .posts--layout-featured *):where(:dir(rtl))::before {
			translate: calc(-50% - 0.5px + var(--posts-lean)) 0;
		}
		.posts__item:where(.posts--layout-grid *, .posts--layout-featured *) {
			column-gap: inherit;
		}
		.posts__item:where(.posts__item--lead)::before {
			content: none;
		}
		.posts__list:where(.posts--layout-masonry *) {
			column-count: 2;
		}
		/* Two across by the owner's choice, the entries are stories, not an index: each headline stands between the
		   section's heading and an index's titles. */
		:where(.posts--layout-grid .posts__list--columns-2) :global(.posts__title) {
			font-family: var(--so-text-story-family, var(--so-text-h3-family));
			font-size: var(--so-text-story-size, var(--so-text-h3-size));
			line-height: var(--so-text-story-line-height, var(--so-text-h3-line-height));
			font-weight: var(--so-text-story-weight, var(--so-text-h3-weight));
			letter-spacing: var(--so-text-story-tracking, var(--so-text-h3-tracking));
			text-transform: var(--so-text-story-transform, var(--so-text-h3-transform, none));
		}

		/* Featured first: the newest entry across the measure, with its picture in a narrow end column; the columns
		 * follow after a generous space. */
		.posts__item--lead {
			grid-column: 1 / -1;
		}
		.posts__card--lead {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			gap: 0 var(--posts-gutter);
		}
		.posts__card--lead:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--posts-gutter)) * var(--posts-lead-picture) / 12));
		}
		:where(.posts__card--lead) .posts__media {
			grid-area: 1 / 2;
		}
		:where(.posts__card--lead) .posts__body {
			grid-area: 1 / 1;
		}

		/* Under the centred masthead the section opens on the page's axis: the kicker, heading and standfirst centred over
		 * the entries, which fill the measure or keep to a centred column of their own. */
		.posts__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		/* The entries, the lead among them, start on their columns' edges under the centred opening (REVIEW.md D11). */
		/* The index keeps to one centred column, its date rail and reading measure together, rather than hugging the start
		 * edge and leaving the rest of the page empty. A picture in any row widens the column by its own track. */
		.posts__list:where(.posts--layout-standard *, .posts--layout-text *) {
			width: 100%;
			max-width: calc(var(--posts-date-track) + var(--so-space-lg) + var(--so-container-reading));
			margin-inline: auto;
		}
		.posts__list:where(.posts--layout-standard *):where(:has(.posts__card--pictured)) {
			max-width: calc(var(--posts-date-track) + 2 * var(--so-space-lg) + var(--so-container-reading) + 14rem);
		}
		.posts__list:where(.posts--undated *) {
			max-width: var(--so-container-reading);
		}
		.posts__list:where(.posts--undated.posts--layout-standard *):where(:has(.posts__card--pictured)) {
			max-width: calc(var(--so-space-lg) + var(--so-container-reading) + 14rem);
		}

		/* The index proper: the date in its own column at the start, the entry on the reading measure beside it, and a
		 * picture, where there is one, in a narrow column at the end. */
		.posts__card:where(.posts--layout-standard *, .posts--layout-text *) {
			display: grid;
			grid-template-columns: var(--posts-date-track) minmax(0, 1fr);
			gap: 0 var(--so-space-lg);
		}
		/* One picture gives every row its track, so the entries without one keep the same measure; the words sit together
		 * at the top of a taller picture. */
		.posts__card:where(.posts--layout-standard .posts__list:has(.posts__card--pictured) *) {
			grid-template-columns: var(--posts-date-track) minmax(0, var(--so-container-reading)) minmax(0, min(14rem, 18vw));
			grid-template-rows: repeat(4, auto) 1fr;
		}
		/* A square is taller than a landscape for its width, so it takes less of the row. */
		.posts__card:where(.posts--layout-standard.posts--shape-1-1 .posts__list:has(.posts__card--pictured) *) {
			grid-template-columns: var(--posts-date-track) minmax(0, var(--so-container-reading)) minmax(0, min(11rem, 18vw));
		}
		.posts__list:where(.posts--layout-standard.posts--shape-1-1 *):where(:has(.posts__card--pictured)) {
			max-width: calc(var(--posts-date-track) + 2 * var(--so-space-lg) + var(--so-container-reading) + 11rem);
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__body {
			display: contents;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__media {
			grid-area: 1 / 3 / span 5;
		}
		:where(.posts--layout-standard .posts__body, .posts--layout-text .posts__body) :global(.posts__title) {
			grid-area: 2 / 2;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__text {
			grid-area: 3 / 2;
		}
		/* The date leaves the department's line for the rail; the department stays over the headline. */
		:where(.posts--layout-standard, .posts--layout-text) .posts__kicker {
			display: contents;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__category {
			grid-area: 1 / 2;
			margin-block-end: var(--so-space-xs);
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__date {
			grid-area: 1 / 1 / span 5;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__byline {
			grid-area: 4 / 2;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__more {
			grid-area: 5 / 2;
		}
		/* With no date in the list the rail goes: the entry takes the start track, its picture still at the end. */
		.posts__card:where(.posts--undated *) {
			grid-template-columns: minmax(0, 1fr);
		}
		.posts__card:where(.posts--undated *):where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--so-container-reading)) minmax(0, 14rem);
		}
		:where(.posts--undated) .posts__media {
			grid-area: 1 / 2 / span 5;
		}
		:where(.posts--undated .posts__body) :global(.posts__title) {
			grid-area: 2 / 1;
		}
		:where(.posts--undated) .posts__text {
			grid-area: 3 / 1;
		}
		:where(.posts--undated) .posts__category {
			grid-area: 1 / 1;
		}
		:where(.posts--undated) .posts__byline {
			grid-area: 4 / 1;
		}
		:where(.posts--undated) .posts__more {
			grid-area: 5 / 1;
		}

		/* Image left, Image right and Alternating: the picture beside the text, two parts to three unless the owner
		 * sets another width. */
		.posts__card--side {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--posts-gutter)) * var(--posts-side-picture) / 100)) minmax(0, 1fr);
			align-items: start;
			gap: 0 var(--posts-gutter);
		}
		/* Image left and Image right keep their side of the screen whichever way the text runs; Alternating starts where reading starts. */
		.posts__card--flip,
		.posts__card--side:where(.posts--layout-image-right *:dir(ltr), .posts--layout-image-left *:dir(rtl)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--posts-gutter)) * var(--posts-side-picture) / 100));
		}
		:where(.posts__card--flip, .posts--layout-image-right .posts__card--side:dir(ltr), .posts--layout-image-left .posts__card--side:dir(rtl)) .posts__media {
			grid-area: 1 / 2;
		}
		:where(.posts__card--flip, .posts--layout-image-right .posts__card--side:dir(ltr), .posts--layout-image-left .posts__card--side:dir(rtl)) .posts__body {
			grid-area: 1 / 1;
		}
	}
	/* Two tracks on a tablet: an entry left alone on the last row takes the row, its text still on the reading measure,
	   rather than standing beside an empty track. (A grid of two columns the author chose keeps its pairs at every width.) */
	@container posts (min-width: 680px) and (max-width: 899.98px) {
		.posts__item:where(.posts--layout-grid *):where(:last-child:nth-child(odd)),
		.posts__item:where(.posts--layout-featured *):where(:last-child:nth-child(even):not(:first-child)) {
			grid-column: 1 / -1;
		}
	}
	@container posts (min-width: 900px) {
		.posts__list:where(.posts--layout-grid *, .posts--layout-featured *):where(:not(.posts__list--columns-2)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.posts__list:where(.posts--layout-masonry *):where(:not(.posts__list--columns-2)) {
			column-count: 3;
		}
	}
	@container posts (min-width: 1100px) {
		.posts__list:where(.posts--layout-grid *, .posts--layout-featured *):where(.posts__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.posts__list:where(.posts--layout-masonry *):where(.posts__list--columns-4) {
			column-count: 4;
		}
	}

	/* The headline is a fingertip tall however short it is (WCAG 2.5.5's 44 px) where a finger is likely: its box grows
	   into the space around it and gives that space back, so a one-line headline sits as close to its date and
	   standfirst as two lines do. */
	:where(.posts__body) :global(a.posts__title) {
		min-block-size: 24px;
	}
	@media (any-pointer: coarse) {
		:where(.posts__body) :global(a.posts__title) {
			padding-block: max(0px, calc((44px - 1lh) / 2));
			margin-block: min(0px, calc((1lh - 44px) / 2));
		}
	}
	/*
	 * Wherever a finger can tap, the whole entry follows its headline's link, and under a mouse too while it shows Read
	 * more (a cue only, which the entry's one link covers). Otherwise a mouse leaves its picture and text their own.
	 */
	.posts__card:where(.posts__card--more) {
		isolation: isolate;
	}
	:where(.posts__card--more) :global(a.posts__title:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (any-pointer: coarse) {
		.posts__card:where(*) {
			isolation: isolate;
		}
		:where(.posts__card) :global(a.posts__title:where(.so-stretched-link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
	}
	@media (hover: hover) {
		/* The deeper red on light grounds, as every link already in the red (REVIEW.md D22). */
		:where(.posts:not(.posts--tone-inverse) .posts__card--more:hover) .posts__more {
			color: var(--so-color-brand-strong);
		}
		:where(.posts__card--more:hover) .posts__more {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
