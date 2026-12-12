<script>
	/**
	 * The menu, set like a printed one. Under the menu's own masthead (eyebrow, title, lead, the double rule) comes a
	 * line of course links, each marked with a small olive diamond between two dotted hairlines, like the contents of a
	 * printed menu. Each course is a group: its name with a hairline running on to the end of the column, then one
	 * reading unit per dish (its name and the price at the end of the same line, its badges as quiet words beneath, the
	 * description after), each closed by a dotted hairline. No dot leaders: the price follows the name and a visitor
	 * reads the dish, not a column of figures.
	 *
	 * How the courses are composed depends on the layout and on how much there is to read:
	 * - Default and Columns: two columns of whole courses on wide screens (from 1024 or 768 px), split here by how tall
	 *   each course sets so no course is cut across a column; a single course of six or more dishes flows into two
	 *   columns under its one heading. A short menu (fewer than six dishes), or one whose most even split would leave a
	 *   column less than half as tall as the other, stays one column at a reading measure.
	 * - Single: one column at a reading measure, whatever its length.
	 * - Set menu: one centred column, the course names between two hairlines and the dishes parted by short dotted
	 *   rules, as a set or sample menu is printed.
	 * - Excerpt: a few dishes from a longer menu, as a home page shows them. One column at a reading measure, the links
	 *   to the full menus straight under the masthead (where the course links would be), and the optional plate picture
	 *   on a paper mat beside the dishes from desktop up (after them on a phone). With no picture the whole excerpt,
	 *   masthead included, is one card-width column centred on the page, so no half of the band is left empty.
	 * On phones everything is one column, in the same order.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field. A menu with no heading of its own gives its course names the heading level it was set to, so the
	 * outline skips no level under the page's title. Up to two optional links close the menu under its note, such as to
	 * the full menus page when one sample is set on another page (in an excerpt they come first, under the masthead).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Served from 5 pm',
		heading = 'Dinner menu',
		headingLevel = 'h2',
		lead = 'Cooked in small batches and changed with the market.',
		items,
		note = 'Please tell your server about any allergy before you order. Prices include tax; we add no service charge.',
		linkLabel = '',
		link = { type: 'none', target: '' },
		secondaryLinkLabel = '',
		secondaryLink = { type: 'none', target: '' },
		image = { assetId: null, alt: '' },
		showNav = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** The heading level the menu was given, as a number from 1 to 6. */
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	/** Course names sit one level below the menu's heading (Heading 6 at most), or at its level when it has none. */
	const courseHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	/** A price in words rather than figures ("Market price"), or a long one, goes under the name on a phone. */
	const worded = (price) => has(price) && (String(price).trim().length > 12 || !/\p{N}/u.test(String(price)));
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Mains"
	 * and " mains" are one). Items that name none come first. An item with no words of its own shows nothing.
	 */
	const groups = $derived.by(() => {
		const named = [];
		const plain = { key: '', label: '', items: [] };
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(item?.name) && !has(item?.price) && !has(item?.description) && !has(badges(item?.tags))) continue;
			const label = words(item.category);
			const key = label.toLowerCase();
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length).map((g, i) => ({ ...g, anchor: g.label ? `${uid}-c${i}` : '' }));
	});
	const count = $derived(groups.reduce((sum, g) => sum + g.items.length, 0));
	/** Whether the layout may set the menu in two columns at all: a set menu and the Single layout never do. */
	const split = $derived(variant_layout === 'default' || variant_layout === 'columns');
	/** Fewer dishes than this read better as one column than as two short ones. */
	const SHORT = 6;
	/** How tall an item sets, in lines: its name (a long one wraps), its badges and its description. */
	const lines = (item) =>
		1.6 + (words(item.name).length > 32 ? 1 : 0) + (has(badges(item.tags)) ? 0.8 : 0) + Math.ceil(words(item.description).length / 58);
	/** How tall a course sets: its heading and its items. */
	const height = (g) => (g.label ? 2.2 : 0) + g.items.reduce((sum, item) => sum + lines(item), 0);
	/**
	 * The courses as two columns of whole courses, in order, split where the two come out most even; one column when
	 * the layout keeps one, when there is one course, when the menu is short, or when even the most even split would
	 * leave one column less than half as tall as the other (a long course beside a short one reads better in one).
	 */
	const columns = $derived.by(() => {
		if (!split || groups.length < 2 || count < SHORT) return [groups];
		const total = groups.reduce((sum, g) => sum + height(g), 0);
		let best = 1;
		let gap = Infinity;
		let first = 0;
		for (let k = 1; k < groups.length; k++) {
			first += height(groups[k - 1]);
			const diff = Math.abs(total - 2 * first);
			if (diff < gap) [best, gap] = [k, diff];
		}
		const shorter = (total - gap) / 2;
		const longer = (total + gap) / 2;
		return shorter < longer / 2 ? [groups] : [groups.slice(0, best), groups.slice(best)];
	});
	/** One long course flows into two columns inside itself, under its one heading. */
	const flows = $derived(split && groups.length === 1 && count >= SHORT);
	const navGroups = $derived(groups.filter((g) => g.label));
	/** A lone category named as the section is (a "Weekend lunch" list under "Weekend lunch") would only repeat it. */
	const echoes = (group) => groups.length === 1 && words(group.label).toLowerCase() === words(heading).toLowerCase();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The links out, each shown only with both its label and its destination. */
	const routes = $derived(
		[
			{ key: 'linkLabel', label: linkLabel, link },
			{ key: 'secondaryLinkLabel', label: secondaryLinkLabel, link: secondaryLink }
		].filter((route) => has(route.label) && has(route.link))
	);
	const excerpt = $derived(variant_layout === 'excerpt');
	/** The plate picture belongs to an excerpt; the full menu layouts are the dishes alone. */
	const pictured = $derived(excerpt && has(image));
	/** A full menu that comes out as one column of dishes is set as a card, centred at the dishes' measure (cardShape). */
	const card = $derived(!excerpt && variant_layout !== 'set' && columns.length === 1 && !flows);
