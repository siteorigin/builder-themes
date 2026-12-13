<script>
	/** A ruled price list. Services can link to the full job, with each group always visible or opened by its name. */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Plumbing',
		heading = 'Common jobs',
		headingLevel = 'h2',
		lead = 'These starting prices cover the visit and labour. We quote for parts before fitting them.',
		items,
		leaders = true,
		openFirst = true,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each category's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => ((typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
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
	const firstCategory = $derived(groups.find((group) => has(group.label)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Digits and currency signs have no strong direction. Keep a range in the order it was entered.
	const numeric = (value) => /\p{Nd}/u.test(value) && !/\p{L}/u.test(value);
</script>

{#snippet rows(group)}
	<ul class="menu__items">
		{#each group.items as item (item.id)}
			<li class={['menu__item', so_o?.item]}>
				{#if has(item.name)}
					<p class={['menu__name', so_o?.name]}>
						{#if has(item.link?.href)}
							<SoLink link={item.link} data-so-text={so_text?.('items.name', item.id)} appearance="plain" class="menu__link">{item.name}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>
						{/if}
					</p>
				{/if}
				<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
				{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{#if numeric(item.price)}<bdo dir="ltr">{item.price}</bdo>{:else}{item.price}{/if}</bdi></p>{/if}
				{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
				{#if has(badges(item.tags))}
					<ul class="menu__badges">
						{#each badges(item.tags) as badge, i (i)}<li class={['menu__badge', so_o?.badge]}><bdi>{badge}</bdi></li>{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

{#if has(groups) || so_editing}
<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, !leaders && 'menu--plain', so_o?.root, className]}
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
		<div class="menu__groups">
			{#each groups as group (group.key)}
				{#if variant_layout === 'groups' && has(group.label)}
					<details class="menu__fold" open={so_editing || (openFirst && firstCategory === group)}>
						<summary class="menu__toggle">
							<span class={['menu__category', so_o?.category]}>{group.label}</span>
						</summary>
						{@render rows(group)}
					</details>
				{:else}
					<div class="menu__group">
						{#if has(group.label)}
							<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						{@render rows(group)}
					</div>
				{/if}
			{/each}
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's price list: a service menu as ruled rows. Each row is a hairline, the service name, a dotted leader and
	 * the price at the end edge, then one line about it and any badges. Categories sit beside their rows from 1024 px
	 * (or above them, in two columns of rows with the Two columns layout). The owner writes every price.
	 */
	:where(.menu--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.menu--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.menu--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.menu { --menu-rule: var(--so-color-border); padding-block: var(--so-space-section); overflow-wrap: anywhere; container: prices / inline-size; align-content: center; }
	.menu--tone-inverse { --menu-rule: color-mix(in srgb, currentColor 24%, transparent); }
	.menu__inner {
		--menu-category-split: 2;
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.menu__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 40rem; min-width: 0; }
	.menu__eyebrow, .menu__category {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.menu__eyebrow::before, .menu__category::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.menu__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.menu__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.menu__lead { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.menu--tone-inverse) .menu__lead { color: color-mix(in srgb, currentColor 84%, transparent); }

	.menu__groups { display: grid; gap: inherit; min-width: 0; }
	:where(.menu--layout-groups) .menu__groups { gap: 0; }
	:where(.menu--layout-groups) .menu__group:where(:has(+ .menu__fold)) { margin-block-end: var(--so-space-lg); }
	.menu__group { display: grid; align-content: start; gap: var(--so-space-md); min-width: 0; }
	.menu__category { align-self: start; padding-block-start: var(--so-space-md); }
	.menu__items { margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--menu-rule); min-width: 0; }
	.menu__item {
		--menu-space: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(44%);
		align-items: baseline;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-2xs);
		padding-block: calc(var(--so-space-md) * var(--menu-space) / 100);
		border-block-start: 1px solid var(--menu-rule);
	}
	/* The name runs on into a dotted leader that ends at the price. */
	.menu__name {
		display: flex;
		align-items: flex-end;
		grid-column: 1;
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	.menu__name::after {
		content: '';
		/* No minimum: a name that wraps to the row's width leaves no stub of dots under the price. */
		flex: 1 0 0;
		margin-inline: var(--so-space-xs) 0;
		margin-block-end: 0.35em;
		border-block-end: 2px dotted color-mix(in srgb, currentColor 38%, transparent);
	}
	/* A service with no price has no leader to it. */
	:where(.menu--plain, .menu__item:not(:has(.menu__price))) .menu__name::after { display: none; }
	.menu__price {
		min-width: 0;
		grid-column: 2;
		grid-row: 1;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
		text-align: end;
	}
	.menu__description { grid-column: 1 / -1; max-width: 40em; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.menu--tone-inverse) .menu__description { color: color-mix(in srgb, currentColor 78%, transparent); }
	.menu__badges { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: var(--so-space-2xs) var(--so-space-xs); margin: 0; padding: 0; list-style: none; }
	.menu__badge {
		max-width: 100%;
		padding: 0.1em var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.menu__note { max-width: 40em; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.menu--tone-inverse) .menu__note { color: color-mix(in srgb, currentColor 78%, transparent); }

	@container prices (min-width: 768px) {
		:where(.menu--layout-columns) .menu__items { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); border-block-end: 0; }
		:where(.menu--layout-columns) .menu__item { border-block-end: 0; }
		/* The last row of each column closes the list. */
		:where(.menu--layout-columns) .menu__item:where(:nth-last-child(-n + 2)) { border-block-end: 1px solid var(--menu-rule); }
	}
	@container prices (min-width: 1024px) {
		:where(.menu:not(.menu--layout-columns)) .menu__group {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		/* With no price the badges take its place at the end edge. */
		.menu__badges:where(.menu:not(.menu--layout-columns) .menu__item:not(:has(.menu__price)) *) { grid-column: 2; grid-row: 1; justify-content: end; }
		.menu__name:where(.menu:not(.menu--layout-columns) *) { font-size: calc(var(--so-text-body-size) * 1.2); }
		:where(.menu:not(.menu--layout-columns)) .menu__category { grid-column: 1 / span var(--menu-category-split); }
		:where(.menu:not(.menu--layout-columns)) .menu__items { grid-column: calc(var(--menu-category-split) + 1) / -1; }
		:where(.menu:not(.menu--layout-columns)) .menu__items:where(:only-child) { grid-column: 1 / span 9; }
		/* Beside named groups, the items with no group of their own start on the same line as the others, so the list
		   keeps one start edge. */
		:where(.menu:not(.menu--layout-columns) .menu__inner:has(.menu__category)) .menu__items:where(:only-child) { grid-column: calc(var(--menu-category-split) + 1) / -1; }
	}
	/* The linked job name owns a full-height hit area. Dots sit on the same baseline as plain names. */
	:where(.menu__name) :global(.menu__link) { min-width: 0; min-height: 44px; align-content: center; margin-block: max(-0.4em, (1lh - 44px) / 2); text-decoration: underline; text-underline-offset: 0.2em; }
	.menu__fold { border-block-start: 1px solid var(--menu-rule); }
	.menu__fold:where(:last-of-type) { border-block-end: 1px solid var(--menu-rule); }
	:where(.menu__fold) .menu__items { border-block-end: 0; }
	.menu__toggle { display: flex; align-items: center; justify-content: space-between; gap: var(--so-space-md); min-height: 48px; padding-block: var(--so-space-md); }
	:where(.menu__toggle) .menu__category { padding: 0; align-self: center; }
	.menu__toggle::after { content: ''; flex: none; width: 0.6em; height: 0.6em; margin-inline-end: var(--so-space-xs); border-inline-end: 2px solid; border-block-end: 2px solid; rotate: 45deg; }
	.menu__toggle:where(:dir(rtl))::after { rotate: -45deg; }
	:where(.menu__fold[open]) .menu__toggle::after { rotate: 225deg; }
	:where(.menu__fold[open]) .menu__toggle:where(:dir(rtl))::after { rotate: 135deg; }
	@media print { .menu__toggle::after { display: none; } }
	@media (forced-colors: active) { .menu__eyebrow::before, .menu__category::before { background: Highlight; } }
</style>
