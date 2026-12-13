<script>
	/**
	 * Posts, in Pavilion's language: the entries of a collection as programme cards, date rows or a lead card with
	 * compact rows. The feed is how a site lists programmes, events, sessions, stories and news, so the date is the
	 * first thing a row offers: a small lime chip (the month in letters over the day) with the full date written out
	 * beside it in a `<time>`. A date already past keeps its chip as a quiet label, without the lime.
	 *
	 * - Grid (and Masonry, Standard and the picture-beside layouts) draw cards: a picture to the edges,
	 *   a plain category label above the title, a short excerpt and an optional reading cue. The whole card is the title's link.
	 * - Text only draws one ruled panel of date rows: the chip, the title, the category and the excerpt.
	 * - Featured first leads with one larger card and sets the other entries beside it as compact date rows.
	 *
	 * A card without a picture keeps its place: when any entry has a picture, one without gets a typographic panel (the
	 * title's first letter on a soft ground), and when none has, the cards are text alone with the chip inside.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them.
	 * With none it draws nothing at all, so a heading never stands over an empty space; the editor still shows the
	 * section's words, so there is something to select and fill. The arrow follows the title's link and is hidden from screen readers, which hear
	 * the title's link once.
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
		showImage = true,
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showDateChip = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Open article',
		actionLabel = '',
		actionLink = null,
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The shape each layout crops its pictures to unless told otherwise. Masonry keeps each picture's own; Text only shows none. */
	const SHAPES = { standard: '16/9', 'image-left': '3/2', 'image-right': '3/2', alternating: '3/2', grid: '4/3', featured: '4/3', masonry: '4/3' };
	const SHAPE_CHOICES = ['16/9', '3/2', '4/3', '1/1', '3/4'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];
	/** How wide each picture is shown, for the browser to pick its file by. */
	const SIZES = {
		lead: '(min-width: 944px) 560px, (min-width: 768px) 50vw, 100vw',
		column: '(min-width: 944px) 640px, (min-width: 768px) 720px, 100vw',
		side: '(min-width: 768px) 40vw, 100vw',
		2: '(min-width: 768px) 50vw, 100vw',
		3: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
		4: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
	};

	const language = visitorLanguage();
	/* Use the same calendar and numerals as the full date. Format the month on its own to keep
	   suffixes such as 月. Read the day from the same calendar, without its surrounding words. */
	const formatter = (options) => {
		try {
			return new Intl.DateTimeFormat([language(), 'en'], { ...options, timeZone: 'UTC' });
		} catch {
			return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
		}
	};
	const month = $derived(formatter({ month: 'short' }));
	const day = $derived(formatter({ day: 'numeric' }));
	const dateOf = (item) => showDate && (has(item.dateLabel) || isDate(item.date));
	const chipOf = (item) => {
		if (!showDate || !showDateChip || !isDate(item.date)) return null;
		const date = item.date.slice(0, 10);
		const instant = new Date(date + 'T00:00:00Z');
		const number = day.formatToParts(instant).find((part) => part.type === 'day')?.value;
		return number ? { month: month.format(instant), day: number, past: date < today } : null;
	};
	/**
	 * Today, where the page is drawn: the day it is built, then the visitor's own day once its scripts take it over. A
	 * date before it is past, and its chip loses the lime (the date stays written out). Blog featured decides it the same
	 * way, so one date reads the same in both.
	 */
	const today = (() => {
		const now = new Date();
		const pad = (n) => String(n).padStart(2, '0');
		return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	})();
	const initialOf = (item) => [...String(item.title ?? '').trim()][0] ?? '';

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each entry's title is a heading one level below the section's (Heading 6 at most), or at the section heading's own
	 * level when the section has none, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const entries = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	const shown = $derived(entries.length > 0 || !!so_editing);
	const rows = $derived(variant_layout === 'text');
	const feature = $derived(variant_layout === 'featured');
	const beside = $derived(BESIDE.includes(variant_layout));
	/** Whether any entry has a picture: then the ones without get a typographic panel, so a row of cards keeps its rhythm. */
	const pictured = $derived(showImage && !rows && (feature ? has(entries[0]?.image) : entries.some((item) => has(item.image))));
	const across = $derived(['2', '3', '4'].includes(String(columns)) ? String(columns) : '3');
	const shape = $derived(SHAPE_CHOICES.includes(imageShape) ? imageShape : (SHAPES[variant_layout] ?? '4/3'));
	const more = $derived(showReadMore && has(readMoreLabel));
	/** Whether the date rows keep a column for the chip, so rows with and without a date line up. */
	const chipped = $derived(entries.some((item) => chipOf(item)));
	const sizes = (first) => (first ? SIZES.lead : beside ? SIZES.side : variant_layout === 'standard' ? SIZES.column : SIZES[across]);
	const leadEntry = $derived(feature ? entries[0] : undefined);
	const others = $derived(feature ? entries.slice(1) : entries);