</script>

{#snippet routeLinks()}
	{#if routes.length}
		<ul class={['menu__routes', so_o?.links]} role="list">
			{#each routes as route (route.key)}
				<li class="menu__route"><SoLink data-so-text={so_text?.(route.key)} link={route.link} appearance="text" class="menu__link">{route.label}</SoLink></li>
			{/each}
		</ul>
	{/if}
{/snippet}

{#snippet dishes()}
	{#if groups.length}
		<div class={['menu__columns', columns.length === 2 && 'menu__columns--two', flows && 'menu__columns--flow']}>
			{#each columns as column, c (c)}
				<div class="menu__column">
					{#each column as group (group.key)}
						<div class="menu__group">
							{#if has(group.label) && !echoes(group)}
								<svelte:element this={courseHeading} id={group.anchor} class={['menu__category', so_o?.category]}><span class="menu__course">{group.label}</span></svelte:element>
							{/if}
							<ul class={['menu__items', flows && 'menu__items--flow']} role="list" aria-labelledby={has(group.label) && !echoes(group) ? group.anchor : undefined}>
								{#each group.items as item (item.id)}
									<li class={['menu__item', so_o?.item]}>
										<!-- The name and its price, read as one pair before anything else about the dish; its badges under the name. -->
										<div class={['menu__line', has(item.price) && 'menu__line--priced', worded(item.price) && 'menu__line--worded']}>
											{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
											<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
											{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
											{#if has(badges(item.tags))}
												<ul class="menu__badges" role="list">
													{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
												</ul>
											{/if}
										</div>
										{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
	{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
{/snippet}

<!-- A menu with no dishes, note or links has nothing to show a visitor, so it is left out (kept in the editor). -->
{#if count > 0 || has(note) || routes.length > 0 || so_editing}
	<section
		class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, excerpt && (pictured ? 'menu--pictured' : 'menu--bare'), card && 'menu--card', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['menu__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['menu__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="menu__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} id={`${uid}-h`} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if excerpt}{@render routeLinks()}{/if}
			{#if showNav && !excerpt && navGroups.length > 1}
				<!-- The links are named by the menu's own heading, in its language; a menu with none falls back to plain words. -->
				<nav class={['menu__nav', so_o?.nav]} aria-labelledby={has(heading) ? `${uid}-h` : undefined} aria-label={has(heading) ? undefined : 'Menu categories'}>
					<ul class="menu__index" role="list">
						{#each navGroups as group (group.anchor)}
							<li class="menu__entry"><a class="menu__jump" href={`#${group.anchor}`}>{group.label}</a></li>
						{/each}
					</ul>
				</nav>
			{/if}
			{#if pictured}
				<div class={['menu__body', so_o?.body]}>{@render dishes()}</div>
			{:else}
				{@render dishes()}
			{/if}
			{#if !excerpt}{@render routeLinks()}{/if}
			{#if pictured}
				<figure class={['menu__figure', so_o?.figure]}>
					<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 40vw, 100vw" class={['menu__image', so_o?.media]} />
				</figure>
			{/if}
		</div>
	</section>
{/if}

<style>
	.menu {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.menu) {
		--menu-rule: color-mix(in srgb, currentColor 38%, transparent);
		/* A link's underline is a sign that it is one, so it clears 3:1 on every ground, unlike the decorative rules. */
		--menu-link: color-mix(in srgb, currentColor 60%, transparent);
		/* One column of dishes keeps to this measure, so no price sits far from its dish. */
		--menu-measure: min(var(--so-container-reading), 40rem);
		--menu-mark: var(--so-color-olive, var(--so-color-muted));
		--menu-quiet: var(--so-color-muted);
		--menu-label: var(--so-color-brand);
		--menu-gap: var(--so-space-xl);
		/* The space after the masthead and after the course links: tighter on phones, so the first dish comes sooner. */
		--menu-lead-gap: var(--so-space-lg);
		--menu-index-gap: var(--so-space-sm);
	}
	:where(.menu--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.menu--tone-inverse) {
		--menu-mark: var(--so-color-accent);
		--menu-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--menu-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	@media (min-width: 768px) {
		:where(.menu) {
			--menu-gap: var(--so-space-2xl);
			--menu-lead-gap: var(--so-space-xl);
		}
	}

	/* The section keeps the page's start edge and its width, the same as the masthead rule over it. */
	.menu__inner {
		--menu-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The menu's masthead: eyebrow, title, lead, kept to a reading measure and start aligned, under the double rule. */
	.menu__intro {
		display: grid;
		justify-items: start;
		margin-block-end: var(--menu-lead-gap);
		padding-block-start: var(--so-space-lg);
		/* The masthead rule: a heavy line over a light one, like the head of a printed menu. */
		border-block-start: 2px solid currentColor;
		background: linear-gradient(var(--menu-rule), var(--menu-rule)) 0 3px / 100% 1px no-repeat;
	}
	.menu__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--menu-label);
	}
	.menu__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		max-inline-size: 22em;
	}
	.menu__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--menu-quiet);
		text-wrap: pretty;
	}

	/* The course links: a line of contents between two dotted hairlines, each course marked with an olive diamond and
	   underlined as the link it is. Each target (the diamond with it) is at least 44 px square; a list too long for one
	   line wraps into balanced lines, as a line of text does, rather than leaving one link alone. */
	.menu__nav {
		margin-block-end: var(--menu-lead-gap);
		border-block: 1px dotted var(--menu-rule);
	}
	.menu__index {
		list-style: none;
		margin: 0;
		padding: 0;
		text-wrap: balance;
	}
	/* The space after each link (and, in a centred set menu, half of it either side, so the line centres true). Tight
	   on phones, so a few short courses keep to one line. */
	.menu__entry {
		display: inline-flex;
		margin-inline-end: var(--menu-index-gap);
	}
	.menu__jump {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		min-inline-size: 44px;
		/* A course name that wraps keeps clear of the dotted rules above and below the links. */
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		font-weight: var(--so-text-button-weight);
		color: inherit;
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: var(--menu-link);
		text-underline-offset: 0.3em;
	}
	.menu__jump::before {
		content: '';
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		rotate: 45deg;
		background-color: var(--menu-mark);
	}
	@media (min-width: 768px) {
		:where(.menu) {
			--menu-index-gap: var(--so-space-lg);
		}
	}
	.menu__jump:where(:active) {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		.menu__jump:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.menu__jump {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/* The courses: one column, or two of whole courses across the full width of the masthead rule, so the menu holds
	   one frame. A short menu, or the Single layout, keeps one column to a reading measure. */
	.menu__columns {
		display: grid;
		gap: var(--menu-gap);
		max-inline-size: var(--menu-measure);
	}
	.menu__column {
		display: grid;
		align-content: start;
		gap: var(--menu-gap);
	}
	/* On a tablet two columns' worth of dishes stack, as wide as the masthead rule over them. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.menu--layout-default) .menu__columns:where(.menu__columns--two, .menu__columns--flow) {
			max-inline-size: none;
		}
	}
	@media (min-width: 1024px) {
		:where(.menu--layout-default) .menu__columns:where(.menu__columns--two, .menu__columns--flow) {
			max-inline-size: none;
		}
		/* Under two columns the note keeps within the first. */
		:where(.menu--layout-default .menu__columns--two, .menu--layout-default .menu__columns--flow) ~ .menu__note {
			--menu-note: min(34em, (100% - var(--so-space-2xl) - var(--so-space-lg)) / 2);
		}
		:where(.menu--layout-default) .menu__columns--two {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: calc(var(--so-space-2xl) + var(--so-space-lg));
		}
	}
	@media (min-width: 768px) {
		:where(.menu--layout-columns) .menu__columns:where(.menu__columns--two, .menu__columns--flow) {
			max-inline-size: none;
		}
		:where(.menu--layout-columns .menu__columns--two, .menu--layout-columns .menu__columns--flow) ~ .menu__note {
			--menu-note: min(34em, (100% - var(--so-space-2xl)) / 2);
		}
		:where(.menu--layout-columns) .menu__columns--two {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
	}

	/* A course: its name in the menu's category style, with a hairline that runs on to the end of the column, level
	   with the middle of its last line (a long name wraps above it). The course a link just took the visitor to draws
	   that hairline heavier, so the arrival shows without colour. */
	.menu__category {
		display: flex;
		align-items: last baseline;
		gap: var(--so-space-md);
		margin: 0 0 var(--so-space-2xs);
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
	}
	/* A long name wraps within a measure, and the hairline beside it keeps a length that reads as a rule, never a dash. */
	.menu__course {
		max-inline-size: 24em;
	}
	/* Where the name and a rule's least length do not share the line (a long name in a phone's column), the name keeps
	   the line and its rule runs under it, the column's width. A set menu keeps its rules either side. */
	:where(.menu:not(.menu--layout-set)) .menu__category {
		flex-wrap: wrap;
		row-gap: var(--so-space-2xs);
	}
	.menu__category::before,
	.menu__category::after {
		content: '';
		flex: 1 1 3em;
		min-inline-size: 3em;
		margin-block-end: 0.32em;
		border-block-start: 1px solid var(--menu-rule);
	}
	.menu__category::before {
		display: none;
	}
	.menu__category:where(:target)::before,
	.menu__category:where(:target)::after {
		border-block-start: 2px solid currentColor;
	}

	.menu__items {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	@media (min-width: 1024px) {
		:where(.menu--layout-default) .menu__items--flow {
			columns: 2;
			column-gap: calc(var(--so-space-2xl) + var(--so-space-lg));
		}
	}
	@media (min-width: 768px) {
		:where(.menu--layout-columns) .menu__items--flow {
			columns: 2;
			column-gap: var(--so-space-2xl);
		}
	}

	/* One item is one reading unit, closed by a dotted hairline: the name and the price on a line, the badges and the
	   description beneath. */
	.menu__item {
		padding-block: var(--so-space-sm);
		border-block-end: 1px dotted var(--menu-rule);
		break-inside: avoid;
	}
	/* The price takes at most two fifths of the row it is in, whatever the column's width, so the dish keeps the rest. */
	.menu__line--priced {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(40%);
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	/* In a priced row, a price that wraps ("Market price, ask your server") takes its lines beside the badges, not
	   above them. (A price is only ever in a priced row; outside a grid the badges' column means nothing.) */
	.menu__price {
		grid-row: span 2;
		grid-column: 2;
	}
	.menu__badges {
		grid-column: 1;
	}
	.menu__name {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	/* The price is the name's size, lighter, set in tabular figures; a long one ("Market price, ask your server") wraps
	   in its own cell. */
	.menu__price {
		margin: 0;
		text-align: end;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-body-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: balance;
	}
	/* On a phone a price in words ("Market price, ask your server") goes under the dish's name rather than beside it,
	   so the name keeps the row; a price in figures keeps its place at the end. */
	@media (max-width: 30rem) {
		.menu__line--priced:where(.menu:not(.menu--layout-set) .menu__line--worded) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.menu:not(.menu--layout-set) .menu__line--worded) .menu__price {
			grid-row: auto;
			grid-column: 1;
			margin-block-start: 2px;
			text-align: start;
			font-family: var(--so-text-body-family);
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
	}
	.menu__description {
		margin: var(--so-space-2xs) 0 0;
		max-inline-size: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--menu-quiet);
		text-wrap: pretty;
	}

	/* Badges are words, set quietly under the dish's name and price, each after a small olive diamond: never a box, a
	   colour or an icon alone. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
		list-style: none;
		margin: var(--so-space-2xs) 0 0;
		padding: 0;
	}
	.menu__badge {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--menu-quiet);
	}
	.menu__badge::before {
		content: '';
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		rotate: 45deg;
		background-color: var(--menu-mark);
	}

	/* The note closes the menu under its last hairline; its words keep a reading measure. */
	.menu__note {
		margin: var(--so-space-lg) 0 0;
		max-inline-size: var(--menu-note, 34em);
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--menu-quiet);
	}

	/* The links out close the menu, a step under the note, at the menu's start edge (centred in a set menu): a line of
	   text links, each target at least 44 px tall. */
	.menu__routes {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xl);
		list-style: none;
		margin: var(--so-space-md) 0 0;
		padding: 0;
	}
	/* Each link a 44 px target with its words centred in it, between the dotted rules in the excerpt. */
	:where(.menu__routes) :global(.menu__link) {
		min-block-size: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
	}

	/* The set menu: one centred column, as a set or sample menu is printed. The masthead centres over it, each course
	   name sits between two hairlines, a dish's price (if it has one) follows its name on the same line, and the
	   dishes of a course are parted by a short dotted rule. */
	:where(.menu--layout-set) .menu__intro {
		justify-items: center;
		text-align: center;
	}
	:where(.menu--layout-set) {
		--menu-gap: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		:where(.menu--layout-set) {
			--menu-gap: var(--so-space-xl);
		}
	}
	:where(.menu--layout-set) .menu__index {
		text-align: center;
	}
	:where(.menu--layout-set) .menu__entry {
		margin-inline: calc(var(--menu-index-gap) / 2);
	}
	:where(.menu--layout-set) .menu__columns {
		max-inline-size: 36rem;
		margin-inline: auto;
		text-align: center;
	}
	:where(.menu--layout-set) .menu__category {
		margin-block-end: var(--so-space-xs);
	}
	:where(.menu--layout-set) .menu__category::before {
		display: block;
	}
	/* On a phone a set menu's rules either side shorten to a mark, so a course name of a few words keeps its line. */
	@media (max-width: 30rem) {
		:where(.menu--layout-set) .menu__category {
			gap: var(--so-space-sm);
		}
		:where(.menu--layout-set) .menu__category::before,
		:where(.menu--layout-set) .menu__category::after {
			flex-basis: 1.25em;
			min-inline-size: 1.25em;
		}
	}
	:where(.menu--layout-set) .menu__item {
		padding-block: var(--so-space-sm);
		border-block-end: 0;
	}
	:where(.menu--layout-set) .menu__item:where(:not(:first-child))::before {
		content: '';
		display: block;
		inline-size: var(--so-space-2xl);
		margin: 0 auto var(--so-space-md);
		border-block-start: 1px dotted var(--menu-rule);
	}
	/* A priced dish in a set menu is one centred line of text: the name, then its price after it on the same baseline. */
	:where(.menu--layout-set) .menu__line--priced {
		display: block;
		text-wrap: balance;
	}
	:where(.menu--layout-set) .menu__name {
		display: inline;
	}
	/* The price is one unit: a short one stays with the name, a long phrase ("Market price, ask your server") moves to
	   a line of its own and wraps there, never split between the dish's line and the next. */
	:where(.menu--layout-set) .menu__price {
		display: inline-block;
		margin-inline-start: 0.5em;
		text-align: center;
	}
	:where(.menu--layout-set) .menu__badges {
		justify-content: center;
	}
	:where(.menu--layout-set) .menu__description {
		margin-inline: auto;
	}
	:where(.menu--layout-set) .menu__note {
		margin-inline: auto;
		margin-block-start: var(--menu-gap);
		text-align: center;
	}
	:where(.menu--layout-set) .menu__routes {
		justify-content: center;
	}

	/* The excerpt: the links to the full menus sit under the masthead, between the dotted hairlines the course links
	   would have, and the dishes keep one column at the reading measure. */
	:where(.menu--layout-excerpt) .menu__routes {
		margin: 0 0 var(--menu-lead-gap);
		border-block: 1px dotted var(--menu-rule);
	}
	/* With no picture, the whole excerpt is one card-width column, centred: the masthead rule, the links and the dishes
	   share one measure, so the band holds a menu card rather than a list with an empty half beside it. */
	:where(.menu--bare) .menu__inner {
		max-inline-size: calc(var(--menu-measure) + 2 * var(--so-container-gutter));
	}
	/* A full menu of one column (a short menu, one course, or the Single layout) is set the same way, as a card: the
	   masthead rule ends where the dishes do, rather than running on over an empty half of the band. */
	:where(.menu--card) .menu__inner {
		max-inline-size: calc(var(--menu-measure) + 2 * var(--so-container-gutter));
	}
	/* Below desktop a pictured excerpt stacks its plate under the dishes, so it is the same card: rule, links, dishes
	   and plate on one measure. */
	@media (max-width: 1023.98px) {
		:where(.menu--pictured) .menu__inner {
			max-inline-size: calc(var(--menu-measure) + 2 * var(--so-container-gutter));
		}
	}
	/* The plate: a 4:3 picture on a paper mat, after the dishes below desktop and as wide as they are, so a tablet's
	   band has no empty half beside it. */
	.menu__figure {
		max-inline-size: var(--menu-measure);
		margin: var(--menu-gap) 0 0;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.menu--tone-inverse) .menu__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.menu__figure) :global(.menu__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		outline: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		outline-offset: -1px;
	}
	/* Where a centred card would stand only a step in from the page's edge (a small tablet), it runs the container
	   instead, its dishes and plate as wide as its rule, so its start lines up with the sections around it. */
	@media (max-width: 51.99rem) {
		:where(.menu--bare, .menu--card, .menu--pictured) .menu__inner {
			max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		}
		:where(.menu--bare, .menu--card, .menu--pictured) :is(.menu__columns, .menu__figure) {
			max-inline-size: none;
		}
	}
	/* From desktop up the plate sits beside the dishes, from the links down, level with the first course. */
	@media (min-width: 1024px) {
		:where(.menu--pictured) .menu__inner {
			--menu-gutter: calc(var(--so-space-2xl) + var(--so-space-lg));
			grid-template-columns: calc((100% - var(--menu-gutter)) * var(--menu-split) / 10) minmax(0, 1fr);
			grid-template-areas: 'intro intro' 'routes routes' 'body figure';
			column-gap: var(--menu-gutter);
			align-items: start;
		}
		:where(.menu--pictured) .menu__intro {
			grid-area: intro;
		}
		:where(.menu--pictured) .menu__routes {
			grid-area: routes;
		}
		:where(.menu--pictured) .menu__body {
			grid-area: body;
			min-inline-size: 0;
		}
		/* The plate keeps its own 4:3, level with the first course; on a long list it stays in view beside the dishes
		   as they scroll past, below the site header. */
		:where(.menu--pictured) .menu__figure {
			grid-area: figure;
			max-inline-size: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			margin: 0;
		}
	}
</style>
