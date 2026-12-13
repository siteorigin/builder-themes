<script>
	/**
	 * Menu / price list: items grouped under their category as ruled rows, each with its name, its price set tabular at
	 * the end of the row, a short description and badges in the mono face. With Layout "One column, categories beside"
	 * the category is a rail at the start and its rows run beside it; "Two columns" sets each category above its rows,
	 * two to a row. Items that name the same category are listed together under it, in the order each is first named;
	 * items that name none come first, under the section's own heading. An item's badges are the words between the
	 * commas of its Badges field.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Add-ons and services',
		heading = 'Extras, priced separately',
		headingLevel = 'h2',
		lead = 'Choose extra storage or reports for your plan, or book a workshop to help your team get started.',
		items,
		note = 'Sample prices in US dollars, before tax.',
		pinCategories = false,
		variant_prices = 'end',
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
	const words = (value) => (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '';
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
			if (!has(item?.name) && (!has(item?.price) || variant_prices === 'hidden') && !has(item?.description) && !has(badges(item?.tags))) continue;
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
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, `menu--prices-${variant_prices}`, pinCategories && 'menu--pin', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['menu__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if groups.length}
			<div class={['menu__groups', so_o?.groups]}>
				{#each groups as group (group.key)}
					<div class={['menu__group', !has(group.label) && 'menu__group--plain', so_o?.categoryPanel]}>
						{#if has(group.label)}
							<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						<ul class="menu__items">
							{#each group.items as item (item.id)}
								{@const tags = badges(item.tags)}
								<li class={['menu__item', so_o?.item]}>
									{#if has(item.name)}
										<p class={['menu__name', so_o?.name]}>
											{#if has(item.link)}
												<SoLink data-so-text={so_text?.('items.name', item.id)} link={item.link} appearance="plain" class="menu__link">{item.name}</SoLink>
											{:else}
												<span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>
											{/if}
										</p>
									{/if}
									<!-- Keep the order of a range such as $12–$15 in right-to-left text. -->
									{#if has(item.price) && variant_prices !== 'hidden'}
										<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>
									{/if}
									{#if has(item.description) || tags.length}
										<div class="menu__detail">
											{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
											{#if tags.length}
												<ul class="menu__badges">
													{#each tags as badge, i (i)}<li class={['menu__badge', so_o?.badge]}><bdi>{badge}</bdi></li>{/each}
												</ul>
											{/if}
										</div>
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
	}
	.menu__intro:where(:not(:only-child)) {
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
		font-weight: var(--so-text-lead-weight);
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

	.menu__items, .menu__badges {
		min-width: 0;
		padding: 0;
		margin: 0;
		list-style: none;
	}
	.menu__items { display: grid; }
	/* A short price fits at the end of the row. Let a longer offer start on its own line, intact, instead
	   of squeezing the name down to a letter at a time. The details always begin below both. */
	.menu__item {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
		align-items: baseline;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--menu-line);
	}
	.menu__item:where(:first-child) { border-block-start: 0; padding-block-start: 0; }
	.menu__item:where(:last-child) { padding-block-end: 0; }
	.menu__name {
		flex: 1 1 min(52%, 22rem);
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.menu__name:where(.menu--prices-below *) { flex-basis: 100%; }
	:where(.menu__name) :global(.menu__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		max-width: 100%;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	.menu__price {
		max-width: 100%;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
	}
	.menu__detail {
		flex-basis: 100%;
		min-width: 0;
	}
	.menu__description {
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--menu-muted);
	}
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	.menu__badge {
		max-width: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--menu-line);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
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
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		.menu__category:where(.menu--layout-default.menu--pin *) {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}
	/* Two columns: each category above its rows, two to a row. */
	@media (min-width: 768px) {
		:where(.menu--layout-columns) .menu__groups:where(:has(> :nth-child(2))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-2xl); align-items: start; }
	}
</style>
