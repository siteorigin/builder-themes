<script>
	/**
	 * Ruled rate card: a price list set as ruled rows under category headings.
	 *
	 * The strong move: a rate card, not a menu. Each category hangs from a strong rule with its name at the start, and
	 * its rows are hairlines on a shared two-track subgrid, so every price lines up in one right-hand column of
	 * tabular figures. There are no leaders, dots or ornaments; badges are small plain text under the description.
	 * Items that name the same category are listed together under it, in the order each is first named; items that
	 * name none come first, under the section's own heading. An item's badges are the words between the commas of
	 * its Badges field.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Subscribe',
		heading = 'Subscriptions and back issues',
		headingLevel = 'h2',
		lead = 'Every price includes postage. These are sample prices to replace with your own.',
		items,
		note = 'Sample prices only.',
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
			<div class={['menu__group', !has(group.label) && 'menu__group--plain']}>
				{#if has(group.label)}
					<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
				{/if}
				<ul class={['menu__items', so_o?.items]}>
					{#each group.items as item (item.id)}
						<li class={['menu__item', so_o?.item]}>
							{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
							<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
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
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.menu--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--menu-rule: var(--so-color-border);
		--menu-muted: var(--so-color-muted);
		--menu-kicker: var(--so-color-brand);
	}
	:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--menu-rule: var(--so-color-border);
		--menu-muted: var(--so-color-muted);
		--menu-kicker: var(--so-color-brand);
	}
	:where(.menu--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--menu-rule: color-mix(in srgb, currentColor 30%, transparent);
		--menu-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--menu-kicker: var(--so-color-accent);
	}
	.menu {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.menu__inner {
		--menu-category-share: 4;
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.menu__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.menu__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--menu-kicker);
	}
	.menu__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.menu__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}
	/* Each category is a strong rule with its name, and its rows are hairlines on a two-track subgrid, so the prices
	   share one column whatever the names hold. */
	.menu__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.menu__category {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.menu__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-lg);
		min-width: 0;
	}
	.menu__item {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: baseline;
		padding-block: var(--so-space-sm);
	}
	:where(.menu__item) + .menu__item {
		border-block-start: 1px solid var(--menu-rule);
	}
	.menu__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		grid-column: 1;
		text-transform: var(--so-text-h3-transform);
	}
	.menu__price {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		grid-column: 2;
		grid-row: 1;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums;
		text-align: end;
		white-space: nowrap;
	}
	.menu__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		grid-column: 1;
		max-width: 36em;
		margin-block-start: var(--so-space-xs);
		color: var(--menu-muted);
	}
	.menu__badges {
		grid-column: 1;
		display: flex;
		flex-wrap: wrap;
		margin-block-start: var(--so-space-xs);
		color: var(--menu-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.menu__badge) + .menu__badge::before {
		content: '/';
		margin-inline: var(--so-space-xs);
	}
	.menu__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-width: 40em;
		color: var(--menu-muted);
	}

	@media (min-width: 768px) {
		/* One column: each category's name beside its rows. */
		:where(.menu--layout-default) .menu__group {
			--menu-columns: max(2, var(--so-grid-columns));
			--menu-line: calc(round(max(1, min(var(--menu-columns) - 1, var(--menu-columns) * var(--menu-category-share) / 12)), 1) + 1);
			grid-template-columns: repeat(var(--menu-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.menu--layout-default) .menu__category {
			grid-column: 1 / var(--menu-line);
		}
		:where(.menu--layout-default) .menu__items {
			grid-column: var(--menu-line) / -1;
		}
		:where(.menu--layout-default .menu__group--plain) .menu__items {
			grid-column: 1 / -1;
		}
		/* Two columns: categories side by side, each with its name over its rows. */
		:where(.menu--layout-columns) .menu__inner {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.menu--layout-columns) :is(.menu__intro, .menu__note) {
			grid-column: 1 / -1;
		}
	}
</style>
