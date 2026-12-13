<script>
	/**
	 * Posts: the work index and the journal. A collection's newest entries as captioned pictures: the picture, the
	 * title as the link (it covers the whole entry, so the picture is the target), then a caption of category and
	 * date. No excerpts or author unless asked for, and no card around anything.
	 *
	 * Layouts: Grid (two to four across), Masonry (each picture keeps its own shape, in rows set to one height that
	 * fill the measure, read left to right), Sequence (a monograph's rhythm, set by the pictures themselves: a landscape
	 * is a plate nine columns wide with its label standing in the margin beside its foot, an upright hangs in a pair
	 * with the picture after it, the two on one line, and a panorama runs the whole measure), Featured first (the first
	 * entry large with its details beside it, the rest in the grid), Standard (a single journal column), Image left,
	 * Image right and Alternating (a
	 * row each: picture and details), and Text only (a ruled index of titles). Masonry with no
	 * more entries than columns is one row, held lower, like a contact sheet. On a phone the pictures stack,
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

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	// A picture's width over its height, for a masonry row that sets its pictures to one height.
	const ratio = (image) => (Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : undefined);
	const pictured = $derived(variant_layout !== 'text');
	// The layouts whose rows stand apart from one another, by a gap the owner sets: the rest share or solve their rows.
	const spaced = $derived(!['text', 'sequence', 'masonry'].includes(variant_layout));
	// Masonry sets each row of entries to one height, as wide as the row: an entry's width is its picture's width over
	// its height (its share) times the row's height, so a row of shares adding up to S at H high fills the measure when
	// H = (measure - gutters) / S. A share is held between 1:2 and 3:1, so a panorama fills its place at the row's
	// height (it can't take most of a row of three) and a tall work keeps room for its title; a chosen shape gives
	// every entry that shape's share, and an entry with no picture a square's, as narrow a gap as its caption allows.
	// A short last row keeps the height of the row above it rather than growing, except that a lone
	// upright entry is never set lower than 18rem. The last entry of every other row closes its row, so the rows break
	// where they were counted even when a held-down row leaves room at its end. Rows are counted at the columns set
	// from desktop up, and at two on a tablet, except that a contact sheet of three stays one row of three.
	const SHAPES = { '16/9': 16 / 9, '3/2': 3 / 2, '4/3': 4 / 3, '1/1': 1, '3/4': 3 / 4 };
	// Rounded once, here, so a row's total is exactly what its pictures add up to and never a hair more than the row.
	const share = (item) => Number(Math.min(3, Math.max(0.5, SHAPES[imageShape] ?? ratio(item.image) ?? (has(item.image) ? 1.5 : 1))).toFixed(3));
	const rowsOf = (list, size, first = size) => {
		const out = new Map();
		let above;
		for (let i = 0, n = first; i < list.length; i += n, n = size) {
			const row = list.slice(i, i + n);
			const sum = row.reduce((total, item) => total + share(item), 0);
			const short = !!above && row.length < size && sum < above.sum;
			const last = i + n >= list.length;
			const fit = {
				n: short ? above.n : row.length,
				sum: short ? above.sum : sum,
				pictured: row.some((item) => pictured && has(item.image)),
				lone: short && row.length === 1 && share(row[0]) < 1
			};
			row.forEach((item, j) => out.set(item.id, { ...fit, end: !last && j === row.length - 1 }));
			above = fit;
		}
		return out;
	};
	// Sequence hangs the entries one after another by the shape of their pictures. Each place is [its kind, its first
	// column, the line it ends on]; plates change sides, so the label moves from one margin to the other.
	const hang = (list) => {
		const out = new Map();
		const shape = (item) => {
			const r = SHAPES[imageShape] ?? ratio(item.image) ?? 1.5;
			return r >= 2 ? 'wide' : r < 1 ? 'tall' : 'land';
		};
		let plate = list.length < 2 || shape(list[0]) !== 'tall';
		let side = 0;
		for (let i = 0; i < list.length; i++) {
			const kind = shape(list[i]);
			const next = list[i + 1];
			if (kind === 'wide') {
				out.set(list[i].id, ['wide', 1, 13]);
				plate = false;
			} else if (!next || shape(next) === 'wide' || (plate && kind === 'land')) {
				out.set(list[i].id, kind === 'tall' ? (side ? ['plate', 8, 13] : ['plate', 1, 6]) : side ? ['plate', 4, 13] : ['plate', 1, 10]);
				side = 1 - side;
				plate = false;
			} else {
				const pair = kind === 'tall' ? (shape(next) === 'tall' ? [1, 6, 8, 13] : [1, 6, 7, 13]) : shape(next) === 'tall' ? [1, 8, 9, 13] : [1, 8, 9, 13];
				out.set(list[i].id, ['first', pair[0], pair[1]]);
				out.set(next.id, ['second', pair[2], pair[3]]);
				i++;
				plate = true;
			}
		}
		return out;
	};
	const hung = $derived(variant_layout === 'sequence' ? hang(entries) : new Map());
	const masonry = $derived(variant_layout === 'masonry');
	const wide = $derived(masonry ? rowsOf(entries, Math.max(1, Number(columns) || 3)) : new Map());
	// A list of no more entries than columns is one row, a contact sheet: a preview, so its height is held lower; a
	// sheet of one or two is a pair of works shown together, so it may stand taller.
	const sheet = $derived(masonry && entries.length <= (Number(columns) || 3));
	// A tablet's rows take two, but a sheet of three stays one row rather than leaving its third alone under a pair,
	// unless that row would leave its narrowest entry under a fifth of it (a panorama beside an upright): then a widest
	// first entry takes a row of its own and the other two pair under it.
	const trio = $derived.by(() => {
		if (!sheet || entries.length !== 3) return null;
		const shares = entries.map(share);
		const sum = shares.reduce((total, value) => total + value, 0);
		if (Math.min(...shares) / sum >= 0.2) return [3, 3];
		return shares[0] === Math.max(...shares) ? [2, 1] : null;
	});
	const narrow = $derived(masonry ? (trio ? rowsOf(entries, trio[0], trio[1]) : rowsOf(entries, Math.min(2, Math.max(1, Number(columns) || 3)))) : new Map());
	const pair = $derived(sheet && entries.length <= 2);
	// Featured first with fewer entries after the opener than its columns sets them on that many columns, and a single
	// one answers the opener from the other side, so two or three entries never leave a row two thirds empty.
	const rest = $derived(variant_layout === 'featured' && entries.length > 1 && entries.length <= 4 ? entries.length - 1 : 0);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const sorted = (item) => showCategories && has(item.category);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Each entry's title is a heading a level under the section's (Heading 6 at most, in the Builder's own form), so a
	// visitor can move from work to work by heading.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
	// The slot's shape (width over height) where a layout cuts its pictures to one; none where each keeps its own.
	const slot = $derived(
		imageShape === 'auto'
			? masonry || variant_layout === 'sequence'
				? undefined
				: variant_layout === 'standard'
					? 16 / 9
					: 3 / 2
			: String(imageShape).split('/').reduce((wide, high) => Number(wide) / Number(high))
	);
	const sizes = $derived(
		variant_layout === 'standard'
			? '(min-width: 768px) 704px, 100vw'
			: variant_layout === 'sequence'
				? '(min-width: 1320px) 1010px, (min-width: 1024px) 80vw, 100vw'
			: variant_layout === 'masonry'
				? // A contact sheet's entry can be as wide as 2:1 at 20rem high; a row of columns is narrower.
					'(min-width: 768px) 40rem, 100vw'
			: variant_layout === 'grid' || variant_layout === 'featured'
				? `(min-width: 1024px) ${Math.round(100 / (rest || Number(columns)))}vw, (min-width: 768px) 50vw, 100vw`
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
			<ul class={['posts__list', sheet && 'posts__list--sheet', pair && 'posts__list--pair', rest > 0 && `posts__list--rest-${rest}`, so_o?.list, spaced && so_o?.rowGrid]}>
				{#each entries as item, i (item.id)}
					<li
						class={['posts__item', variant_layout === 'sequence' && 'posts__place', hung.has(item.id) && `posts__item--${hung.get(item.id)[0]}`, hung.get(item.id)?.[0] === 'plate' && hung.get(item.id)[2] === 13 && 'posts__item--plate-end']}
						style:--posts-from={hung.get(item.id)?.[1]}
						style:--posts-to={hung.get(item.id)?.[2]}
						style:--posts-share={masonry ? share(item).toFixed(3) : undefined}
						style:--posts-n={masonry ? wide.get(item.id).n : undefined}
						style:--posts-sum={masonry ? wide.get(item.id).sum.toFixed(3) : undefined}
						style:--posts-pic={masonry ? Number(wide.get(item.id).pictured) : undefined}
						style:--posts-end={masonry ? Number(wide.get(item.id).end) : undefined}
						style:--posts-lone={masonry ? Number(wide.get(item.id).lone) : undefined}
						style:--posts-n2={masonry ? narrow.get(item.id).n : undefined}
						style:--posts-sum2={masonry ? narrow.get(item.id).sum.toFixed(3) : undefined}
						style:--posts-pic2={masonry ? Number(narrow.get(item.id).pictured) : undefined}
						style:--posts-end2={masonry ? Number(narrow.get(item.id).end) : undefined}
						style:--posts-lone2={masonry ? Number(narrow.get(item.id).lone) : undefined}
					>
						<article class={['posts__card', so_o?.card]}>
							{#if pictured && has(item.image)}<SoImage image={item.image} sizes={variant_layout === 'featured' && i === 0 ? cropped(item.image, slot ?? 3 / 2, '100vw') : masonry && share(item) > 2 ? '(min-width: 768px) 60rem, 100vw' : slot ? cropped(item.image, slot, sizes) : sizes} class={['posts__image', so_o?.cardImage]} />{/if}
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
		/* Its hairlines too, so every rule in the band is one weight (the border colour elsewhere). */
		--posts-rule: color-mix(in srgb, currentColor 24%, transparent);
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
		/* Pictures hung many to a page wear a narrower mount than the one a page opens on. */
		--mount-share: 0.35;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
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

	/* The intro: the title at the start of the measure, the lead on the same line from the second half. */
	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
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
		--posts-picture-split: 7;
		--posts-row-height: 0;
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
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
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
		text-wrap: pretty;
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
		row-gap: clamp(var(--so-space-2xl), 8vw, calc(var(--so-space-2xl) * 2));
	}
	:where(.posts--layout-sequence) .posts__card {
		gap: var(--so-space-sm);
	}
	:where(.posts--layout-sequence) .posts__card:where(:not(:has(:global(.posts__image)))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
	}
	:where(.posts--layout-sequence .posts__card) :global(.posts__image) {
		object-position: 50% 50%;
	}
	/* A Text only entry has no picture to say it leads somewhere, so its title carries the same arrow, as does every
	   entry of a Masonry or Grid list with no pictures at all (drawn as a ruled list). */
	:where(.posts--layout-sequence .posts__body, .posts--layout-text .posts__body, .posts--layout-masonry .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-masonry .posts__card:not(:has(:global(.posts__image))) .posts__body, .posts--layout-grid .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-featured .posts__list:not(:has(:global(.posts__image))) .posts__body) :global(.posts__title)::after {
		content: '→';
		content: '→' / '';
		margin-inline-start: var(--so-space-xs);
	}
	:where(.posts--layout-sequence .posts__body, .posts--layout-text .posts__body, .posts--layout-masonry .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-masonry .posts__card:not(:has(:global(.posts__image))) .posts__body, .posts--layout-grid .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-featured .posts__list:not(:has(:global(.posts__image))) .posts__body) :global(.posts__title:where(:dir(rtl)))::after {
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
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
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
	/* The link's focus ring is round the title; the picture it stands for takes one too, in the same ink, which on a
	   dark ground is the ground's own text colour (Sequence rings the whole plate instead, above). */
	:where(.posts:not(.posts--layout-sequence) .posts__card:has(:global(.posts__title):focus-visible)) :global(.posts__image) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}

	/* Standard: a single journal column, entries one under another. */
	:where(.posts--layout-standard) .posts__list {
		max-width: var(--so-container-reading);
	}

	/* Masonry: each picture in its own shape, in rows that read in order, left to right, as the keyboard goes. Each row
	   is set to one height and fills the measure (its entries' widths are their shares of the row, above), so no
	   picture is cropped and no column is left half empty; the pictures stand on one line and the captions start
	   together under them. A row is 24rem high at most (a contact sheet's 20rem, a pair's 28rem), so a few upright
	   pictures stop short of the end rather than towering. An entry with no picture keeps its caption on the captions'
	   line; a row with no pictures at all is a row of captions. Two to a row on a tablet. */
	@media (min-width: 768px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Featured first leads on a tablet too: the opener across the measure, the rest under it (three in a row of
		   three, a lone second across as well). */
		:where(.posts--layout-featured) .posts__item:where(:first-child, .posts__list--rest-1 > *) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured) .posts__list:where(.posts__list--rest-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			--posts-cap: calc(24rem + var(--posts-row-height) * 1rem);
			display: flex;
			flex-wrap: wrap;
			align-items: start;
			gap: var(--so-space-2xl) var(--so-grid-gutter);
			container-type: inline-size;
		}
		:where(.posts--layout-masonry) .posts__list--sheet {
			--posts-cap: calc(20rem + var(--posts-row-height) * 1rem);
		}
		:where(.posts--layout-masonry) .posts__list--pair {
			--posts-cap: calc(28rem + var(--posts-row-height) * 1rem);
		}
		/* The row's height: the height that fills the measure, held to the cap; a row that would come within a sixth of
		   filling the measure at the cap fills it instead, so a row ends at the measure or clearly short of it, never
		   nearly. */
		:where(.posts--layout-masonry) .posts__item {
			--posts-row-n: var(--posts-n2, 1);
			--posts-row-sum: var(--posts-sum2, 1.5);
			--posts-row-pic: var(--posts-pic2, 1);
			--posts-row-end: var(--posts-end2, 0);
			--posts-row-lone: var(--posts-lone2, 0);
			--posts-fill: calc((100cqi - (var(--posts-row-n) - 1) * var(--so-grid-gutter)) / var(--posts-row-sum));
			--posts-reach: calc(var(--posts-cap) * 1.15);
			--posts-h: max(
				min(var(--posts-fill), var(--posts-cap)),
				min(var(--posts-fill), var(--posts-reach) - round(down, var(--posts-fill), var(--posts-reach))),
				var(--posts-row-lone) * 18rem
			);
			flex: none;
			/* A hair under its share, so rounding never pushes the row's last entry onto the next line. */
			width: calc(var(--posts-share, 1.5) * var(--posts-h) - 0.05px);
			/* The last entry of a row takes the rest of the line, so the next row starts on its own. */
			margin-inline-end: calc(
				var(--posts-row-end) *
					max(0px, 100cqi - var(--posts-row-sum) * var(--posts-h) - (var(--posts-row-n) - 1) * var(--so-grid-gutter) - 1px)
			);
		}
		:where(.posts--layout-masonry) .posts__card {
			display: grid;
			grid-template-rows: calc(var(--posts-h) * var(--posts-row-pic)) auto;
			row-gap: var(--so-space-xs);
		}
		:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
			grid-row: 1;
			align-self: end;
			justify-self: start;
			/* The width is the row's share, never the size of the file the browser chose, so a row fills its measure. */
			width: 100%;
			height: auto;
			max-width: 100%;
			max-height: 100%;
		}
		/* A chosen shape fills its share of the row, cropped to that shape. */
		:where(.posts--layout-masonry:not(.posts--shape-auto) .posts__card) :global(.posts__image) {
			width: 100%;
			height: 100%;
		}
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
			grid-column: 1 / span var(--posts-picture-split);
			grid-row: 1;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__body {
			grid-column: calc(var(--posts-picture-split) + 1) / -1;
			grid-row: 1;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
		}
		:where(.posts--layout-image-right .posts__card, .posts--layout-alternating .posts__item:nth-child(even) .posts__card) :global(.posts__image) {
			grid-column: calc(13 - var(--posts-picture-split)) / -1;
		}
		:where(.posts--layout-image-right) .posts__body,
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__body {
			grid-column: 1 / span calc(12 - var(--posts-picture-split));
		}
		/* Sequence: every row is two tracks, the pictures over their captions, so the pictures of a pair stand on one line
		   and the captions start together. On a tablet plates run the measure and a pair shares it. */
		:where(.posts--layout-sequence) .posts__list {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.posts--layout-sequence) .posts__place {
			grid-column: 1 / -1;
			grid-row: span 2;
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			gap: var(--so-space-sm) var(--so-grid-gutter);
		}
		:where(.posts--layout-sequence) .posts__place:where(.posts__item--first, .posts__item--second) {
			grid-column: var(--posts-from) / var(--posts-to);
		}
		:where(.posts--layout-sequence) .posts__card {
			grid-column: 1 / -1;
			grid-row: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			gap: var(--so-space-sm) var(--so-grid-gutter);
		}
		/* Placed as a box of its own, with the picture filling it: Firefox sizes shared rows wrongly from a picture whose
		   wrapper has no box, and opens a gap as tall as the picture. */
		:where(.posts--layout-sequence) .posts__card > :global(picture) {
			display: block;
			min-width: 0;
			grid-column: 1 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.posts--layout-sequence .posts__card) :global(.posts__image) {
			grid-column: 1 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.posts--layout-sequence) .posts__body {
			grid-column: 1 / -1;
			grid-row: 2;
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
		/* With no category, date or author to show, the one line takes their place on the title's row. */
		:where(.posts--layout-text .posts__body:not(:has(.posts__category, .posts__meta))) > .posts__text {
			grid-column: 6 / span 6;
			grid-row: 1;
			align-self: start;
			margin-block-start: 0.15em;
		}
		:where(.posts--layout-text .posts__body:not(:has(.posts__category, .posts__meta))) > .posts__name {
			grid-column: 1 / span 4;
			align-self: start;
		}
	}
	/* Text only on a tablet: a column more for the date, so a long one stays on one line. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.posts--layout-text .posts__body:has(.posts__category, .posts__meta)) > .posts__name {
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
		border-block-end: 1px solid var(--posts-rule, var(--so-color-border));
	}
	:where(.posts--layout-text) .posts__item:where(:first-child) {
		border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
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

		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-featured) .posts__list:where(.posts__list--rest-2) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-featured) .posts__list:where(.posts__list--rest-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__item {
			--posts-row-n: var(--posts-n, 1);
			--posts-row-sum: var(--posts-sum, 1.5);
			--posts-row-pic: var(--posts-pic, 1);
			--posts-row-end: var(--posts-end, 0);
			--posts-row-lone: var(--posts-lone, 0);
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__body {
			grid-column: calc(var(--posts-picture-split) + 2) / -1;
		}
		:where(.posts--layout-image-right) .posts__body,
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__body {
			grid-column: 1 / span calc(11 - var(--posts-picture-split));
		}

		/* Sequence from desktop: a plate is nine columns, its label in the three beside it, standing on the picture's foot. */
		:where(.posts--layout-sequence .posts__item--plate) .posts__card > :global(picture) {
			grid-column: var(--posts-from) / var(--posts-to);
			grid-row: 1 / -1;
		}
		:where(.posts--layout-sequence .posts__item--plate .posts__card) :global(.posts__image) {
			grid-column: var(--posts-from) / var(--posts-to);
			grid-row: 1 / -1;
		}
		:where(.posts--layout-sequence .posts__item--plate) .posts__body {
			grid-column: var(--posts-to) / span 3;
			grid-row: 1 / -1;
			align-self: end;
			margin-block-end: -0.3em;
		}
		:where(.posts--layout-sequence .posts__item--plate-end) .posts__body {
			grid-column: calc(var(--posts-from) - 3) / span 3;
		}
		:where(.posts--layout-sequence .posts__item--plate) .posts__body:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-sequence .posts__item--plate .posts__body) :global(.posts__title) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}

		/* Featured first: the first entry across the whole width, large, with its details in the margin beside it. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
		}
		/* The details hang from a hairline level with the picture's top, as a hero's words do. A lone second entry
		   answers the opener from the other side, a little smaller. */
		:where(.posts--layout-featured) .posts__card:where(.posts__item:first-child > *, .posts__list--rest-1 > * > *) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts--layout-featured .posts__item:first-child .posts__card) :global(.posts__image) {
			grid-column: 1 / span 8;
			grid-row: 1;
		}
		:where(.posts--layout-featured .posts__list--rest-1 > :last-child .posts__card) :global(.posts__image) {
			grid-column: 6 / -1;
			grid-row: 1;
		}
		:where(.posts--layout-featured) .posts__body:where(.posts__item:first-child *, .posts__list--rest-1 > :last-child *) {
			grid-column: 10 / -1;
			grid-row: 1;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
		}
		:where(.posts--layout-featured) .posts__body:where(.posts__list--rest-1 > :last-child *) {
			grid-column: 1 / span 3;
		}
		:where(.posts--layout-featured .posts__item:first-child .posts__body) :global(.posts__title) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
		}
	}

	/* An entry with no picture in a layout that sets the picture beside its words (rows, or the featured opener)
	   gives its words the whole row rather than leaving the picture's columns empty. Last, so it wins at every width. */
	@media (min-width: 768px) {
		:where(.posts--layout-image-left .posts__card:not(:has(:global(.posts__image))), .posts--layout-image-right .posts__card:not(:has(:global(.posts__image))), .posts--layout-alternating .posts__card:not(:has(:global(.posts__image))), .posts--layout-featured .posts__item:first-child .posts__card:not(:has(:global(.posts__image)))) .posts__body {
			grid-column: 1 / -1;
		}
	}
	/* Stacked on a phone, a masonry preview keeps its own proportions and is held to 36rem high: an upright 2:3
	   picture still fills the phone's measure, as the landscapes beside it do, without running past a screen. Compact
	   rows (the phone option) make the list a list of links rather than a second
	   gallery, as more of the work under an entry: each entry a row, its picture whole within an 8.5rem square beside
	   its title. */
	@media (max-width: 767.98px) {
		:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
			align-self: start;
			width: auto;
			max-width: 100%;
			max-height: 36rem;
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
	/* A layout of pictures with no pictures at all has no plates to set out: its entries become one ruled list
	   across the measure, each title and caption on its own hairline, as Text only is, rather than captions scattered
	   in the places pictures would have taken. */
	:where(.posts:not(.posts--layout-text, .posts--layout-standard)) .posts__list:where(:not(:has(:global(.posts__image)))) {
		display: flex;
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: 0;
		border-block-end: 1px solid var(--posts-rule, var(--so-color-border));
	}
	:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__item {
		width: auto;
		margin: 0;
	}
	:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__card {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
	}
	/* From a tablet up, those ruled entries read across as Text only's do: the title, then its caption at the far side,
	   so a list without pictures uses the measure rather than stacking every line in its first third. */
	@media (min-width: 768px) {
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__body {
			display: grid;
			align-self: stretch;
			margin-block-end: 0;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
			max-width: none;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__name {
			grid-column: 1 / span 7;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) :is(.posts__category, .posts__meta) {
			grid-row: 1;
			grid-column: 8 / -1;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__category:where(:has(+ .posts__meta)) {
			grid-column: 8 / span 3;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__category:where(:has(+ .posts__meta))::after {
			content: none;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__meta:where(.posts__category + .posts__meta) {
			grid-column: 11 / -1;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard) .posts__list:not(:has(:global(.posts__image))) .posts__body) :global(.posts__more) {
			grid-column: 1 / span 5;
			grid-row: 3;
			justify-self: start;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) :where(.posts__list:not(:has(:global(.posts__image)))) .posts__text {
			grid-column: 1 / span 6;
			grid-row: 2;
		}
		/* With no category, date or author to show, the words take their place on the title's row. */
		:where(.posts:not(.posts--layout-text, .posts--layout-standard) .posts__list:not(:has(:global(.posts__image))) .posts__body:not(:has(.posts__category, .posts__meta))) > .posts__text {
			grid-column: 7 / -1;
			grid-row: 1 / span 3;
		}
		:where(.posts:not(.posts--layout-text, .posts--layout-standard) .posts__list:not(:has(:global(.posts__image))) .posts__body:not(:has(.posts__category, .posts__meta))) > .posts__name {
			grid-column: 1 / span 5;
		}
		/* With no pictures there is no opener to set apart, and the row's own rule is the only one. */
		:where(.posts:not(.posts--layout-text, .posts--layout-standard)) .posts__body:where(.posts__list:not(:has(:global(.posts__image))) *) {
			padding-block-start: 0;
			border-block-start: 0;
		}
		:where(.posts--layout-featured .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-sequence .posts__list:not(:has(:global(.posts__image))) .posts__body, .posts--layout-masonry .posts__list:not(:has(:global(.posts__image))) .posts__body) :global(.posts__title) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
		/* An entry with no picture in a Masonry row of pictures keeps its caption on the captions' line, hung from a
		   hairline with the title's arrow, so it reads as an entry to open rather than a gap where a picture failed. */
		:where(.posts--layout-masonry .posts__list:has(:global(.posts__image)) .posts__card:not(:has(:global(.posts__image)))) .posts__body {
			padding-block-start: var(--so-space-sm);
			border-block-start: 1px solid var(--posts-rule, var(--so-color-border));
		}
	}
</style>
