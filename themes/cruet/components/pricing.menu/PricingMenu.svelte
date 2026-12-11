<script>
	/**
	 * The menu, set like a printed one. Each course or category is a group: a heading with a short masthead rule under
	 * it, then one reading unit per item (its name with its badges as words, the price on the same line at the end,
	 * the description beneath), parted by dotted hairlines. No dot leaders: the price follows the name and a visitor
	 * reads the dish, not a column of figures. Two or more named categories also get a row of anchor links to them.
	 *
	 * On wide screens the groups are shared between two columns that read down the first and then the second; the split
	 * is made here (by how tall each group is) so no group is cut across a column. A single category of four or more
	 * flows into two columns inside itself instead. On phones everything is one column, in the same order.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Served from 5 pm',
		heading = 'Dinner menu',
		headingLevel = 'h2',
		lead = 'Cooked in small batches and changed with the market. Tell us about any allergy before you order and we will walk you through the plates.',
		items,
		note = '',
		showNav = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** Each category's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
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
	/** How tall a group sets: its heading, and a line for each item and for each description. */
	const height = (g) => (g.label ? 2 : 0) + g.items.reduce((sum, item) => sum + 1.4 + (has(item.description) ? 1 : 0), 0);
	/**
	 * The groups as two columns of whole groups, in order, split where the two come out most even. One group stays
	 * whole in one column (the list then flows into two inside itself).
	 */
	const columns = $derived.by(() => {
		if (groups.length < 2) return [groups];
		const total = groups.reduce((sum, g) => sum + height(g), 0);
		let best = 1;
		let gap = Infinity;
		let first = 0;
		for (let k = 1; k < groups.length; k++) {
			first += height(groups[k - 1]);
			const diff = Math.abs(total - 2 * first);
			if (diff < gap) [best, gap] = [k, diff];
		}
		return [groups.slice(0, best), groups.slice(best)];
	});
	const navGroups = $derived(groups.filter((g) => g.label));
	/** A lone category named as the section is (a "Weekend lunch" list under "Weekend lunch") would only repeat it. */
	const echoes = (group) => groups.length === 1 && words(group.label).toLowerCase() === words(heading).toLowerCase();
	/** The Single layout keeps one list to a reading measure, so a price never sits a page away from its dish. */
	const short = $derived(groups.length === 1 && variant_layout === 'single');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="menu__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if showNav && navGroups.length > 1}
			<nav class={['menu__nav', so_o?.nav]} aria-label="Menu categories">
				{#each navGroups as group (group.anchor)}
					<a class="menu__jump" href={`#${group.anchor}`}>{group.label}</a>
				{/each}
			</nav>
		{/if}
		{#if groups.length}
			<div class={['menu__columns', columns.length === 1 && 'menu__columns--one', short && 'menu__columns--short']}>
				{#each columns as column, c (c)}
					<div class="menu__column">
						{#each column as group (group.key)}
							<div class="menu__group">
								{#if has(group.label) && !echoes(group)}
									<svelte:element this={itemHeading} id={group.anchor} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
								{/if}
								<ul class={['menu__items', variant_layout !== 'single' && groups.length === 1 && group.items.length >= 4 && 'menu__items--flow']} aria-labelledby={has(group.label) && !echoes(group) ? group.anchor : undefined}>
									{#each group.items as item (item.id)}
										<li class={['menu__item', so_o?.item]}>
											<div class="menu__line">
												<div class="menu__title">
													{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
													{#if has(badges(item.tags))}
														<ul class="menu__badges">
															{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
														</ul>
													{/if}
												</div>
												<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
												{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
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
	</div>
</section>

<style>
	.menu {
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.menu) {
		--menu-rule: color-mix(in srgb, currentColor 38%, transparent);
		/* The edge of a control (a category link): the secondary button's, clear of 3:1 on every ground. */
		--menu-edge: color-mix(in srgb, currentColor 62%, transparent);
		--menu-mark: var(--so-color-olive, var(--so-color-muted));
		--menu-quiet: var(--so-color-muted);
		--menu-label: var(--so-color-brand);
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

	/* The section keeps the page's start edge and its width, the same as the masthead rule over it. */
	.menu__inner {
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The section head: eyebrow, title, lead, kept to a reading measure and start aligned. */
	.menu__intro {
		display: grid;
		justify-items: start;
		margin-block-end: var(--so-space-xl);
		padding-block-start: var(--so-space-lg);
		/* The masthead rule: a heavy line over a light one, like the head of a printed menu. */
		border-block-start: 2px solid currentColor;
		background: linear-gradient(var(--menu-rule), var(--menu-rule)) 0 5px / 100% 1px no-repeat;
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
	}

	/* The category links: real anchors, near-square chips that wrap, so a focus ring is never cut off. */
	.menu__nav {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.menu__jump {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		padding-inline: var(--so-space-md);
		border: 1px solid var(--menu-edge);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.2;
		font-weight: var(--so-text-button-weight);
		color: inherit;
		text-decoration: none;
	}
	.menu__jump:where(:active) {
		border-color: currentColor;
		background-color: color-mix(in srgb, currentColor 10%, transparent);
	}
	@media (hover: hover) {
		.menu__jump:where(:hover) {
			border-color: currentColor;
			background-color: color-mix(in srgb, currentColor 7%, transparent);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.menu__jump {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/* The groups: one column, or two of whole groups on wide screens, across the full width of the masthead rule above
	   them, so the menu holds one frame. A single list of four or more flows into two columns to do the same; only the
	   Single layout keeps one reading column. */
	.menu__columns {
		display: grid;
		gap: var(--so-space-2xl);
	}
	.menu__columns--short {
		max-inline-size: var(--so-container-reading);
	}
	.menu__column {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xl);
	}
	@media (min-width: 1024px) {
		:where(.menu--layout-default) .menu__columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: calc(var(--so-space-2xl) + var(--so-space-lg));
		}
	}
	@media (min-width: 768px) {
		:where(.menu--layout-columns) .menu__columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
	}

	/* A single column of groups (one category, or one group of columns inside it) is never split in two. */
	.menu__columns--one {
		grid-template-columns: minmax(0, 1fr);
	}

	/* A category: its heading, and a short masthead rule (a heavy line over a light one) beneath it. */
	.menu__category {
		margin: 0;
		padding-block-end: var(--so-space-md);
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
	}
	.menu__category::after {
		content: '';
		display: block;
		inline-size: var(--so-space-2xl);
		block-size: 5px;
		margin-block-start: var(--so-space-sm);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid currentColor;
	}
	/* The category a link just took the visitor to: its rule takes the label colour. */
	.menu__category:where(:target)::after {
		border-color: var(--menu-label);
	}

	.menu__items {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	@media (min-width: 1024px) {
		.menu__items--flow {
			columns: 2;
			column-gap: calc(var(--so-space-2xl) + var(--so-space-lg));
		}
	}

	/* One item is one reading unit: name and price on a line, the description beneath, a dotted hairline below. */
	.menu__item {
		padding-block: var(--so-space-sm);
		border-block-end: 1px dotted var(--menu-rule);
		break-inside: avoid;
	}
	.menu__item:where(:last-child) {
		border-block-end: 0;
	}
	.menu__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	.menu__title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-sm);
		min-inline-size: 0;
	}
	.menu__name {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	/* The price is the name's size, lighter, set in tabular figures; a long one ("Market price, ask your server") wraps in its own column. */
	.menu__price {
		margin: 0;
		max-inline-size: 9em;
		text-align: end;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-body-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: balance;
	}
	.menu__description {
		margin: var(--so-space-2xs) 0 0;
		max-inline-size: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--menu-quiet);
	}

	/* Badges are words: a small olive mark and the label, outlined, never a colour or an icon alone. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-xs);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.menu__badge {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid var(--menu-rule);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: 1.5;
		font-weight: var(--so-text-small-weight);
		color: var(--menu-quiet);
	}
	.menu__badge::before {
		content: '';
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		background-color: var(--menu-mark);
	}

	/* The note's hairline runs the menu's width; its words keep a reading measure. */
	.menu__note {
		margin: var(--so-space-2xl) 0 0;
		padding-inline-end: max(0px, 100% - 38em);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dotted var(--menu-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--menu-quiet);
	}
</style>
