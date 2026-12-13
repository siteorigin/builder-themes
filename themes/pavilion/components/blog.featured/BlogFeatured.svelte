<script>
	/**
	 * Featured entry, in Pavilion's language: one entry of a collection (the next programme, the lead story) shown
	 * large: to either side of the text on open ground, or on a hairline card, a date chip over the picture and
	 * the full date written out in a `<time>`. With no picture the card is text alone and the chip sits above the
	 * category. The whole card is the title's link, underlined on hover; no unlabelled arrow stands in for it. The title
	 * is a heading one level below the section's (and set a step smaller than it when the section has a heading of its
	 * own), and comes before the picture in the markup, so it is what a screen reader meets first; an optional "more"
	 * cue (Read the story) names where the card goes. The compact layout uses a wide strip of picture, with the words beside it
	 * from tablet up. The charity kit gives the picture a little over half the width.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it. With none it draws nothing at all, so a heading never stands over an
	 * empty space; the editor still shows the section's words, so there is something to select and fill.
	 */
	import { has, isDate } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		entry = '',
		showImage = true,
		showDate = true,
		showDateChip = true,
		showAuthor = true,
		showCategories = true,
		showExcerpt = true,
		moreLabel = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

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
	 * date before it is past, and its chip loses the lime (the date stays written out). Blog posts decides it the same
	 * way, so one date reads the same in both.
	 */
	const today = (() => {
		const now = new Date();
		const pad = (n) => String(n).padStart(2, '0');
		return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	})();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each post's title sits one level below the section's heading (Heading 6 at most); with no heading shown, the
	 * titles take the heading's level themselves, so the outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const entries = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	/** Only a single featured entry can use the picture split handle. */
	const alone = $derived(entries.length === 1);
	const open = $derived(variant_layout === 'image-left' || variant_layout === 'image-right');
	const shown = $derived(entries.length > 0 || !!so_editing);
</script>

