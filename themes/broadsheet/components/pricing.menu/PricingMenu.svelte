<script>
	/**
	 * Broadsheet's list of rates: the items grouped by kind, each with its name in the headline face, its terms beneath
	 * in the reading face and its badges in small capitals. From tablet the prices stand in a column of their own, every
	 * one starting on the same edge, so they are read down like a rates box (REVIEW.md D49); on a phone a price stands at
	 * the end of its name's line. No dot leaders. In the default layout each kind's name holds a start rail beside its items from tablet; in
	 * Two columns the kinds sit side by side in two columns of type parted by a column rule, each named above its items.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import { onMount } from 'svelte';
	import SoLink from '../runtime/Link.svelte';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'What a subscription costs, and what comes with it',
		headingLevel = 'h2',
		lead = 'Prices are in US dollars. Postage inside the US is included; abroad it is $24 a year, or $6 an issue.',
		items,
		filterByCategory = false,
		filterLabel = '',
		so_editing = false,
		note = 'Libraries and schools can be invoiced. Every essay from an issue that is out of print is in the archive.',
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
	/** Each category's heading sits one level below the section's (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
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
			if (!has(item?.name) && !words(item?.price) && !has(item?.description) && !has(badges(item?.tags))) continue;
			const label = words(item.category);
			const key = label.normalize().toLowerCase().replace(/\s+/gu, ' ');
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length);
	});

	const uid = $props.id();
	const text = visitorText();
	const textLang = visitorTextLang();
	let ready = $state(false);
	let selected = $state('');
	onMount(() => { ready = true; });
	const categories = $derived(groups.filter((group) => group.key));
	const filterable = $derived(filterByCategory && categories.length > 1);
	const active = $derived(filterable && !so_editing && categories.some((group) => group.key === selected) ? selected : '');
	const count = $derived(groups.reduce((total, group) => total + (!active || group.key === active ? group.items.length : 0), 0));
	const countKey = $derived(count === 1 ? 'filterOne' : 'filterMany');

	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ selected }),
			restore: (saved) => {
				selected = categories.some((group) => group.key === saved.selected) ? saved.selected : '';
			}
		});
	}
</script>

<section
	hidden={!so_editing && !hasIntro && !has(groups) && !has(note)}
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, has(groups) && has(note) && groups.every((group) => !has(group.label)) && 'menu--terms-rail', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__measure', so_o?.measure]}>
		<div class={['menu__inner', so_o?.container]}>
			{#if hasIntro}
				<div class="menu__intro">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['menu__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if ready && filterable}
				<div class="menu__filter" use:remember>
					<label class={['menu__filter-label', so_o?.filterLabel]} for={uid + '-category'}>
						{#if has(filterLabel)}<span data-so-text={so_text?.('filterLabel')}>{filterLabel}</span>{:else}<span lang={textLang('filterLabel')}>{text().filterLabel}</span>{/if}
					</label>
					<select class="menu__select" id={uid + '-category'} bind:value={selected} aria-controls={uid} disabled={so_editing}>
						<option value="" lang={textLang('filterAll')}>{text().filterAll}</option>
						{#each categories as category (category.key)}
							<option value={category.key}>{category.label}</option>
						{/each}
					</select>
					<p class={['menu__count', so_o?.filterCount]} role="status" aria-atomic="true" dir="auto" lang={textLang(countKey)}>{fill(text()[countKey], { count })}</p>
				</div>
			{/if}
			{#if has(groups)}
				<div id={uid} class={['menu__groups', active && 'menu__groups--filtered', groups.length === 1 && 'menu__groups--single', groups.some((group) => has(group.label)) && 'menu__groups--named', so_o?.groups]}>
					{#each groups as group (group.key)}
						<div class={['menu__group', active && active !== group.key && 'so-state-off', !has(group.label) && 'menu__group--plain']}>
							{#if has(group.label)}
								<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
							{/if}
							<ul role="list" class={['menu__items', so_o?.items]}>
								{#each group.items as item (item.id)}
									<li class={['menu__item', so_o?.item]}>
										<div class="menu__line">
											{#if has(item.name)}
												<p class={['menu__name', so_o?.name]}>
													<SoLink link={item.link} appearance="plain" class="menu__link"><span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span></SoLink>
												</p>
											{/if}
											<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
											{#if words(item.price)}
												<p class={['menu__price', words(item.price).length > 8 && 'menu__price--long', so_o?.price]}>
													<bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi>
													{#if has(item.period)}<span data-so-text={so_text?.('items.period', item.id)} class={['menu__period', so_o?.period]}>{item.period}</span>{/if}
												</p>
											{/if}
										</div>
										{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
										{#if has(badges(item.tags))}
											<ul role="list" class="menu__badges">
												{#each badges(item.tags) as badge, i (i)}<li class={['menu__badge', so_o?.badge]}><bdi>{badge}</bdi></li>{/each}
											</ul>
										{/if}
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.terms]}>{note}</p>{/if}
		</div>
	</div>
</section>

<style>
	.menu {
		overflow-wrap: anywhere;
		align-content: center;
		/* The prices' column, wide enough for "$300 a year" (REVIEW.md D49). */
		--menu-price: 10rem;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.menu:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.menu:where(.menu--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). The split is how many of twelve parts of the width the rates of a menu
	   without categories take beside its closing note from desktop up. */
	.menu__measure {
		container: menu / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.menu__inner {
		--menu-rates-split: 9;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.menu__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.menu--tone-inverse) .menu__eyebrow {
		color: var(--so-color-accent);
	}
	.menu__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.menu__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.menu__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: balance;
	}

	/* A compact index for longer lists. On paper and before hydration, all items stay together. */
	.menu__filter {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.menu__filter-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	.menu__select {
		min-height: max(44px, 2.75rem);
		min-width: 0;
		width: 100%;
		border: 0;
		border-block-end: 1px solid;
		border-radius: 0;
		background-color: transparent;
		color: inherit;
		font: inherit;
		text-overflow: ellipsis;
	}
	:where(.menu__select) option {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.menu__count {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	@container menu (min-width: 34rem) {
		.menu__filter {
			grid-template-columns: fit-content(32%) minmax(0, 20rem) fit-content(25%);
		}
	}
	:where(.menu__name) :global(a.menu__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		text-decoration: underline;
		text-underline-offset: 0.15em;
		text-decoration-thickness: 1px;
	}
	/* The tap area supplies the gap below a linked name. */
	.menu__description:where(.menu__item:has(:global(a.menu__link)) *) {
		margin-block-start: 0;
	}

	/* The kinds, parted by space. */
	.menu__groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
	}
	.menu__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
	}
	/* A kind's name in small capitals, in the ink: the red is kept for the section's kicker. */
	.menu__category {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		text-wrap: balance;
	}
	.menu__items {
		container: menu-items / inline-size;
		display: grid;
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A rate and its terms take the reading measure, and no narrower cap of their own (REVIEW.md D4). */
	.menu__item {
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	/* On a phone the name and its price share a line and a baseline, the price at its end; a long name wraps and the
	 * price follows it. */
	.menu__line {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		column-gap: var(--so-space-sm);
	}
	.menu__name {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* A price that wraps under a long name keeps the line's end. */
	.menu__price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.2em;
		margin-inline-start: auto;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		min-width: 0;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.menu__period {
		max-width: 100%;
	}
	/* A rate's terms and the menu's note are sentences the buyer reads, not small print: `text.body` in the ground's
	 * own ink (REVIEW.md D8). */
	.menu__description,
	.menu__note {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: balance;
	}
	.menu__description {
		margin-block-start: var(--so-space-xs);
	}
	/* Badges are small capitals under the terms: words, not pills. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		margin: var(--so-space-xs) 0 0;
		padding: 0;
		list-style: none;
	}
	.menu__badge {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.menu__note {
		max-width: var(--so-container-reading);
		font-style: italic;
	}
	:where(.menu--tone-inverse) .menu__badge {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* Categories beside: from tablet each kind's name holds a rail level with its first item, the items on the reading
	 * measure beside it, the pair centred; the note takes the rates' edge when a kind is named. */
	@container menu (min-width: 40rem) {
		/* The opening stands on the masthead's axis, as every section front does from tablet width. */
		.menu__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		/* The kinds and their rates as one centred block: a rail as wide as a kind's name, the rates on the reading
		 * measure, every group on the same two tracks. */
		.menu__group:where(.menu--layout-default *) {
			--menu-rail: 10rem;
			grid-template-columns: var(--menu-rail) minmax(0, calc(var(--so-container-reading) + var(--so-space-lg) + var(--menu-price)));
			justify-content: center;
			column-gap: var(--so-space-lg);
		}
		.menu__category:where(.menu--layout-default *) {
			margin-block-end: 0;
			padding-block-start: var(--so-space-xs);
		}
		.menu__items:where(.menu--layout-default *) {
			grid-column: 2;
		}
		.menu__items:where(.menu--layout-default .menu__groups--single .menu__group--plain *) {
			grid-column: 1 / -1;
		}
		.menu__note:where(.menu--layout-default .menu__groups--named + *) {
			margin-inline-start: max(0px, calc((100% - 10rem - var(--so-space-lg) * 2 - var(--so-container-reading) - var(--menu-price)) / 2 + 10rem + var(--so-space-lg)));
		}

		/* Two columns: the kinds side by side in two columns of type, each named above its items, the second parted from
		 * the first by a column rule a little nearer the text before it (REVIEW.md D44). */
		.menu__groups:where(.menu--layout-columns *) {
			--menu-price: 7rem;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.menu__groups:where(.menu--layout-columns *):where(.menu__groups--single) {
			grid-template-columns: minmax(0, 1fr);
		}
		.menu__group:where(.menu--layout-columns *:nth-child(2n)) {
			margin-inline-start: calc(var(--so-grid-gutter) / -7);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.menu__group:where(.menu--layout-columns *:nth-child(2n + 1):not(:only-child)) {
			padding-inline-end: calc(var(--so-grid-gutter) / 2);
		}
	}
	/* Where the rates have room (30rem, from tablet in one column and from desktop in two), the terms keep the reading
	 * measure and the prices stand in a column of their own, every one starting on one edge (REVIEW.md D49). */
	@container menu-items (min-width: 30rem) {
		.menu__item {
			display: grid;
			grid-template-columns: minmax(0, 1fr) var(--menu-price);
			align-items: baseline;
			column-gap: var(--so-space-lg);
			max-width: calc(var(--so-container-reading) + var(--so-space-lg) + var(--menu-price));
		}
		.menu__line {
			display: contents;
		}
		.menu__name,
		.menu__description,
		.menu__badges {
			grid-column: 1;
		}
		.menu__price {
			grid-row: 1;
			grid-column: 2;
			margin-inline-start: 0;
		}
	}
	/* Rate sheet: ruled rows across the page, each price as large as a figure. The opening starts on the same edge, and a
	 * line in the full ink opens each kind. */
	.menu__intro:where(.menu--layout-sheet *) {
		align-items: start;
		text-align: start;
	}
	.menu__group:where(.menu--layout-sheet *) {
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	.menu__category:where(.menu--layout-sheet *) {
		margin-block-end: var(--so-space-sm);
	}
	.menu__items:where(.menu--layout-sheet *) {
		row-gap: 0;
	}
	.menu__item:where(.menu--layout-sheet *) {
		max-width: none;
		padding-block: var(--so-space-md);
	}
	.menu__item:where(.menu--layout-sheet *):where(:not(:first-child)) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.menu__price:where(.menu--layout-sheet *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-stat-size, var(--so-text-h2-size));
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		font-variant-numeric: lining-nums proportional-nums;
		justify-self: end;
		text-align: end;
	}
	@container menu (min-width: 56rem) {
		.menu__group:where(.menu--layout-sheet *):where(:not(.menu--terms-rail *)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 9fr);
			column-gap: var(--so-grid-gutter);
		}
		.menu__category:where(.menu--layout-sheet *) {
			padding-block-start: var(--so-space-md);
		}
		.menu__items:where(.menu--layout-sheet *) {
			--menu-price: min(21rem, 42%);
		}
		.menu__items:where(.menu--layout-sheet *):where(:not(.menu--terms-rail *)) {
			grid-column: 2;
		}
		.menu__price:where(.menu--layout-sheet *) {
			font-size: var(--so-text-display-size);
			grid-row: 1 / span 3;
			align-self: start;
			justify-self: end;
			text-align: end;
		}
		.menu__note:where(.menu--layout-sheet *) {
			margin-inline-start: calc((100% - var(--so-grid-gutter)) * 0.25 + var(--so-grid-gutter));
		}
	}
	:where(.menu--layout-sheet) .menu__price {
		justify-content: end;
	}
	:where(.menu--layout-sheet) .menu__period {
		flex-basis: 100%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	@media screen {
		.menu__groups:where(.menu__groups--filtered) {
			grid-template-columns: minmax(0, 1fr);
		}
		.menu__group:where(.menu__groups--filtered > *) {
			padding-inline: 0;
			margin-inline: 0;
			border-inline: 0;
		}
	}
	/* Printed, a rate stays whole with its terms. */
	@media print {
		.menu__filter {
			display: none;
		}
		.menu__category {
			break-after: avoid;
		}
		.menu__item {
			break-inside: avoid;
		}
	}
	/* From desktop, a menu without categories sets its closing note in a narrow terms rail beside the rates. */
	@container menu (min-width: 56rem) {
		.menu__inner:where(.menu--terms-rail *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--menu-rates-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		.menu__intro:where(.menu--terms-rail *) {
			grid-column: 1 / -1;
		}
		.menu__note:where(.menu--terms-rail *) {
			grid-column: 2;
			align-self: start;
			max-width: none;
		}
		.menu__note:where(.menu--terms-rail.menu--layout-sheet *) {
			margin-inline-start: 0;
		}
		/* Its prices come down with a narrower share, so they leave the names the same room. */
		.menu__price:where(.menu--terms-rail.menu--layout-sheet *) {
			font-size: calc(var(--so-text-display-size) * min(1, var(--menu-rates-split) / 9));
		}
	}
	/* Keep descriptive prices in proportion with their item. */
	:where(.menu--layout-sheet) .menu__price:where(.menu__price--long) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
</style>
