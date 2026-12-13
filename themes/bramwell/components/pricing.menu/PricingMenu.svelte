<script>
	/**
	 * Price list: the strong move is a ruled schedule. The heading sits in a start rail and each category hangs from its
	 * own ink rule in the wide column, its items hairline rows with the name at the start, the price at the end in
	 * tabular figures, a line of description and small square tags beneath. Prices read down one edge, so they compare.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Fees',
		heading = 'Services and fees',
		headingLevel = 'h2',
		lead = 'These examples show how we price a review, regular advice or a longer project. We confirm your fee in writing before work begins.',
		items,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_density = 'default',
		so_editing = false,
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

{#if hasIntro || has(groups) || has(note) || so_editing}
<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, `menu--density-${variant_density}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', !hasIntro && 'menu__inner--bare', so_o?.container]}>
		<div class={['menu__split', so_o?.split]}>
			{#if hasIntro}
				<div class={['menu__rail', so_o?.rail]}>
				<div class={['menu__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="menu__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
				</div>
			{/if}
			{#if groups.length || has(note)}
				<div class={['menu__body', so_o?.body]}>
					{#if groups.length}
						<div class={['menu__groups', so_o?.groups]}>
							{#each groups as group (group.key)}
								<div class="menu__group">
									{#if has(group.label)}
										<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
									{/if}
									<ul role="list" class="menu__items">
										{#each group.items as item (item.id)}
											<li class={['menu__item', so_o?.item]}>
												{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
												<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
												{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
												{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
												{#if has(badges(item.tags))}
													<ul role="list" class="menu__badges">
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
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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

	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.menu__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading and the menu: how many of twelve columns the heading takes, from desktop up. The space between them
	   is the container's. */
	.menu__split {
		--menu-heading-share: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	/* The rail. */
	.menu__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
	}
	.menu__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.menu--tone-inverse) .menu__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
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
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.menu__body {
		container: fees / inline-size;
		min-width: 0;
	}
	/* Categories stacked, or in two columns (the Columns layout) where the column has room for them. */
	.menu__groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	:where(.menu--layout-columns) .menu__groups {
		column-gap: var(--so-space-lg);
	}
	@container fees (min-width: 38rem) {
		:where(.menu--layout-columns) .menu__groups:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
		}
	}

	/* Each category hangs from its own ink rule, its name a small label above the first row. */
	.menu__group {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.menu__category {
		padding-block: var(--so-space-md) var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.menu__items {
		font-variant-numeric: tabular-nums;
	}
	/* Name at the start, price at the end; the description and tags take the rows below. */
	.menu__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(50%);
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.menu--density-compact) .menu__item {
		padding-block: var(--so-space-sm);
	}
	.menu__item:where(:first-child) {
		border-block-start: 0;
	}
	.menu__name {
		grid-column: 1;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.menu__name:where(:not(:has(+ .menu__price))) {
		grid-column: 1 / -1;
	}
	.menu__price {
		grid-column: 2;
		grid-row: 1;
		text-align: end;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.menu__description {
		grid-column: 1 / -1;
		max-width: 38rem;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	/* Tags: small square-cornered labels with a hairline, never pills. */
	.menu__badges {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.menu__badge {
		padding: 2px var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.menu__note {
		max-width: 38rem;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* From desktop the heading takes its share of twelve columns (four by default) and the rest stands beside it; with no
	   heading it keeps to the container. */
	@media (min-width: 1024px) {
		.menu__split:where(:has(> .menu__rail + *)) {
			flex-direction: row;
			align-items: flex-start;
		}
		.menu__rail:where(:not(:only-child)) {
			flex: var(--menu-heading-share) 1 0;
			min-width: 0;
		}
		:where(.menu__rail) + .menu__body {
			flex: calc(12 - var(--menu-heading-share)) 1 0;
			min-width: 0;
		}
	}
</style>