{#snippet chip(when, over)}
	<span class={['featured-post__chip', over && 'featured-post__chip--over', when.past && 'featured-post__chip--past']} aria-hidden="true">
		<span class="featured-post__chip-month">{when.month}</span>
		<span class="featured-post__chip-day">{when.day}</span>
	</span>
{/snippet}

{#if shown}
	<section
		class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, open && 'featured-post--open', so_o?.root, className]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['featured-post__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['featured-post__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if entries.length}
				<ul role="list" class={['featured-post__list', so_o?.list]}>
					{#each entries as item (item.id)}
						{@const when = chipOf(item)}
						{@const pictured = showImage && has(item.image)}
						<li class="featured-post__item">
							<article class={['featured-post__card', !open && 'so-surface', so_o?.card]}>
								<div class={['featured-post__body', alone && so_o?.textColumn, so_o?.cardBody]}>
									{#if !pictured && when}<div class="featured-post__flag">{@render chip(when, false)}</div>{/if}
									{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
									<svelte:element this={itemHeading} class={['featured-post__name', has(heading) && 'featured-post__name--sub']}>
										<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
									</svelte:element>
									{#if dateOf(item) || (showAuthor && has(item.byline))}
										<p class={['featured-post__meta', so_o?.cardMeta]}>
											{#if dateOf(item)}
												<span>{#if isDate(item.date)}<time datetime={item.date}>{has(item.dateLabel) ? item.dateLabel : item.date}</time>{:else}{item.dateLabel}{/if}</span>
											{/if}
											{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
										</p>
									{/if}
									{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
									{#if has(moreLabel)}<p data-so-text={so_text?.('moreLabel')} class={['featured-post__more', so_o?.cardMore]}>{moreLabel}<span class="featured-post__arrow" aria-hidden="true"></span></p>{/if}
								</div>
								{#if pictured}
									<div class={['featured-post__media', so_o?.pictureColumn]}>
										<SoImage image={item.image} sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw" class={['featured-post__image', so_o?.cardImage]} />
										{#if when}{@render chip(when, true)}{/if}
									</div>
								{/if}
							</article>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.featured-post {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.featured-post:where(.featured-post--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: anywhere;
	}
	.featured-post__lead {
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
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/*
	 * The card is a white surface on a hairline with an inset picture. Its split is how many of
	 * twelve columns the picture takes beside the text in the side-by-side layouts.
	 */
	.featured-post__card {
		--featured-split: 6;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.featured-post__list {
		display: block;
	}
	/* The picture comes after the text in the markup and is drawn first, above it or beside it. */
	.featured-post__media {
		position: relative;
		order: -1;
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		min-width: 0;
		aspect-ratio: 4/3;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		contain: size;
		object-fit: cover;
	}
	:where(.featured-post--layout-standard) .featured-post__media {
		aspect-ratio: 3/2;
	}

	/* The date chip: the month's letters over the day, lime with ink on it, beside the date written out in a time element. */
	.featured-post__chip {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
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
	/* A past date keeps its chip as a quiet label: the page's surface and the muted ink, on a hairline. */
	.featured-post__chip--past {
		background: var(--so-color-surface);
		color: var(--so-color-muted);
		outline: 1px solid var(--so-color-border);
		outline-offset: -1px;
	}
	.featured-post__chip-month {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.featured-post__chip-day {
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.featured-post__chip--over {
		position: absolute;
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
	}
	.featured-post__flag {
		display: flex;
	}

	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		width: 100%;
	}
	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.featured-post__name {
		font: inherit;
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		display: block;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: anywhere;
	}
	/* Under a section heading of its own the title is a step smaller, so the section's heading stays the larger. */
	:where(.featured-post__name--sub) :global(.featured-post__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.featured-post__meta {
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
	.featured-post__text {
		max-width: 56ch;
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	/* The cue that names where the card goes: in the action's colour, with the arrow that moves on hover. */
	.featured-post__more {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.featured-post__arrow::before {
		content: '→';
		content: '→' / '';
	}
	.featured-post__arrow:where(:dir(rtl)) {
		scale: -1 1;
	}
	/* The whole card is its title's link: the link's box is stretched over it, and its focus ring is drawn round the card. */
	:where(.featured-post__card) :global(a.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.featured-post__card) :global(.featured-post__title:where(:focus-visible)) {
		outline: none;
	}
	/* The ring is drawn inside the card, on its own surface, so it keeps its contrast whatever the band's tone. */
	.featured-post__card:where(:has(:global(a.featured-post__title:focus-visible))) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: -4px;
	}
	/* Like the other entry lists, give the title a quiet underline even without a pointer. */
	:where(.featured-post__name) :global(a.featured-post__title) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	/* The link itself is tall enough for a tap. Its words keep their distance from the category and date. */
	@media (any-pointer: coarse), (max-width: 767.98px) {
		:where(.featured-post__name) :global(a.featured-post__title) {
			--featured-reach: max(0px, (44px - 1lh) / 2);
			min-height: 44px;
			padding-block: var(--featured-reach);
			margin-block: calc(-1 * var(--featured-reach));
		}
	}

	@media (hover: hover) {
		.featured-post__card:where(:hover) {
			border-color: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-border));
		}
		:where(.featured-post__card:hover) :global(a.featured-post__title) {
			text-decoration-color: currentColor;
		}
	}
	/* Pressed: the card's line takes the action colour at full strength, on touch as well as with a pointer (after the
	   hover rule, so it wins while both match). */
	.featured-post__card:where(:active) {
		border-color: var(--so-color-brand);
	}
	@media (prefers-reduced-motion: no-preference) {
		.featured-post__card {
			transition: border-color 160ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/*
	 * Side by side from tablets up, the picture on the chosen side whichever way the text runs; an entry without a
	 * picture has its text across the whole card. The picture takes exactly its share of what the card's gap leaves.
	 */
	:where(.featured-post--layout-compact) .featured-post__media {
		aspect-ratio: 2/1;
	}
	@media (max-width: 767.98px) {
		.featured-post__card:where(.featured-post--layout-compact *) {
			gap: var(--so-space-md);
		}
	}
	@media (min-width: 768px) {
		.featured-post__card {
			padding: var(--so-space-lg);
		}
		:where(.featured-post--layout-compact) .featured-post__card:where(:has(.featured-post__media)) {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-xl);
		}
		:where(.featured-post--layout-compact) .featured-post__card:where(:has(.featured-post__media):dir(rtl)) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-compact) .featured-post__media {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12);
		}
		:where(.featured-post--layout-compact .featured-post__card:has(.featured-post__media)) .featured-post__body {
			flex: 1 1 0;
			align-self: center;
		}
		:where(.featured-post--open) .featured-post__card:where(:has(.featured-post__media)) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:has(.featured-post__media):dir(rtl)),
		:where(.featured-post--layout-image-right) .featured-post__card:where(:has(.featured-post__media):dir(ltr)) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--open) .featured-post__media {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12);
		}
		:where(.featured-post--open .featured-post__card:has(.featured-post__media)) .featured-post__body {
			flex: 1 1 0;
		}
		:where(.featured-post--layout-standard) .featured-post__media {
			aspect-ratio: 2/1;
		}
	}
	@media (min-width: 1024px) {
		.featured-post__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/*
	 * The open layouts have a large picture with text straight on the ground beside it and no box
	 * round either, the title at the section scale.
	 */
	.featured-post__card:where(.featured-post--open *) {
		padding: 0;
		border-color: transparent;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	:where(.featured-post--open) .featured-post__card:where(:has(:global(a.featured-post__title:focus-visible))) {
		outline-color: currentColor;
		outline-offset: 4px;
	}
	:where(.featured-post--open) .featured-post__media {
		aspect-ratio: 5/4;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.featured-post--open .featured-post__name--sub) :global(.featured-post__title) {
		font-size: calc(1.3 * var(--so-text-h3-size));
		line-height: 1.2;
	}
	:where(.featured-post--open.featured-post--tone-inverse) .featured-post__text,
	:where(.featured-post--open.featured-post--tone-inverse) .featured-post__meta {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.featured-post--open.featured-post--tone-inverse) .featured-post__category,
	:where(.featured-post--open.featured-post--tone-inverse) .featured-post__more {
		color: var(--so-color-accent);
	}
</style>