</script>

{#snippet chip(item, extra)}
	{@const when = chipOf(item)}
	{#if when}
		<span class={['posts__chip', extra, when.past && 'posts__chip--past']} aria-hidden="true">
			<span class="posts__chip-month">{when.month}</span>
			<span class="posts__chip-day">{when.day}</span>
		</span>
	{:else if extra === 'posts__chip--slot' && chipped}
		<span class="posts__chip posts__chip--slot" aria-hidden="true"></span>
	{/if}
{/snippet}

{#snippet words(item, first, compact)}
	<div class={['posts__body', so_o?.cardBody]}>
		{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
		<svelte:element this={itemHeading} class="posts__name">
			<SoLink link={item.pageLink} appearance="plain" class={['posts__title', first && 'posts__title--lead', so_o?.cardTitle]}>{item.title}</SoLink>
		</svelte:element>
		{#if dateOf(item) || (showAuthor && has(item.byline))}
			<p class={['posts__meta', so_o?.cardMeta]}>
				{#if dateOf(item)}
					<span>{#if isDate(item.date)}<time datetime={item.date}>{has(item.dateLabel) ? item.dateLabel : item.date}</time>{:else}{item.dateLabel}{/if}</span>
				{/if}
				{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
			</p>
		{/if}
		{#if !compact && showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
		{#if !rows && !compact && more}<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>{/if}
	</div>
{/snippet}

{#snippet card(item, index, first)}
	{@const when = chipOf(item)}
	<article
		class={[
			'posts__card',
			'so-surface',
			first && 'posts__card--lead',
			beside && 'posts__card--side',
			variant_layout === 'alternating' && index % 2 === 1 && 'posts__card--flip',
			so_o?.card
		]}
	>
		{#if pictured}
			<div class={['posts__media', so_o?.frame]}>
				{#if has(item.image)}
					<SoImage image={item.image} sizes={sizes(first)} class={['posts__image', so_o?.cardImage]} />
				{:else}
					<div class="posts__placeholder" aria-hidden="true"><span>{initialOf(item)}</span></div>
				{/if}
				{@render chip(item, 'posts__chip--over')}
			</div>
		{/if}
		{#if !pictured && when}<div class="posts__flag">{@render chip(item, '')}</div>{/if}
		{@render words(item, first, false)}
	</article>
{/snippet}

{#snippet row(item, compact)}
	<article class={['posts__row', 'so-surface', compact && 'posts__row--compact', chipped && 'posts__row--chipped', so_o?.card]}>
		{@render chip(item, 'posts__chip--slot')}
		{@render words(item, false, compact)}
		<span class="posts__arrow" aria-hidden="true"></span>
	</article>
{/snippet}

{#if shown}
	<section
		class={[
			'posts',
			'so-section',
			`posts--tone-${variant_tone}`,
			`posts--layout-${variant_layout}`,
			`posts--shape-${shape.replace('/', '-')}`,
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['posts__inner', variant_layout === 'standard' && hasIntro && 'posts__inner--rail', so_o?.container]}>
			{#if hasIntro}
				<div class={['posts__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if entries.length > 0}
				{#if feature}
					<div class={['posts__feature', so_o?.feature]}>
						<div class={['posts__side', so_o?.leadColumn]}>{@render card(leadEntry, 0, true)}</div>
						{#if others.length > 0}
							<div class={['posts__side', so_o?.relatedColumn]}>
								<ul class={['posts__list', 'posts__list--rows', so_o?.list]}>
									{#each others as item (item.id)}
										<li class="posts__item">{@render row(item, true)}</li>
									{/each}
								</ul>
							</div>
						{/if}
					</div>
				{:else if rows}
					<ul class={['posts__list', 'posts__list--rows', so_o?.list]}>
						{#each entries as item (item.id)}
							<li class="posts__item">{@render row(item, false)}</li>
						{/each}
					</ul>
				{:else}
					<ul class={['posts__list', `posts__list--columns-${across}`, so_o?.list]}>
						{#each entries as item, index (item.id)}
							<li class="posts__item">{@render card(item, index, false)}</li>
						{/each}
					</ul>
				{/if}
				{#if has(actionLabel) && has(actionLink)}
					<div class="posts__end">
						<SoLink link={actionLink} data-so-text={so_text?.('actionLabel')} appearance="secondary" class={['posts__action', so_o?.action]}>{actionLabel}</SoLink>
					</div>
				{/if}
			{/if}
		</div>
	</section>
{/if}

<style>
	.posts {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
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
	/*
	 * Standard: the introduction as a rail beside the cards, which keep a reading width. Both wrap, so below the width
	 * that holds them side by side the rail sits above the cards.
	 */
	.posts__inner--rail {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-xl);
	}
	:where(.posts__inner--rail) > .posts__intro {
		flex: 1 1 18rem;
	}
	:where(.posts__inner--rail) > .posts__list {
		flex: 2 1 30rem;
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
		overflow-wrap: anywhere;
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
	:where(.posts--tone-inverse) .posts__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.posts--tone-inverse) .posts__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* --posts-picture-share: how many of twelve columns a picture takes beside its words, where a layout sets them side by side. */
	.posts__list {
		--posts-picture-share: 5;
		--posts-masonry-gap: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.posts__item {
		min-width: 0;
	}

	/* The archive link has a row of its own, including when the introduction sits beside the list. */
	.posts__end {
		flex-basis: 100%;
	}
	/* The card gains a full-bleed picture when the collection has them. */
	.posts__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		height: 100%;
		min-width: 0;
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.posts__media {
		position: relative;
		overflow: hidden;
		min-width: 0;
	}
	:where(.posts__card) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
	}

	/* An entry with no picture, beside ones that have: its title's first letter on a soft ground, in the picture's shape. */
	.posts__placeholder {
		display: flex;
		align-items: flex-end;
		aspect-ratio: 4/3;
		padding: var(--so-space-md);
		background: color-mix(in srgb, var(--so-color-brand) 9%, var(--so-color-surface-alt));
		width: 100%;
		min-height: 100%;
	}
	.posts__placeholder span {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		color: color-mix(in srgb, var(--so-color-brand) 42%, transparent);
	}
	:where(.posts--shape-16-9) :global(.posts__image),
	:where(.posts--shape-16-9) .posts__placeholder {
		aspect-ratio: 16/9;
	}
	:where(.posts--shape-3-2) :global(.posts__image),
	:where(.posts--shape-3-2) .posts__placeholder {
		aspect-ratio: 3/2;
	}
	:where(.posts--shape-1-1) :global(.posts__image),
	:where(.posts--shape-1-1) .posts__placeholder {
		aspect-ratio: 1/1;
	}
	:where(.posts--shape-3-4) :global(.posts__image),
	:where(.posts--shape-3-4) .posts__placeholder {
		aspect-ratio: 3/4;
	}

	/* A crop chosen for another layout must not follow an entry into Masonry. */
	:where(.posts--layout-masonry) :global(.posts__image) {
		aspect-ratio: auto;
	}

	/* The date chip: the month's letters over the day, lime with ink on it. Always beside the date written out in a time element. */
	.posts__chip {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: none;
		min-width: min(3.5rem, 100%);
		max-width: min(7rem, 100%);
		text-align: center;
		overflow-wrap: anywhere;
		padding: var(--so-space-xs) var(--so-space-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-h3-family);
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}
	/* A past date keeps its chip as a quiet label, as blog.featured's does: the surface and the muted ink, on a hairline. */
	.posts__chip--past {
		background: var(--so-color-surface);
		color: var(--so-color-muted);
		outline: 1px solid var(--so-color-border);
		outline-offset: -1px;
	}
	.posts__chip-month {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.posts__chip-day {
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.posts__chip--over {
		position: absolute;
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
	}
	/* A row's chip column with no date in it: the room stays, the chip does not. */
	.posts__chip--slot:where(:not(:has(*))) {
		padding: 0;
		background: none;
	}
	.posts__flag {
		display: flex;
	}

	.posts__body {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		gap: var(--so-space-xs);
		min-width: 0;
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
	/* The heading round each title only gives it its place in the outline; the title link carries the type. */
	.posts__name {
		font: inherit;
	}
	:where(.posts__body) :global(.posts__title) {
		display: block;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	:where(.posts__body) :global(.posts__title--lead) {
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
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.posts__text {
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.posts__more {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-start: auto;
		padding-block-start: var(--so-space-xs);
		/* Set as the theme's other text actions are (text buttons, Blog featured's cue), not in the excerpt's size. */
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	.posts__more::after,
	.posts__arrow::after {
		content: '→';
		content: '→' / '';
	}
	.posts__more:where(:dir(rtl))::after,
	.posts__arrow:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}

	/* The whole card, or row, is its title's link: the link's box is stretched over it. Its focus ring is drawn round the whole. */
	:where(.posts__card, .posts__row) :global(a.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.posts__card, .posts__row) :global(.posts__title:where(:focus-visible)) {
		outline: none;
	}
	.posts__card:where(:has(:global(a.posts__title:focus-visible))),
	.posts__row:where(:has(:global(a.posts__title:focus-visible))) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	/* Draw a row’s ring on the shared white panel. A pictured card has its ring outside the crop. */
	:where(.posts--tone-inverse) .posts__card:where(:has(:global(a.posts__title:focus-visible))) {
		outline-color: var(--so-color-on-inverse);
	}
	:where(.posts--tone-opening) .posts__card:where(:has(:global(a.posts__title:focus-visible))) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}
	.posts__row:where(:has(:global(a.posts__title:focus-visible))) {
		outline-offset: -4px;
	}
	:where(.posts__list--rows > .posts__item:first-child) .posts__row {
		border-start-start-radius: var(--so-radius-md);
		border-start-end-radius: var(--so-radius-md);
	}
	:where(.posts__list--rows > .posts__item:last-child) .posts__row {
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	/* The whole card, or row, is the title's target, so the title keeps to its own lines: none of the touch padding a
	   heading's only link gets elsewhere, which would push it away from its category and date. */
	:where(.posts__name) :global(a.posts__title) {
		padding-block: 0;
	}
	/* A title that opens a page is underlined at rest, quietly, as a linked name or session is elsewhere in the theme, so
	   a touch screen (no hover, and on a phone no arrow) still shows that an entry opens; the pointer darkens the line. */
	:where(.posts__card, .posts__row) :global(a.posts__title) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
	}
	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px): its box reaches above and
	   below the line by as much as it falls short, so the words keep their place in the card. This rule is the title's
	   only reach, in place of the one above. */
	@media (any-pointer: coarse), (max-width: 767.98px) {
		:where(.posts__name) :global(a.posts__title) {
			--posts-reach: max(0px, (44px - 1lh) / 2);
			min-height: 44px;
			padding-block: var(--posts-reach);
			margin-block: calc(-1 * var(--posts-reach));
		}
	}

	/* One card per row: Standard, and the beside layouts. Grid and Masonry go into columns below. */
	:where(.posts--layout-grid) .posts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-count: 1;
		column-gap: calc(var(--so-space-md) * var(--posts-masonry-gap) / 100);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: calc(var(--so-space-md) * var(--posts-masonry-gap) / 100);
	}
	:where(.posts--layout-masonry) .posts__card {
		height: auto;
	}

	/* The ruled rows of Text only and the compact rows beside a featured entry: one panel, hairlines between. */
	.posts__list--rows {
		gap: 0;
		background: var(--so-color-surface);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	:where(.posts__list--rows) .posts__item:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.posts__row {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding: var(--so-space-md);
		color: var(--so-color-text);
	}
	:where(.posts__row) .posts__body {
		padding-block-start: 2px;
	}
	/* The arrow closes a row, like a route: only where there is room for it. */
	.posts__arrow {
		display: none;
	}

	/* Featured first: the lead card, then the other entries as compact rows. */
	.posts__feature {
		--posts-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		align-items: start;
	}
	.posts__side {
		min-width: 0;
	}
	.posts__card--lead {
		height: auto;
	}
	:where(.posts__card--lead) .posts__body {
		gap: var(--so-space-sm);
	}

	@media (hover: hover) {
		.posts__card:where(:hover),
		.posts__row:where(:hover) {
			border-color: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-border));
		}
		.posts__row:where(:hover) {
			border-color: transparent;
		}
		:where(.posts__card:hover, .posts__row:hover) :global(a.posts__title) {
			text-decoration-color: currentColor;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.posts__card {
			transition: border-color 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.posts__card, .posts__row) :global(a.posts__title) {
			transition: text-decoration-color 160ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/*
	 * Measured against the section's own width, at the widths a section across the page has on a 768, 1024 and 1280 px
	 * screen. Below the first, every layout is one column, each picture above its text. In pixels, as the index's
	 * breakpoints are: the widest is the content width itself, which a larger default text size never reaches in rem.
	 */
	@container posts (min-width: 704px) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: 2;
			column-gap: calc(var(--so-space-lg) * var(--posts-masonry-gap) / 100);
		}
		:where(.posts--layout-masonry) .posts__item {
			margin-block-end: calc(var(--so-space-lg) * var(--posts-masonry-gap) / 100);
		}
		/* The picture beside the text, on the reading side unless the layout says otherwise. */
		.posts__card--side:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: calc(100% * var(--posts-picture-share) / 12) minmax(0, 1fr);
			align-items: stretch;
			gap: var(--so-space-lg);
		}
		:where(.posts__card--side:has(.posts__media)) .posts__media {
			align-self: start;
		}
		/* Beside its picture the text sits level with it, and the arrow follows the text rather than the card's foot. */
		:where(.posts__card--side:has(.posts__media)) .posts__body {
			align-self: center;
		}
		:where(.posts__card--side) .posts__more {
			margin-block-start: 0;
		}
		/* Image left and Image right keep their side of the screen whichever way the text runs; Alternating starts where reading starts. */
		.posts__card--flip:where(:has(.posts__media)),
		:where(.posts--layout-image-right) .posts__card--side:where(:has(.posts__media):dir(ltr)),
		:where(.posts--layout-image-left) .posts__card--side:where(:has(.posts__media):dir(rtl)) {
			grid-template-columns: minmax(0, 1fr) calc(100% * var(--posts-picture-share) / 12);
		}
		:where(.posts__card--flip:has(.posts__media)) .posts__media,
		:where(.posts--layout-image-right .posts__card--side:has(.posts__media):dir(ltr)) .posts__media,
		:where(.posts--layout-image-left .posts__card--side:has(.posts__media):dir(rtl)) .posts__media {
			grid-area: 1 / 2;
		}
		:where(.posts__card--flip:has(.posts__media)) .posts__body,
		:where(.posts--layout-image-right .posts__card--side:has(.posts__media):dir(ltr)) .posts__body,
		:where(.posts--layout-image-left .posts__card--side:has(.posts__media):dir(rtl)) .posts__body {
			grid-area: 1 / 1;
		}
		/* A featured entry's picture beside its text across the section, until the rows sit beside it. */
		.posts__card--lead:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: center;
			gap: var(--so-space-lg);
			padding: var(--so-space-lg);
		}
		:where(.posts__card--lead) .posts__body {
			padding-block: var(--so-space-xs);
		}
		/* Rows have room for the arrow, and for more air. */
		.posts__row {
			align-items: center;
			gap: var(--so-space-lg);
			padding: var(--so-space-lg);
		}
		:where(.posts__row) .posts__body {
			padding-block-start: 0;
		}
		:where(.posts__row:not(.posts__row--compact)) .posts__arrow {
			display: inline-flex;
			color: var(--so-color-brand);
			font-weight: var(--so-text-eyebrow-weight);
		}
		.posts__row--compact {
			align-items: flex-start;
			gap: var(--so-space-md);
			padding: var(--so-space-md) var(--so-space-lg);
		}
	}
	/*
	 * Two across: a post left alone on the last row takes both columns, its picture beside its words at one column's
	 * width, so it keeps the others' size rather than doubling it.
	 */
	@container posts (min-width: 704px) and (max-width: 943.98px) {
		:where(.posts--layout-grid) .posts__item:where(:last-child:nth-child(odd):not(:first-child)) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-grid .posts__item:last-child:nth-child(odd):not(:first-child)) .posts__card:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-lg);
		}
	}
	@container posts (min-width: 944px) {
		:where(.posts--layout-grid .posts__list--columns-2) .posts__item:where(:last-child:nth-child(odd):not(:first-child)) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-grid .posts__list--columns-2 .posts__item:last-child:nth-child(odd):not(:first-child)) .posts__card:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-lg);
		}
	}
	/*
	 * Three across, each four of twelve tracks, so the posts of a last row that does not fill the section share it: two
	 * left over take half each, and one left over turns the last four into two pairs (four as two and two, seven as
	 * three, two and two).
	 */
	@container posts (min-width: 944px) {
		:where(.posts--layout-grid) .posts__list:where(:not(.posts__list--columns-2)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.posts--layout-grid .posts__list:not(.posts__list--columns-2)) .posts__item {
			grid-column: span 4;
		}
		:where(.posts--layout-grid .posts__list:not(.posts__list--columns-2)) .posts__item:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
		:where(.posts--layout-masonry) .posts__list:where(:not(.posts__list--columns-2)) {
			column-count: 3;
		}
		.posts__feature {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--posts-featured-share) / 12) minmax(0, 1fr);
			gap: var(--so-space-xl);
		}
		.posts__card--lead:where(:has(.posts__media)) {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-md);
			padding: var(--so-space-md);
		}
		:where(.posts__card--lead:has(.posts__media)) .posts__body {
			padding-block: 0;
		}
		/* With no rows beside it, a lone featured entry stays across the section. */
		.posts__feature:where(:not(:has(.posts__list))) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.posts__feature:not(:has(.posts__list))) .posts__card--lead:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: center;
			gap: var(--so-space-lg);
			padding: var(--so-space-lg);
		}
	}
	/*
	 * Four columns, each three of twelve tracks, so the posts of a last row that does not fill the section share it, as
	 * the three-column grid's do: three left over take a third each and two half each, and one left over turns the last
	 * five into a row of three and a pair (five as three and two, nine as four, three and two).
	 */
	@container posts (min-width: 1200px) {
		:where(.posts--layout-grid) .posts__list:where(.posts__list--columns-4) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.posts--layout-grid .posts__list--columns-4) .posts__item {
			grid-column: span 3;
		}
		:where(.posts--layout-grid .posts__list--columns-4) .posts__item:where(
			:nth-child(4n + 1):nth-last-child(3),
			:nth-child(4n + 2):nth-last-child(2),
			:last-child:nth-child(4n + 3),
			:nth-child(4n + 1):nth-last-child(5),
			:nth-child(4n + 2):nth-last-child(4),
			:nth-child(4n + 3):nth-last-child(3)
		) {
			grid-column: span 4;
		}
		:where(.posts--layout-grid .posts__list--columns-4) .posts__item:where(
			:nth-child(4n + 1):nth-last-child(2),
			:last-child:nth-child(4n + 2),
			:nth-child(4n + 4):nth-last-child(2),
			:last-child:nth-child(4n + 5)
		) {
			grid-column: span 6;
		}
		/* A post across half the section sets its picture beside its words, at about the others' size, as a lone post
		   across two columns does. */
		:where(.posts--layout-grid .posts__list--columns-4 .posts__item:is(
			:nth-child(4n + 1):nth-last-child(2),
			:last-child:nth-child(4n + 2),
			:nth-child(4n + 4):nth-last-child(2),
			:last-child:nth-child(4n + 5)
		)) .posts__card:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-lg);
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-4) {
			column-count: 4;
		}
	}
	/* A post that is the only one: a single card at the reading width, its picture beside its words, rather than one
	   narrow column at the start of an empty grid. */
	@container posts (min-width: 704px) {
		:where(.posts--layout-grid) .posts__item:where(:only-child) {
			grid-column: 1 / -1;
			max-width: var(--so-container-reading);
		}
		:where(.posts--layout-grid .posts__item:only-child) .posts__card:where(:has(.posts__media)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-lg);
		}
	}

	/* A card with a picture is a board: the picture fills it to the edge and the words sit in the cell beside or under it. */
	.posts__card:where(:has(.posts__media)) {
		gap: 0;
		padding: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.posts__card:has(.posts__media)) .posts__media {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-self: stretch;
	}
	:where(.posts__card:has(.posts__media)) :global(.posts__image) {
		min-height: 100%;
	}
	:where(.posts__card:has(.posts__media)) .posts__body {
		padding: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		:where(.posts__card--lead:has(.posts__media), .posts__card--side:has(.posts__media)) .posts__body {
			padding: var(--so-space-xl);
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.posts:where(.posts--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.posts__intro:where(.posts--tone-opening *),
	.posts__end:where(.posts--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.posts__eyebrow:where(.posts--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.posts__heading:where(.posts--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.posts__lead:where(.posts--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
</style>
