<script>
	/**
	 * Menu / price list, plain: an eyebrow, a heading and supporting copy, then the items grouped under their course or
	 * category, each with its name, its price, a short description and badges, and a note after them. Its options (tone,
	 * and the categories beside their items or in columns) are modifier classes for the theme to design. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Prices',
		headingLevel = 'h2',
		lead = 'A sentence on how prices are set and what they include.',
		items,
		priceStyle = 'default',
		leader = 'default',
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each category's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(!has(heading) ? headingLevel : `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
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
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, `menu--style-${priceStyle}`, `menu--leader-${leader}`, so_o?.root, className]}
	hidden={!so_editing && !hasIntro && !groups.length && !has(note)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		<div class={['menu__ledger', so_o?.ledger]}>
			{#if hasIntro}
				<div class={['menu__side', so_o?.introSide]}>
					<div class={['menu__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="menu__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			<div class={['menu__groups', so_o?.rates]}>
				{#each groups as group (group.key)}
					<div class="menu__group">
						{#if has(group.label)}
							<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						<ul class="menu__items">
							{#each group.items as item (item.id)}
								<li class={['menu__item', so_o?.item]}>
									{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
									<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
									{#if has(item.price) || item.price === 0}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
									{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
									{#if has(badges(item.tags))}
										<ul class="menu__badges">
											{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
										</ul>
									{/if}
									{#if has(item.actionLabel) && (has(item.actionLink) || so_editing)}
										<SoLink link={item.actionLink} appearance="text" class={['menu__action', so_o?.action]} data-so-text={so_text?.('items.actionLabel', item.id)}>{item.actionLabel}</SoLink>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.menu--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.menu--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The ledger's split: how many of twelve columns the introduction takes beside the prices. And the prices': how many
	 * each category's name takes beside its items, where there are categories.
	 */
	:where(.menu__ledger) {
		--menu-split: 5;
	}
	:where(.menu__groups) {
		--menu-category-split: 4;
	}
	@media (min-width: 768px) {
		:where(.menu--layout-default .menu__ledger:not(:has(.menu__category, .menu__note))) {
			display: flex;
		}
		:where(.menu--layout-default .menu__ledger:not(:has(.menu__category, .menu__note)) > .menu__side) {
			flex: var(--menu-split) 1 0;
			min-width: 0;
		}
		:where(.menu--layout-default .menu__ledger:not(:has(.menu__category, .menu__note)) > .menu__groups) {
			flex: calc(12 - var(--menu-split)) 1 0;
			min-width: 0;
		}
		:where(.menu--layout-default .menu__group:has(.menu__category)) {
			display: flex;
		}
		:where(.menu--layout-default .menu__category) {
			flex: var(--menu-category-split) 1 0;
			min-width: 0;
		}
		:where(.menu--layout-default .menu__group:has(.menu__category) > .menu__items) {
			flex: calc(12 - var(--menu-category-split)) 1 0;
			min-width: 0;
		}
	}
</style>
