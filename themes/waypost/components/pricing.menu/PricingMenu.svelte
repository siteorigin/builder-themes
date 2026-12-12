<script>
	/**
	 * A ruled price list: the items grouped under their category (experiences, dining, extras), each group a strong
	 * rule with its heading in a rail at the start and its rows beside it. A row is the item's name and short description
	 * at the start, its price at the end in the display face, and its badges as small labels set apart by space. With
	 * Two columns the categories head their rows from above and the rows run in two columns.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Extras and experiences',
		headingLevel = 'h2',
		lead = 'Illustrative prices for things guests add to a stay at Alder House.',
		items,
		note = 'Prices are illustrative and may change.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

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
		return [plain, ...named].filter((g) => g.items.length);
	});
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
		{#each groups as group (group.key)}
			<div class={['menu__group', !has(group.label) && 'menu__group--plain', so_o?.group]}>
				{#if has(group.label)}
					<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
				{/if}
				<ul class={['menu__items', variant_layout === 'columns' && so_o?.items]}>
					{#each group.items as item (item.id)}
						<li class={['menu__item', so_o?.item]}>
							{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
							<!-- A price reads in its own direction, so "£12–£15" never runs backwards in right-to-left text. -->
							{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
							{#if has(badges(item.tags))}
								<ul class="menu__badges">
									{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--menu-rule: var(--so-color-border);
		--menu-strong: var(--so-color-text);
		--menu-muted: var(--so-color-muted);
		--menu-accent: var(--so-color-brand);
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
		--menu-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.menu:where(.menu--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--menu-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--menu-strong: var(--so-color-on-inverse);
		--menu-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--menu-accent: var(--so-color-accent);
	}

	.menu__inner {
		--menu-category-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.menu__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.menu__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--menu-accent);
	}
	.menu__heading {
		max-width: 24ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.menu__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--menu-muted);
	}

	/* A group: its heading over a strong rule, its rows below, a hairline under each. */
	.menu__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.menu__category {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.menu__items {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--menu-strong);
	}
	.menu__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(45%);
		grid-template-areas: 'name price' 'description description' 'badges badges';
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
		align-items: baseline;
		align-content: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--menu-rule);
	}
	.menu__name {
		grid-area: name;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.menu__price {
		grid-area: price;
		text-align: end;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.menu__description {
		grid-area: description;
		max-width: 36em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--menu-muted);
	}
	/* Badges: small text labels, never boxes or pills. */
	.menu__badges {
		grid-area: badges;
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--menu-muted);
	}
	.menu__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--menu-muted);
	}

	:where(.menu--layout-columns) .menu__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	@media (min-width: 768px) {
		/* Two columns: the rows in two columns under the heading, each ruled across the top. */
		:where(.menu--layout-columns) .menu__items {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.menu--layout-columns) .menu__item:where(:nth-child(-n + 2)) {
			border-block-start: 1px solid var(--menu-strong);
		}
	}
	@media (min-width: 1024px) {
		/* Categories beside: the heading in a rail at the start, the rows in the wide column. */
		:where(.menu--layout-default) .menu__group {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-2xl)) * var(--menu-category-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.menu--layout-default) .menu__category {
			padding-block-start: var(--so-space-md);
		}
		:where(.menu--layout-default) .menu__items {
			grid-column: 2;
		}
	}
</style>
