<script>
	/**
	 * A price list ruled across the page. Each category heads a column or
	 * sits beside its rows. A long list can start with links to its categories.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Price list',
		headingLevel = 'h2',
		lead = 'Prices include editing, a private gallery and a licence for personal use. Commercial licensing is quoted with the commission.',
		showIndex = false,
		indexLabel = 'Price categories',
		items,
		so_editing,
		note = 'Prices are in US dollars and exclude travel beyond 40 km.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const prefix = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => ((typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Mains"
	 * and " mains" are one). Items that name none come first, under the section's own heading, so none reads as part of
	 * a category it is not in. An item with no words of its own shows nothing.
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
		return [plain, ...named].filter((g) => g.items.length);
	});
	const categories = $derived(groups.filter((group) => has(group.label)));
	const indexed = $derived(showIndex && categories.length > 1);
	const anchor = (group) => `price-${prefix}-${group.items[0].id}`;
</script>

<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, !so_editing && !hasIntro && !has(groups) && !has(note) && 'menu--empty', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['menu__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(groups)}
			{#if indexed}
				<nav class={['menu__index', so_o?.index]} aria-label={has(indexLabel) ? indexLabel : heading || 'Price categories'}>
					{#each categories as group (group.key)}
						<a class="menu__jump so-link" href={`#${anchor(group)}`}>{group.label}</a>
					{/each}
				</nav>
			{/if}
			<div class={['menu__groups', groups.length === 1 && 'menu__groups--single', so_o?.groups]}>
				{#each groups as group (group.key)}
					<div class={['menu__group', !has(group.label) && 'menu__group--plain', so_o?.group]}>
						{#if has(group.label)}
							<svelte:element this={itemHeading} id={indexed ? anchor(group) : undefined} tabindex={indexed ? -1 : undefined} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						<ul class="menu__items">
							{#each group.items as item (item.id)}
								<li class={['menu__item', so_o?.item]}>
									{#if has(item.name) || has(item.price)}
										<div class="menu__row">
											{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
											{#if has(item.price)}
												<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
												<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>
											{/if}
										</div>
									{/if}
									{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
									{#if has(badges(item.tags))}
										<ul class={['menu__badges', so_o?.badges]}>
											{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
										</ul>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.menu {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--menu-rule: var(--so-color-border);
		--menu-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.menu:where(.menu--tone-inverse) {
		--menu-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--menu-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.menu--empty {
		display: none;
	}
	.menu__inner {
		container: price-list / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.menu__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.menu__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--menu-muted);
	}
	.menu__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.menu__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--menu-muted);
	}
	@container price-list (width >= 40rem) {
		.menu__intro {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.menu__eyebrow,
		.menu__heading {
			grid-column: 1 / 8;
		}
		.menu__lead {
			grid-column: 8 / -1;
			grid-row: 1 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
		/* With no eyebrow the heading is the only row beside it, so the lead ends on the heading's last line. */
		.menu__lead:where(.menu__intro:not(:has(.menu__eyebrow)) *) {
			grid-row: 1;
		}
	}

	.menu__index {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.menu__jump {
		min-width: min(44px, 100%);
		min-height: 44px;
		align-content: center;
		color: inherit;
	}

	/* The groups run on from one another: each group's first hairline is the one that divides it from the last. */
	/* How many of twelve columns a category takes beside its rows on desktop; a tablet gives it one more. */
	.menu__groups {
		--menu-category-split: 3;
		display: flex;
		flex-direction: column;
		border-block-end: 1px solid var(--menu-rule);
	}

	.menu__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-md);
	}
	/* Align the focus ring with the heading on a jump from the index. */
	.menu__category {
		align-self: start;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@container price-list (width < 40rem) {
		:where(.menu__group:first-child) .menu__category {
			margin-block-start: 0;
		}
	}
	/* One ruled column: a hairline above every row. */
	.menu__items {
		container: prices / inline-size;
		display: block;
	}
	.menu__item {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--menu-rule);
	}

	/* The name on the start side and the price on the end edge, on one baseline. */
	.menu__row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	.menu__name {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.menu__price {
		flex: none;
		max-width: 50%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		margin-inline-start: auto;
		text-align: end;
	}
	/* A price set as a phrase can use the line below the name. */
	@container prices (width < 26rem) {
		.menu__row {
			flex-wrap: wrap;
			row-gap: var(--so-space-2xs);
		}
		.menu__name {
			flex: 1 1 min(9em, 100%);
		}
		.menu__price {
			max-width: 100%;
			margin-inline-start: 0;
			text-align: start;
		}
	}
	.menu__description {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--menu-muted);
	}
	/* Badges: plain small words in one line, a middle dot between them. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--menu-muted);
	}
	.menu__badge:where(:not(:first-child))::before {
		content: '\00b7';
		margin-inline-end: var(--so-space-xs);
	}

	.menu__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--menu-muted);
	}

	/* From tablet the category stands at the start beside its rows. */
	@container price-list (width >= 40rem) {
		.menu__group {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.menu__category {
			grid-column: 1 / calc(var(--menu-category-split) + 2);
			margin-block-start: var(--so-space-md);
		}
		.menu__items {
			grid-column: calc(var(--menu-category-split) + 2) / -1;
		}
		:where(.menu__group--plain) .menu__items {
			grid-column: 1 / -1;
		}
	}
	@container price-list (width >= 58rem) {
		.menu__category {
			grid-column: 1 / calc(var(--menu-category-split) + 1);
		}
		.menu__items {
			grid-column: calc(var(--menu-category-split) + 1) / -1;
		}
		:where(.menu__group--plain) .menu__items {
			grid-column: 1 / -1;
		}
	}
	/* Two categories per row, each column closing on its own hairline. */
	@container price-list (width >= 40rem) {
		:where(.menu--layout-columns) .menu__groups {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-2xl);
			border-block-end: none;
		}
		/* One category alone takes the whole measure, as the default layout does, rather than half of it. */
		:where(.menu--layout-columns) .menu__groups:where(.menu__groups--single) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.menu--layout-columns) .menu__group {
			grid-template-columns: minmax(0, 1fr);
			column-gap: 0;
		}
		:where(.menu--layout-columns) .menu__category {
			grid-column: 1;
			margin-block-start: 0;
		}
		:where(.menu--layout-columns) .menu__items {
			grid-column: 1;
			border-block-end: 1px solid var(--menu-rule);
		}
	}

	@media print {
		.menu__index {
			display: none;
		}
		.menu__category {
			break-after: avoid;
		}
		.menu__item {
			break-inside: avoid;
		}
	}
</style>
