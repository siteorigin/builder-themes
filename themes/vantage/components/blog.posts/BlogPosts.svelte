<script>
	/**
	 * Posts, in Vantage's language: the newest entries of a collection, each dated by a small ink disc on the lower edge
	 * of its square-cornered picture (the day over the month and year, in tabular figures), its headline and excerpt
	 * under it. Featured first opens with the newest story on the start side and sets the others beside it as a dated
	 * list: each date in a narrow column of mist, the headline on the page's ground over a hairline. The Dated index and
	 * Text only layouts are that list across the section, the index with a small circular picture on the edge between
	 * the date and the headline. Grid, Masonry, Standard and the picture-beside layouts set the entries as plain cards.
	 *
	 * An entry with no picture keeps its date in words (a card with no picture is a plain card under a 2 px rule), so the
	 * disc is never drawn on nothing. Studio fills `items` from the collection, category, tag and count chosen; the
	 * component only draws them, with an optional message when there are none. The Read more cue follows the title's
	 * link too, but is left out of the Tab order and hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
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

	/** The shape each layout crops its pictures to unless the placement chooses one. Masonry keeps each picture's own. */
	const SHAPES = { standard: '16/9', 'image-left': '4/3', 'image-right': '4/3', alternating: '4/3', grid: '3/2', featured: '16/9', masonry: 'original', index: '1/1' };
	const BESIDE = ['image-left', 'image-right', 'alternating'];
	/** How wide each picture is shown, for the browser to pick its file by. */
	const SIZES = {
		lead: '(min-width: 1024px) 760px, 100vw',
		column: '(min-width: 900px) 860px, 100vw',
		beside: '(min-width: 768px) 40vw, 100vw',
		thumb: '6rem',
		2: '(min-width: 768px) 50vw, 100vw',
		3: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
		4: '(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw'
	};

	const language = visitorLanguage();
	/* The day, month and year each formatted on their own, in the visitor's language and the same calendar as the date
	   written out, so a month keeps its own suffix (such as 月) and the day its own numerals. */
	const formatter = (options) => {
		try {
			return new Intl.DateTimeFormat([language(), 'en'], { ...options, timeZone: 'UTC' });
		} catch {
			return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
		}
	};
	const dayFormat = $derived(formatter({ day: 'numeric' }));
	const monthFormat = $derived(formatter({ month: 'short' }));
	const yearFormat = $derived(formatter({ year: 'numeric' }));
	/** An entry's date in three parts for the disc and the date column, or null when it has no calendar date to show. */
	const partsOf = (item) => {
		if (!showDate || !isDate(item.date)) return null;
		const instant = new Date(item.date.slice(0, 10) + 'T00:00:00Z');
		const day = dayFormat.formatToParts(instant).find((part) => part.type === 'day')?.value;
		const year = yearFormat.formatToParts(instant).find((part) => part.type === 'year')?.value;
		return day ? { day, month: monthFormat.format(instant), year: year ?? '' } : null;
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each entry's title is a heading one level below the section's (Heading 6 at most), or at its level with none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const entries = $derived((items ?? []).filter((item) => has(item?.pageLink) && has(item.title)));
	const empty = $derived(!entries.length && showEmpty);
	const shown = $derived(so_editing || entries.length || (empty && (hasIntro || has(emptyMessage))));
	// The featured layout sets the newest entry apart, the others beside it as a dated list.
	const apart = $derived(variant_layout === 'featured' && entries.length > 1);
	const listed = $derived(variant_layout === 'text' || variant_layout === 'index');
	const beside = $derived(BESIDE.includes(variant_layout));
	const across = $derived(['2', '3', '4'].includes(String(columns)) ? String(columns) : '3');
	const shape = $derived(imageShape !== 'auto' ? imageShape : (SHAPES[variant_layout] ?? '3/2'));
	const pictured = (item) => variant_layout !== 'text' && (variant_layout !== 'index' || thumbnails) && has(item.image);
	/** A row's small circle: a picture, in the Dated index alone. */
	const thumbed = (item) => variant_layout === 'index' && thumbnails && has(item.image);
	const written = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	/** The dated list keeps a date column when any of its entries shows a date, and room for a circle when any has one. */
	const rowsOf = (list) => ({ dated: list.some((item) => written(item) || partsOf(item)), marked: list.some((item) => thumbed(item)) });
	const sizes = (first) => (first ? SIZES.lead : beside ? SIZES.beside : variant_layout === 'standard' ? SIZES.column : SIZES[across]);
</script>

{#snippet when(item)}
	{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
{/snippet}

{#snippet words(item, parts, dateInWords)}
	{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
	<svelte:element this={itemHeading} class="posts__title-heading">
		<SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink>
	</svelte:element>
	{#if (dateInWords && written(item)) || authored(item)}
		<p class={['posts__meta', so_o?.cardMeta]}>
			{#if dateInWords && written(item)}<span class={['posts__when', parts && 'so-visually-hidden']}>{@render when(item)}</span>{/if}
			{#if authored(item)}<span class="posts__byline">{item.byline}</span>{/if}
		</p>
	{/if}
	{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
	{#if showReadMore && has(readMoreLabel)}
		<SoLink link={item.pageLink} appearance="text" tabindex="-1" aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</SoLink>
	{/if}
{/snippet}

{#snippet card(item, first)}
	{@const picture = pictured(item)}
	{@const parts = picture ? partsOf(item) : null}
	<article class={['posts__card', !picture && 'posts__card--bare', parts && 'posts__card--disc', first && 'posts__card--lead', so_o?.card]}>
		{#if picture}
			<div class="posts__figure">
				<SoImage image={item.image} sizes={sizes(first)} class={['posts__image', so_o?.cardImage]} />
				{#if parts}
					<p class="posts__disc" aria-hidden="true">
						<span class="posts__disc-day">{parts.day}</span>
						<span class="posts__disc-month">{parts.month}</span>
						{#if parts.year}<span class="posts__disc-year">{parts.year}</span>{/if}
					</p>
				{/if}
			</div>
		{/if}
		<div class={['posts__body', so_o?.cardBody]}>
			{@render words(item, parts, true)}
		</div>
	</article>
{/snippet}

{#snippet rows(list)}
	{@const kind = rowsOf(list)}
	<ul class={['posts__rows', kind.dated && 'posts__rows--dated', kind.marked && 'posts__rows--marked', so_o?.list]}>
		{#each list as item (item.id)}
			{@const parts = partsOf(item)}
			<li class="posts__item">
				<article class={['posts__row', so_o?.card]}>
					{#if kind.dated || kind.marked}
						<div class="posts__date">
							{#if parts}
								<p class="posts__date-words">
									<span class="posts__date-day" aria-hidden="true">{parts.day}</span>
									<span class="posts__date-month" aria-hidden="true">{parts.month} {parts.year}</span>
									{#if written(item)}<span class="so-visually-hidden">{@render when(item)}</span>{/if}
								</p>
							{:else if written(item)}
								<p class="posts__date-words posts__date-words--plain">{@render when(item)}</p>
							{/if}
							{#if thumbed(item)}
								<div class="posts__thumb">
									<SoImage image={item.image} sizes={SIZES.thumb} class={['posts__thumb-image', so_o?.cardImage]} />
								</div>
							{/if}
						</div>
					{/if}
					<div class={['posts__body', so_o?.cardBody]}>
						{@render words(item, parts, false)}
					</div>
				</article>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet cards(list)}
	<ul class={['posts__list', so_o?.list]}>
		{#each list as item (item.id)}
			<li class="posts__item">{@render card(item, false)}</li>
		{/each}
	</ul>
{/snippet}

{#if shown}
	<section
		class={[
			'posts',
			'so-section',
			`posts--tone-${variant_tone}`,
			`posts--layout-${variant_layout}`,
			`posts--columns-${across}`,
			`posts--shape-${String(shape).replace('/', '-')}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['posts__inner', so_o?.container]}>
			{#if hasIntro}
				<div class="posts__intro">
					{#if has(eyebrow) || has(heading)}
						<div class="posts__intro-title">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if entries.length > 0}
				{#if apart}
					<div class={['posts__spread', so_o?.spread]}>
						<div class={['posts__lead-story', so_o?.leadStory]}>{@render card(entries[0], true)}</div>
						<div class={['posts__index-side', so_o?.indexSide]}>{@render rows(entries.slice(1))}</div>
					</div>
				{:else if listed}
					{@render rows(entries)}
				{:else}
					{@render cards(entries)}
				{/if}
			{/if}
			{#if empty && has(emptyMessage)}
				<p data-so-text={so_text?.('emptyMessage')} class={['posts__notice', so_o?.notice]}>{emptyMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Each tone paints its ground; the disc's ring and the date column follow it. */
	.posts {
		--posts-ground: var(--so-color-background);
		--posts-column: var(--so-color-surface-alt);
		--posts-rule: var(--so-color-border);
		--posts-disc: var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem));
		--posts-ring: var(--so-space-detail-ring, 6px);
		--posts-ratio: 3 / 2;
		background-color: var(--posts-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.posts:where(.posts--tone-muted) { --posts-ground: var(--so-color-surface-alt); --posts-column: var(--so-color-background); }
	.posts:where(.posts--tone-inverse) {
		--posts-ground: var(--so-color-inverse);
		--posts-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--posts-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		color: var(--so-color-on-inverse);
	}
	.posts:where(.posts--shape-16-9) { --posts-ratio: 16 / 9; }
	.posts:where(.posts--shape-4-3) { --posts-ratio: 4 / 3; }
	.posts:where(.posts--shape-1-1) { --posts-ratio: 1; }
	.posts:where(.posts--shape-3-4) { --posts-ratio: 3 / 4; }
	.posts__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.posts__intro { display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-2xl); }
	.posts__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	:where(.posts--tone-inverse) .posts__eyebrow { color: var(--so-color-accent); }
	.posts__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.posts__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	@media (min-width: 768px) {
		.posts__intro { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(.posts__intro) > .posts__intro-title { grid-column: span 7; }
		:where(.posts__intro) > .posts__lead { grid-column: span 5; }
		:where(.posts__intro) > :only-child { grid-column: 1 / -1; }
	}

	/* The words of an entry. */
	.posts__list, .posts__rows { margin: 0; padding: 0; list-style: none; }
	.posts__item { min-width: 0; }
	.posts__card { --posts-card-split: 4; position: relative; display: flex; flex-direction: column; gap: var(--so-space-md); min-width: 0; height: 100%; }
	.posts__body { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-xs); min-width: 0; }
	.posts__category { margin: 0; color: var(--so-color-muted); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); line-height: var(--so-text-eyebrow-line-height); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	:where(.posts--tone-inverse) .posts__category { color: color-mix(in srgb, currentColor 78%, transparent); }
	.posts__title-heading { margin: 0; font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); text-wrap: balance; overflow-wrap: break-word; }
	/* The whole card answers to the title's link, so a visitor need not aim at the words. */
	:global(.posts__title) { color: inherit; }
	:global(.posts__title)::after { content: ''; position: absolute; z-index: 2; inset: 0; }
	.posts__meta { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-md); margin: 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.posts--tone-inverse) .posts__meta { color: color-mix(in srgb, currentColor 78%, transparent); }
	.posts__when { font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums; }
	.posts__text { margin: 0; max-width: 36em; text-wrap: pretty; }
	:global(.posts__more) { margin-block-start: var(--so-space-2xs); }

	/* The picture, square-cornered, and the date's disc on its lower edge, ringed in the ground's colour. */
	.posts__figure { position: relative; }
	:global(.posts__image) { display: block; width: 100%; aspect-ratio: var(--posts-ratio); object-fit: cover; border-radius: var(--so-radius-picture, 0); }
	:where(.posts--shape-original) :global(.posts__image) { aspect-ratio: auto; height: auto; }
	.posts__disc {
		position: absolute;
		z-index: 1;
		inset-block-end: calc(var(--posts-disc) / -2);
		inset-inline-start: var(--so-space-lg);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: var(--posts-disc);
		aspect-ratio: 1;
		margin: 0;
		border-radius: 50%;
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		box-shadow: 0 0 0 var(--posts-ring) var(--posts-ground);
		font-family: var(--so-font-figures, var(--so-font-body));
		font-variant-numeric: tabular-nums;
		line-height: 1.05;
		text-align: center;
	}
	:where(.posts--tone-inverse) .posts__disc { background: var(--so-color-accent); color: var(--so-color-inverse); }
	.posts__disc-day { font-size: calc(var(--posts-disc) * 0.32); font-weight: var(--so-text-turn-weight, 750); letter-spacing: var(--so-text-h3-tracking); }
	.posts__disc-month { font-size: calc(var(--posts-disc) * 0.15); font-weight: var(--so-text-eyebrow-weight); }
	.posts__disc-year { font-size: calc(var(--posts-disc) * 0.13); opacity: 0.78; }
	/* The words keep clear of the disc's lower half. */
	:where(.posts__card--disc) > .posts__body { padding-block-start: calc(var(--posts-disc) / 2 + var(--so-space-xs)); }
	/* A card with no picture: a plain card under a rule. */
	.posts__card:where(.posts__card--bare) { padding-block-start: var(--so-space-md); border-block-start: 2px solid currentColor; }

	/* Grid: the cards in two, three or four columns. */
	:where(.posts--layout-grid) .posts__list { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-2xl) var(--so-grid-gutter); }
	@media (min-width: 768px) {
		:where(.posts--layout-grid) .posts__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-grid.posts--columns-3) .posts__list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		:where(.posts--layout-grid.posts--columns-4) .posts__list { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}

	/* Masonry: each picture its own shape, the cards running down the columns. */
	:where(.posts--layout-masonry) .posts__list { column-gap: var(--so-grid-gutter); }
	:where(.posts--layout-masonry) .posts__item { break-inside: avoid; margin-block-end: var(--so-space-2xl); }
	@media (min-width: 768px) {
		:where(.posts--layout-masonry) .posts__list { columns: 2; }
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-masonry.posts--columns-3) .posts__list { columns: 3; }
		:where(.posts--layout-masonry.posts--columns-4) .posts__list { columns: 4; }
	}

	/* Standard: one story after another down a single, wider column. */
	:where(.posts--layout-standard) .posts__list { display: grid; gap: var(--so-space-3xl); max-width: calc(var(--so-container-reading) + 14rem); }
	:where(.posts--layout-standard) .posts__title-heading { font-family: var(--so-text-h2-family); font-size: calc(var(--so-text-h2-size) * 0.8); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }

	/* Beside: the picture and the words side by side, the disc on the picture's edge towards the words. */
	:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__list { display: grid; gap: var(--so-space-3xl); }
	@media (min-width: 768px) {
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card { flex-direction: row; align-items: center; gap: 0; }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__figure { flex: 0 0 calc(100% * var(--posts-card-split) / 10); min-width: 0; }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__body { flex: 1 1 0; padding-inline-start: var(--so-space-2xl); }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__disc { inset-block: var(--so-space-lg) auto; inset-inline: auto calc(var(--posts-disc) / -2); }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :where(.posts__card--disc) > .posts__body { padding-block-start: 0; padding-inline-start: calc(var(--posts-disc) / 2 + var(--so-space-xl)); }
		/* The picture at the end: every card in Image right, every second one in Alternating. */
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__card { flex-direction: row-reverse; }
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__body { padding-inline: 0 var(--so-space-2xl); }
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__disc { inset-inline: calc(var(--posts-disc) / -2) auto; }
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) :where(.posts__card--disc) > .posts__body { padding-inline: 0 calc(var(--posts-disc) / 2 + var(--so-space-xl)); }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card:where(.posts__card--bare) { padding-block-start: var(--so-space-lg); }
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :where(.posts__card--bare) > .posts__body { padding-inline: 0; }
	}

	/* Featured first: the newest story on the start side, the dated list beside it. */
	.posts__spread { --posts-split: 8; display: grid; gap: var(--so-space-2xl) var(--so-grid-gutter); }
	.posts__lead-story, .posts__index-side { min-width: 0; }
	:where(.posts__card--lead) .posts__title-heading { font-family: var(--so-text-h2-family); font-size: calc(var(--so-text-h2-size) * 0.8); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
	:where(.posts__card--lead) .posts__text { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
	@media (min-width: 768px) {
		.posts__spread { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(.posts__spread) > .posts__lead-story { grid-column: span var(--posts-split); }
		:where(.posts__spread) > .posts__index-side { grid-column: span calc(12 - var(--posts-split)); }
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.posts__spread) > :is(.posts__lead-story, .posts__index-side) { grid-column: 1 / -1; }
	}
	/* Featured with only one entry: the story alone, at the lead's width. */
	:where(.posts--layout-featured) .posts__list { display: grid; max-width: calc(var(--so-container-reading) + 14rem); }

	/* The dated list: the date in a narrow column of mist, the headline on the ground beside it over a hairline. */
	.posts__rows { --posts-date-width: clamp(5rem, 4.4rem + 2.4vw, 6.75rem); --posts-mark-room: 0px; }
	.posts__rows:where(.posts__rows--marked) { --posts-mark-room: calc(var(--posts-disc) / 2 + var(--so-space-sm)); }
	.posts__row { --posts-card-split: 4; position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; }
	:where(.posts__rows--dated, .posts__rows--marked) .posts__row { grid-template-columns: calc(var(--posts-date-width) + var(--posts-mark-room)) minmax(0, 1fr); }
	.posts__date {
		position: relative;
		display: flex;
		align-items: flex-start;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-md) calc(var(--posts-mark-room) + var(--so-space-sm));
		background: var(--posts-column);
	}
	.posts__date-words { display: flex; flex-direction: column; margin: 0; font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums; line-height: 1.15; }
	.posts__date-day { font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
	.posts__date-month { margin-block-start: var(--so-space-2xs); color: var(--so-color-muted); font-size: var(--so-text-small-size); }
	:where(.posts--tone-inverse) .posts__date-month { color: color-mix(in srgb, currentColor 78%, transparent); }
	.posts__date-words:where(.posts__date-words--plain) { font-size: var(--so-text-small-size); font-weight: var(--so-text-eyebrow-weight); }
	.posts__thumb {
		position: absolute;
		z-index: 1;
		inset-block-start: 50%;
		inset-inline-end: calc(var(--posts-disc) / -2);
		width: var(--posts-disc);
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: 50%;
		translate: 0 -50%;
		box-shadow: 0 0 0 var(--posts-ring) var(--posts-ground);
	}
	:global(.posts__thumb-image) { display: block; width: 100%; height: 100%; object-fit: cover; }
	:where(.posts__row) > .posts__body { padding-block: var(--so-space-lg); padding-inline: var(--so-space-lg) 0; border-block-end: 1px solid var(--posts-rule); }
	:where(.posts__rows--marked .posts__row) > .posts__body { padding-inline-start: calc(var(--posts-disc) / 2 + var(--so-space-lg)); }
	:where(.posts__rows:not(.posts__rows--dated, .posts__rows--marked) .posts__row) > .posts__body { padding-inline-start: 0; }
	:where(.posts__rows:not(.posts__rows--dated, .posts__rows--marked)) > .posts__item:where(:first-child) { border-block-start: 1px solid var(--posts-rule); }
	/* Beside a story the list is compact: the headline a step smaller, the excerpt left to the story's page. */
	:where(.posts__index-side) .posts__title-heading { font-family: var(--so-text-body-family); font-size: var(--so-text-body-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); letter-spacing: var(--so-text-body-tracking); }
	:where(.posts__index-side) .posts__date { padding-block: var(--so-space-md); }
	:where(.posts__index-side .posts__row) > .posts__body { padding-block: var(--so-space-md); }
	:where(.posts__index-side) .posts__date-day { font-size: calc(var(--so-text-h3-size) * 0.9); }
	@media (max-width: 767.98px) {
		.posts__rows { --posts-date-width: 4.5rem; --posts-disc: 3.5rem; }
		.posts__rows:where(.posts__rows--marked) { --posts-mark-room: calc(var(--posts-disc) / 2 + var(--so-space-xs)); }
		.posts__date { padding-inline: var(--so-space-sm) calc(var(--posts-mark-room) + var(--so-space-xs)); }
		:where(.posts__rows--dated:not(.posts__rows--marked) .posts__row) > .posts__body { padding-inline-start: var(--so-space-md); }
	}

	.posts__notice { margin: 0; max-width: 36em; color: var(--so-color-muted); }
	:where(.posts--tone-inverse) .posts__notice { color: color-mix(in srgb, currentColor 78%, transparent); }
</style>
