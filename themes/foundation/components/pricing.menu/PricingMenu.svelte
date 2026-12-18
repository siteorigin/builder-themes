<script>
	/** Menu or price list. A short list sits beside the introduction. Longer menus can read down two columns. */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Price list',
		heading = 'What each service costs',
		headingLevel = 'h2',
		lead = 'Book one visit or the whole project. Every price is agreed in writing before work begins.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Categories take the section’s heading level when the title is empty, so the page's outline skips none. */
	const itemHeading = $derived(!has(heading) ? headingLevel : `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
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
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if has(groups)}
				<div class={['menu__groups', so_o?.rates, groups.length === 1 && 'menu__groups--single']}>
					{#each groups as group (group.key)}
						<div class="menu__group">
							{#if has(group.label)}
								<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
							{/if}
							<ul class="menu__items">
								{#each group.items as item (item.id)}
									<li class={['menu__item', so_o?.item]}>
										{#if has(item.name) || has(item.price) || item.price === 0}
											<div class="menu__row">
												{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
												{#if has(item.price) || item.price === 0}
													{#if has(item.name)}<span class="menu__leader" aria-hidden="true"></span>{/if}
													<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
													<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>
												{/if}
											</div>
										{/if}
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
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
		</div>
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
		container: prices / inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The introduction, the prices and the note, spaced as the container spaces them. The split is how many of twelve
	   columns the introduction takes beside one list with no category. */
	.menu__ledger {
		--menu-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: inherit;
	}
	.menu__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.menu__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.menu__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 36em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__lead {
		color: var(--so-color-on-inverse);
	}

	/* A category over its items on a phone. */
	.menu__groups {
		--menu-category-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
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
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	/* The room between items is all below each one, so an item that starts a second column starts at its top. */
	.menu__item {
		container: rate / inline-size;
		padding-block: 0 var(--menu-gap, var(--so-space-xl));
	}
	.menu__item:where(:last-child) {
		padding-block-end: 0;
	}

	/* The name, the dots and the price share a baseline; a name of several lines meets its price on the last. */
	.menu__row {
		display: flex;
		align-items: baseline;
		align-items: last baseline;
		gap: var(--so-space-xs);
	}
	.menu__name {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		overflow-wrap: anywhere;
	}
	.menu__leader {
		flex: 1 1 var(--so-space-md);
		min-width: var(--so-space-md);
		border-block-end: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
	}
	.menu__price {
		flex: none;
		max-width: 45%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		text-align: end;
		overflow-wrap: anywhere;
	}
	.menu__price:where(:only-child) {
		max-width: 100%;
		text-align: start;
	}
	:where(.menu--leader-solid) .menu__leader {
		border-block-end-style: solid;
	}
	:where(.menu--leader-none) .menu__leader {
		border-block-end: none;
	}
	:where(.menu__item) :global(.menu__action) {
		min-height: 44px;
		max-width: 100%;
		margin-block-start: var(--so-space-2xs);
	}
	.menu__description {
		max-width: 34em;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__description {
		color: var(--so-color-on-inverse);
	}
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		margin-block-start: var(--so-space-xs);
	}
	.menu__badge {
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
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
	}

	:where(.menu--layout-reading) .menu__ledger {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.menu--layout-reading) .menu__category {
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.menu--style-compact) .menu__groups {
		--menu-gap: var(--so-space-sm);
	}
	:where(.menu--style-display) .menu__name,
	:where(.menu--style-display) .menu__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.menu--style-display) .menu__price {
		color: var(--so-color-brand);
	}
	:where(.menu--style-display.menu--tone-inverse) .menu__price {
		color: var(--so-color-accent);
	}
	/* Round 1, 1.11: a display list's names and prices keep the H3 step at every width, one size for both, so the
	   section's heading leads and each line reads as one entry of a list rather than a run of headings. */
	/* Keep a price and its currency together on narrow cards and when the reader enlarges the type. */
	@container rate (width < 18rem) {
		.menu__row {
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-2xs);
		}
		.menu__price {
			max-width: 100%;
			text-align: start;
		}
		.menu__leader {
			display: none;
		}
	}
	@container prices (min-width: 40rem) {
		/* Each category in a rail at the start, its items beside it: a price is never a page's width from its name. */
		:where(.menu--layout-default) .menu__group {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--menu-category-split) / 12) minmax(0, 1fr);
			gap: var(--so-space-2xl);
		}
		:where(.menu--layout-default) .menu__items {
			grid-column: 2;
		}
		/* Without a category there is no rail to stand beside. */
		:where(.menu--layout-default .menu__groups--single) .menu__group:where(:not(:has(.menu__category))) {
			display: flex;
			max-width: var(--so-container-reading);
		}

		/* Columns fill downwards, each category kept whole; a list with no second category breaks between its items.
		   Where the section has no room for two (beside other content), there is one. */
		:where(.menu--layout-columns) .menu__groups {
			display: block;
			columns: 18rem 2;
			column-gap: var(--so-space-3xl);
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

	/* From desktop a list in one part stands beside its introduction rather than under it at half the page's width, each
	   item under a rule, so a short list is a ledger. */
	@container prices (min-width: 60rem) {
		.menu__ledger:where(.menu--layout-default *):where(:has(> .menu__side + .menu__groups--single > .menu__group > .menu__items:only-child)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--menu-split) / 12) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-3xl);
		}
		:where(.menu--layout-default .menu__side + .menu__groups--single) .menu__group:where(:has(> .menu__items:only-child)) {
			max-width: none;
		}
		:where(.menu--layout-default .menu__side + .menu__groups--single) .menu__item:where(.menu__items:only-child > *) {
			padding-block: var(--menu-gap, var(--so-space-md)) var(--menu-gap, var(--so-space-lg));
			border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
		/* Round 1, 1.9: the section's own padding ends the ledger, as it starts it, so the room under the last price
		   matches the room over the heading. */
		:where(.menu--layout-default .menu__side + .menu__groups--single) .menu__item:where(.menu__items:only-child > :last-child) {
			padding-block-end: 0;
		}
		/* Round 1, 1.10: a ledger draws one line per item, the rule above it; the dots to the price would be a second,
		   so here the name and price meet across empty space on one baseline. */
		:where(.menu--layout-default .menu__side + .menu__groups--single .menu__items:only-child > .menu__item) .menu__leader {
			border-block-end: none;
		}
		:where(.menu--layout-default .menu__side + .menu__groups--single + *) {
			grid-column: 2;
		}
	}

	/* Printed, a menu is one column, whichever its layout on screen. */
	@media print {
		.menu__inner {
			container-type: normal;
		}
		.menu__item {
			break-inside: avoid;
		}
		.menu__category {
			break-after: avoid;
		}
	}
</style>
