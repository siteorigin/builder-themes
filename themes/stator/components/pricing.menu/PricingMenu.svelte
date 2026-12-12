<script>
	/**
	 * Menu / price list: items grouped under their category as ruled rows, each with its name, its price set tabular at
	 * the end of the row, a short description and badges in the mono face. With Layout "One column, categories beside"
	 * the category is a rail at the start and its rows run beside it; "Two columns" sets each category above its rows,
	 * two to a row. Items that name the same category are listed together under it, in the order each is first named;
	 * items that name none come first, under the section's own heading. An item's badges are the words between the
	 * commas of its Badges field.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Add-ons and services',
		heading = 'Extras, priced separately',
		headingLevel = 'h2',
		lead = 'Optional extras and one-off services you can add to any Taskline plan. Amounts are per month unless a row says otherwise.',
		items,
		note = 'Amounts exclude tax and are in US dollars.',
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
		<div class={['menu__groups', so_o?.groups]}>
		{#each groups as group (group.key)}
			<div class={['menu__group', !has(group.label) && 'menu__group--plain', so_o?.categoryPanel]}>
				{#if has(group.label)}
					<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
				{/if}
				<ul class="menu__items">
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
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	:where(.menu--tone-default) {
		--menu-muted: var(--so-color-muted);
		--menu-line: var(--so-color-border);
		--menu-rule: var(--so-color-text);
		--menu-label: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.menu--tone-muted) {
		--menu-muted: var(--so-color-muted);
		--menu-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--menu-rule: var(--so-color-text);
		--menu-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.menu--tone-inverse) {
		--menu-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--menu-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--menu-rule: var(--so-color-on-inverse);
		--menu-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.menu__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.menu__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.menu__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--menu-muted);
	}
	.menu__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.menu__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--menu-muted);
	}

	/* Each category hangs from a strong rule; its rows are hairlines beneath it. */
	.menu__group {
		display: grid;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--menu-rule);
	}
	.menu__groups {
		--menu-category-split: 3;
		display: grid;
		gap: var(--so-space-2xl);
	}
	.menu__category {
		align-self: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--menu-label);
	}

	.menu__items { display: grid; }
	.menu__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-lg);
		align-items: baseline;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--menu-line);
	}
	.menu__item:where(:first-child) { border-block-start: 0; padding-block-start: 0; }
	.menu__item:where(:last-child) { padding-block-end: 0; }
	.menu__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.menu__price {
		grid-column: 2;
		grid-row: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
		text-align: end;
		white-space: nowrap;
	}
	.menu__description {
		grid-column: 1;
		max-width: 34em;
		margin-block-start: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--menu-muted);
	}
	.menu__badges {
		grid-column: 1;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	.menu__badge {
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--menu-line);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: 1;
		color: var(--menu-muted);
	}
	.menu__note {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--menu-muted);
	}

	/* Categories beside their rows: the rail takes a quarter of the available width by default. */
	@media (min-width: 1024px) {
		.menu__group:where(.menu--layout-default *):where(:not(.menu__group--plain)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-lg)) * var(--menu-category-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
	}
	/* Two columns: each category above its rows, two to a row. */
	@media (min-width: 768px) {
		:where(.menu--layout-columns) .menu__groups { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-2xl); align-items: start; }
	}
</style>
