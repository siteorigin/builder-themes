<script>
	/**
	 * Price list: items grouped under their category, each category opened by a heavy rule with its name in display type
	 * in a rail at the start and its items beside it as ruled rows: the name and price in display type, a short
	 * description and mono badges (GF, Vegan, 45 min) beneath. Or two columns that read down the first, then the second.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Price list',
		heading = 'What each piece of work costs',
		headingLevel = 'h2',
		lead = 'Sample prices: replace them with your own. Book one piece of work or the whole project, and every price is agreed in writing before work begins.',
		items,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each category's heading sits one level below the section's (Heading 6 at most); with no heading shown, they take
	 * the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(groups)}
			<div class={['menu__groups', groups.length === 1 && 'menu__groups--single']}>
				{#each groups as group (group.key)}
					<div class="menu__group">
						{#if has(group.label)}
							<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						<ul class="menu__items">
							{#each group.items as item (item.id)}
								<li class={['menu__item', so_o?.item]}>
									<div class="menu__row">
										{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
										{#if has(item.price)}
											<span class="menu__leader" aria-hidden="true"></span>
											<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
											<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>
										{/if}
									</div>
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
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.menu:where(.menu--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.menu__inner {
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
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.menu__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.menu--tone-inverse) .menu__eyebrow::before {
		background: var(--so-color-accent);
	}
	.menu__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.menu__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Each category opens on a heavy rule, its name over its items on a phone. */
	.menu__groups {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.menu__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.menu__category {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: break-word;
	}
	.menu__items {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	/* Ruled rows: a hairline closes each item, the room between items is all below its text. */
	.menu__item {
		padding-block: 0 var(--so-space-md);
		margin-block-end: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.menu__item:where(:last-child) {
		margin-block-end: 0;
		border-block-end: 0;
		padding-block-end: 0;
	}

	/* The name and the price share a baseline, both in display type; a name of several lines meets its price on the
	   last. The leader dots of a menu are not part of this list's look. */
	.menu__row {
		display: flex;
		align-items: baseline;
		align-items: last baseline;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	.menu__leader {
		display: none;
	}
	.menu__name {
		min-width: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	.menu__price {
		flex: none;
		max-width: 45%;
		margin-inline-start: auto;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
		text-align: end;
		overflow-wrap: anywhere;
	}
	.menu__description {
		max-width: 34em;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__description {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* Badges in the marker face: small square labels. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		margin-block-start: var(--so-space-xs);
	}
	.menu__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		overflow-wrap: anywhere;
	}
	.menu__note {
		max-width: 48em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__note {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media screen and (min-width: 768px) {
		/* Each category in a rail at the start, its items beside it: a price is never a page's width from its name. */
		:where(.menu--layout-default) .menu__group {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: var(--so-space-2xl);
		}
		:where(.menu--layout-default) .menu__items {
			grid-column: 2;
		}
		/* Without a category there is no rail to stand beside. */
		:where(.menu--layout-default .menu__groups--single) .menu__group:where(:not(:has(.menu__category))) {
			display: flex;
			max-width: 760px;
		}

		/* Columns fill downwards, each category kept whole; a list with no second category breaks between its items.
		   Where the section has no room for two (beside other content), there is one. */
		:where(.menu--layout-columns) .menu__groups {
			display: block;
			columns: 18rem 2;
			column-gap: var(--so-space-2xl);
		}
		:where(.menu--layout-columns) .menu__group {
			break-inside: avoid;
			margin-block-end: var(--so-space-2xl);
		}
		:where(.menu--layout-columns) .menu__group:where(:last-child) {
			margin-block-end: 0;
		}
		:where(.menu--layout-columns .menu__groups--single) .menu__group {
			display: block;
			break-inside: auto;
		}
		:where(.menu--layout-columns .menu__groups--single) .menu__items {
			display: block;
		}
		:where(.menu--layout-columns .menu__groups--single) .menu__category {
			margin-block-end: var(--so-space-md);
			column-span: all;
		}
		:where(.menu--layout-columns) .menu__item {
			break-inside: avoid;
		}
	}

	/* The intro steps from desktop: the heading across the first columns, the standfirst in from the far side. */
	@media screen and (min-width: 1024px) {
		.menu__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.menu__eyebrow {
			grid-column: 1 / -1;
			justify-self: start;
		}
		.menu__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 8 / 12, 1));
		}
		.menu__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* Printed, a menu is one column, whichever its layout on screen. */
	@media print {
		.menu__category {
			break-after: avoid;
		}
	}
</style>
