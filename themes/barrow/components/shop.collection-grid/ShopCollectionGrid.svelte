<script>
	/**
	 * Collection grid: Barrow's category directory. The collections chosen, or the store’s own list, as a ruled index of
	 * routes into the shop: a small picture, the collection’s name and what the merchant says is in it, each one link.
	 * As a Store board, the categories are the shop's own signs: each name at headline size across the page, what is in
	 * it beside it and its picture at the line's end.
	 * As Category links, it is the row of categories under a collection's title: each name a link, the collection the
	 * page shows marked as the current page, so a shopper moves to the next category without the menu. As a Category list,
	 * the same links stand one to a ruled line, for a narrow column; on a phone they run on in a line, above the products.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		showPictures = true,
		showDescriptions = true,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		navLabel = 'Shop categories',
		variant_tone = 'default',
		variant_layout = 'directory',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const list = collectionList(() => ({ collections, count }));
	const collections_ = $derived(list.value ?? []);
	// One row for up to four routes; five or six make two rows of three, more make rows of four.
	const columns = $derived(collections_.length <= 4 ? collections_.length : collections_.length <= 6 ? 3 : 4);
	// When any route says what is in it, every name starts level with the top of its picture, so names in a row line up.
	const described = $derived(showDescriptions && collections_.some((item) => typeof item.description === 'string' && item.description.trim()));
	// When some routes have a picture, one without keeps their measure with a quiet square holding its initial.
	const pictureSizes = $derived(variant_layout === 'board' ? '(min-width: 1024px) 104px, 80px' : '64px');
	const pictured = $derived(showPictures && collections_.some((item) => picture(item.image, pictureSizes)));
	// The collection this page shows: the storefront's /collections/[handle] template names it in its parameters, a
	// collection's own page in its address. A product's handle (/products/[handle]) names no collection.
	const here = $derived(/\/collections\/\[handle\]/.test(page.route?.id ?? '') ? page.params?.handle : /\/collections\/([^/[\]]+)\/?$/.exec(page.route?.id ?? '')?.[1]);
</script>

<!-- With no store connected and no samples to show (a published site before its store is connected), the section
     draws nothing: no heading, control or note over an empty space. -->
{#if shopOn}
<section class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['collection-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="collection-grid__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} id={`${uid}-heading`} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ShopNote status={list.status} empty={!collections_.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if collections_.length && (variant_layout === 'links' || variant_layout === 'list')}
			<nav aria-labelledby={has(heading) ? `${uid}-heading` : undefined} aria-label={has(heading) ? undefined : has(navLabel) ? navLabel : 'Shop categories'}>
				<ul role="list" class={['collection-grid__links', so_o?.grid]}>
					{#each collections_ as item (item.id)}
						<li class={['collection-grid__link-item', so_o?.card]}><a class={['collection-grid__link', so_o?.cardTitle]} href={collectionHref(item.handle)} aria-current={item.handle === here ? 'page' : undefined}>{item.title}</a></li>
					{/each}
				</ul>
			</nav>
		{:else if collections_.length}
			<!-- A named landmark, so a screen reader can jump to the categories: the heading names it, or navLabel without
			     one. role="list" keeps list semantics in Safari, which drops them from a list drawn without bullets. -->
			<nav aria-labelledby={has(heading) ? `${uid}-heading` : undefined} aria-label={has(heading) ? undefined : has(navLabel) ? navLabel : 'Shop categories'}>
				<ul role="list" class={['collection-grid__grid', `collection-grid__grid--columns-${columns}`, described && 'collection-grid__grid--described', so_o?.grid]}>
					{#each collections_ as item, i (item.id)}
						{@const image = showPictures && picture(item.image, pictureSizes)}
						{@const about = showDescriptions && typeof item.description === 'string' ? item.description.trim() : ''}
						<li class={['collection-grid__card', !image && !pictured && 'collection-grid__card--plain', so_o?.card]}>
							{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else if pictured}<span class={['collection-grid__image', 'collection-grid__initial', so_o?.cardImage]} aria-hidden="true">{Array.from(item.title.trim())[0]?.toUpperCase()}</span>{/if}
							<div class={['collection-grid__text', so_o?.cardCopy]}>
								<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)} aria-current={item.handle === here ? 'page' : undefined} aria-describedby={about ? `${uid}-${i}` : undefined}><span class="collection-grid__name">{item.title}</span><span class="collection-grid__arrow" aria-hidden="true"></span></a>
								{#if about}<p class={['collection-grid__about', so_o?.cardDescription]} id={`${uid}-${i}`}>{about}</p>{/if}
							</div>
						</li>
					{/each}
				</ul>
			</nav>
		{/if}
	</div>
</section>
{/if}
<style>
	/* A directory is a handoff between sections, so it takes less room than a section of its own: 32 px above and
	   below on a phone, 48 px from 768 px, and its heading close to the list it names. */
	.collection-grid {
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-campaign) {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	/* None of its own: it stands on what it is placed in, such as a page's title. */
	.collection-grid:where(.collection-grid--tone-plain) {
		padding: 0;
		background: none;
		color: inherit;
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	@media (min-width: 768px) {
		.collection-grid {
			padding-block: var(--so-space-2xl);
		}
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.collection-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 47.5rem;
	}
	.collection-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.collection-grid__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		max-width: 35rem;
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: var(--so-color-on-inverse);
	}
	/* The directory: a ruled index of routes, framed by two hairlines, each a small square picture beside the
	   collection's name and what is in it. It is navigation, not merchandise: no picture here is larger than a thumbnail,
	   so the priced grid that usually follows stays the only display of products. One column on a phone, two on a
	   tablet, and one row of up to four from 1100 px (two rows of three for five or six). */
	.collection-grid__grid {
		--collection-grid-rule: var(--so-color-border);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block: 1px solid var(--collection-grid-rule);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__grid {
		--collection-grid-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.collection-grid__card {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
	}
	.collection-grid__card:where(.collection-grid__card + .collection-grid__card) {
		border-block-start: 1px solid var(--collection-grid-rule);
	}
	.collection-grid__image {
		display: block;
		flex: none;
		width: 64px;
		max-width: 32%;
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
	}
	.collection-grid__initial {
		display: grid;
		place-items: center;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		color: var(--so-color-muted);
	}
	:where(.collection-grid--tone-muted) .collection-grid__initial {
		background: var(--so-color-background);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__initial {
		background: color-mix(in srgb, currentColor 12%, transparent);
		color: inherit;
	}
	.collection-grid__text {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		/* Names alone sit in their picture's middle; with descriptions, each name starts level with its picture's top. */
		min-height: 64px;
		justify-content: center;
	}
	:where(.collection-grid__grid--described) .collection-grid__text {
		justify-content: flex-start;
	}
	:where(.collection-grid__card--plain) .collection-grid__text {
		min-height: 44px;
	}
	/* Below 1100 px the arrow holds the row's end, a slot of its own beside the name. From 1100 px it follows the name,
	   joined by a no-break space, so it travels with the last word however the name wraps. It is drawn by CSS as
	   inline text (a box beside the space would give the line a place to break), and points the other way on a
	   right-to-left page. A long unspaced name breaks where it must, hyphenated where the page's language allows. */
	.collection-grid__title {
		display: flex;
		/* Keep the name and its description close while the link itself fills a finger's height. */
		--hit-space: max(0px, (44px - 1lh) / 2);
		min-height: 44px;
		padding-block: var(--hit-space);
		margin-block: calc(-1 * var(--hit-space));
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	/* The name's link covers the whole route: picture, name and description are one target. */
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.collection-grid__title[aria-current='page']) .collection-grid__name {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.18em;
	}
	.collection-grid__arrow {
		flex: none;
		position: relative;
		inset-inline-start: 0;
		color: var(--so-color-muted);
	}
	.collection-grid__arrow::before {
		content: '→';
	}
	.collection-grid__arrow:where(:dir(rtl))::before {
		content: '←';
	}
	@media (min-width: 1100px) {
		.collection-grid__title {
			display: inline;
		}
		.collection-grid__arrow::before {
			content: '\00a0→';
		}
		.collection-grid__arrow:where(:dir(rtl))::before {
			content: '\00a0←';
		}
	}
	:where(.collection-grid--tone-inverse) .collection-grid__arrow {
		color: inherit;
	}
	.collection-grid__about {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
		max-width: 44ch;
	}
	:where(.collection-grid--tone-campaign) :is(.collection-grid__lead, .collection-grid__about, .collection-grid__arrow) {
		color: color-mix(in srgb, var(--so-color-text) 86%, transparent);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__about {
		color: var(--so-color-on-inverse);
	}

	/* Hover and focus answer on the whole route. Focus rings the picture (or the route, when there is none) in the
	   focus colour, or in the text colour on a dark section, where the focus blue falls under 3:1. */
	.collection-grid__title:where(:focus-visible) {
		outline: none;
	}
	:where(.collection-grid__card:has(.collection-grid__title:focus-visible)) .collection-grid__image {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	.collection-grid__card:where(.collection-grid__card--plain:has(.collection-grid__title:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	:where(.collection-grid--tone-inverse .collection-grid__card:has(.collection-grid__title:focus-visible)) .collection-grid__image,
	.collection-grid__card:where(.collection-grid--tone-inverse .collection-grid__card--plain:has(.collection-grid__title:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	/* A press answers on touch too: the name underlines while the route is held. */
	:where(.collection-grid__title:active) .collection-grid__name {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.collection-grid__card:hover) .collection-grid__name {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
		:where(.collection-grid__card:hover) .collection-grid__arrow {
			color: inherit;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.collection-grid__arrow {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1), inset-inline-start 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.collection-grid__card:hover) .collection-grid__arrow {
			inset-inline-start: 3px;
		}
	}

	/* On a phone each route is a centred row, its picture smaller, so the directory leaves room for what follows it. */
	@media (max-width: 767.98px) {
		.collection-grid__card {
			align-items: center;
			padding-block: var(--so-space-xs);
		}
		.collection-grid__text {
			min-height: 44px;
		}
		.collection-grid__image {
			width: 48px;
		}
	}

	/* Two columns from 768 px, the last of an odd number in the first column at the others' width, so its arrow stays
	   beside its name; rules between rows, a gutter between columns. */
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		.collection-grid__grid:where(.collection-grid__grid--columns-1) {
			grid-template-columns: minmax(0, 1fr);
		}
		.collection-grid__card:where(.collection-grid__card + .collection-grid__card) {
			border-block-start: 0;
		}
		.collection-grid__card:where(:nth-child(n + 3)) {
			border-block-start: 1px solid var(--collection-grid-rule);
		}
		/* Exactly three routes in a three-across directory: one row of three on a tablet too, rather than two with the
		   third alone under them. */
		.collection-grid__grid:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		/* In those narrower columns the arrow follows the name, as it does from 1100 px, rather than keeping a slot. */
		.collection-grid__title:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) *) {
			display: inline;
		}
		.collection-grid__arrow:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) *)::before {
			content: '\00a0→';
		}
		.collection-grid__arrow:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) *):where(:dir(rtl))::before {
			content: '\00a0←';
		}
		.collection-grid__card:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) > :nth-child(3)) {
			border-block-start: 0;
		}
	}
	/* Those three columns are narrow on a tablet: each picture sits above its name, so the name and description keep
	   the column's whole width instead of wrapping a word at a time beside the picture. */
	@media (min-width: 768px) and (max-width: 1099.98px) {
		.collection-grid__card:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) > *) {
			flex-direction: column;
		}
		.collection-grid__text:where(.collection-grid__grid--columns-3:has(> :nth-child(3):last-child) *) {
			min-height: 0;
		}
	}
	@media (min-width: 1100px) {
		.collection-grid__grid:where(.collection-grid__grid--columns-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.collection-grid__grid:where(.collection-grid__grid--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.collection-grid__card:where(:nth-child(n + 3)) {
			border-block-start: 0;
		}
		:where(.collection-grid__grid--columns-2) .collection-grid__card:where(:nth-child(n + 3)),
		:where(.collection-grid__grid--columns-3) .collection-grid__card:where(:nth-child(n + 4)),
		:where(.collection-grid__grid--columns-4) .collection-grid__card:where(:nth-child(n + 5)) {
			border-block-start: 1px solid var(--collection-grid-rule);
		}
	}

	/* The store board: one category to a line, its name at headline size, what is in it in a column of its own and its
	   picture, a product's 4:5, at the end. The only rules on the page's width, so it reads as the shop's directory. */
	.collection-grid:where(.collection-grid--layout-board) {
		padding-block: var(--so-space-2xl) var(--so-space-section);
	}
	.collection-grid__grid:where(.collection-grid--layout-board *) {
		grid-template-columns: minmax(0, 1fr);
		--collection-grid-rule: currentColor;
		border-block-end: 0;
	}
	.collection-grid__card:where(.collection-grid--layout-board *) {
		flex-direction: row-reverse;
		align-items: center;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-md);
		border-block-start: 0;
		border-block-end: 1px solid var(--so-color-border);
	}
	.collection-grid__image:where(.collection-grid--layout-board *) {
		width: 80px;
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-picture, 0px);
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	/* The picture ground stays pale in Cool goods, including on a dark band. A missing picture
	   takes the shop's dark ink on that mat, never the band's pale text. */
	.collection-grid__initial:where(.collection-grid--layout-board *) {
		color: var(--so-color-inverse);
	}
	.collection-grid__text:where(.collection-grid--layout-board *) {
		min-height: 0;
		justify-content: center;
		gap: var(--so-space-xs);
	}
	.collection-grid__title:where(.collection-grid--layout-board *) {
		display: block;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* On a narrow phone a long name in capitals still fits its line. */
	@media (max-width: 479.98px) {
		.collection-grid__card:where(.collection-grid--layout-board *) {
			gap: var(--so-space-md);
		}
		.collection-grid__image:where(.collection-grid--layout-board *) {
			width: 64px;
		}
		.collection-grid__title:where(.collection-grid--layout-board *) {
			font-size: calc(var(--so-text-h1-size) * 0.84);
		}
	}
	.collection-grid__arrow:where(.collection-grid--layout-board *) {
		display: none;
	}
	.collection-grid__about:where(.collection-grid--layout-board *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	@media (min-width: 1024px) {
		.collection-grid__text:where(.collection-grid--layout-board *):where(:has(.collection-grid__about)) {
			display: grid;
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
			align-items: center;
			gap: var(--so-space-2xl);
		}
		.collection-grid__image:where(.collection-grid--layout-board *) {
			width: 104px;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.collection-grid__name:where(.collection-grid--layout-board *) {
			display: inline-block;
			transition: translate 220ms cubic-bezier(0.16, 1, 0.3, 1);
		}
		.collection-grid__name:where(.collection-grid--layout-board .collection-grid__card:hover *):where(:not([aria-current] *)) {
			translate: var(--so-space-sm) 0;
			text-decoration: none;
		}
		.collection-grid__name:where(.collection-grid--layout-board .collection-grid__card:hover *):where(:dir(rtl)):where(:not([aria-current] *)) {
			translate: calc(-1 * var(--so-space-sm)) 0;
		}
	}

	/* Category links: the categories as one wrapping row of names, each a 44 px target, the current one in ink with a
	   2 px rule under it, as the header marks its current item. The row sits close under a collection's title. */
	.collection-grid:where(.collection-grid--layout-links) {
		padding-block: 0 var(--so-space-lg);
	}
	.collection-grid__links {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		row-gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Each item holds its link alone; laid out as a row so the card gap control has a layout to space. */
	.collection-grid__link-item {
		display: flex;
		min-width: 0;
		max-width: 100%;
	}
	.collection-grid__link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
		color: var(--so-color-muted);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		text-decoration: underline 2px transparent;
		text-underline-offset: 0.55em;
		transition: color 150ms ease, text-decoration-color 150ms ease;
	}
	/* The current category is underlined under its own words, so when the links wrap onto two lines on a phone the mark
	   stays with its label rather than falling between the rows. */
	.collection-grid__link:where([aria-current='page']) {
		color: var(--so-color-text);
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		.collection-grid__link:where(:hover) {
			color: var(--so-color-text);
			text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		}
		.collection-grid__link:where([aria-current='page']:hover) {
			text-decoration-color: currentColor;
		}
	}
	.collection-grid__link:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	:where(.collection-grid--tone-campaign) .collection-grid__link {
		color: color-mix(in srgb, var(--so-color-text) 86%, transparent);
	}
	:where(.collection-grid--tone-campaign) .collection-grid__link:where([aria-current='page']) {
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__link {
		color: var(--so-color-on-inverse);
	}
	:where(.collection-grid--tone-plain) .collection-grid__link {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	:where(.collection-grid--tone-plain) .collection-grid__link:where([aria-current='page']) {
		color: inherit;
	}

	/* Category list: one to a line, each a whole row, the current one in full ink with its mark at the line's start. */
	.collection-grid__links:where(.collection-grid--layout-list *) {
		flex-direction: column;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.collection-grid__link-item:where(.collection-grid--layout-list *) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.collection-grid__link:where(.collection-grid--layout-list *) {
		flex: 1;
		min-height: 48px;
	}
	/* On a phone the list would stand between the title and the products, so its names run on in a line instead. */
	@media (max-width: 767.98px) {
		.collection-grid__links:where(.collection-grid--layout-list *) {
			flex-direction: row;
			border-block-start: 0;
		}
		.collection-grid__link-item:where(.collection-grid--layout-list *) {
			border-block-end: 0;
		}
		.collection-grid__link:where(.collection-grid--layout-list *) {
			min-height: 44px;
		}
	}
	.collection-grid:where(.collection-grid--tone-plain) {
		padding: 0;
	}
</style>
