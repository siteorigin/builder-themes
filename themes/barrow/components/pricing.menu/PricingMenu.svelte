<script>
	/** A short price or service note, grouped by category and linked to further details. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Mending and alterations',
		headingLevel = 'h2',
		lead = 'Start with a photo or book a fitting. We’ll confirm the cost before we begin.',
		items,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_leader = 'dots',
		initial = 'first',
		exclusive = false,
		so_eager = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each category's heading sits one level below the section's (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value != null && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Mains"
	 * and " mains" are one). Items that name none come first, under the section's own heading, so none reads as part of
	 * a category it is not in. A row needs a name, even when its price is blank.
	 */
	const groups = $derived.by(() => {
		const named = [];
		const plain = { key: '', label: '', items: [] };
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(item?.name)) continue;
			const label = words(item.category);
			const key = label.toLowerCase();
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length);
	});
	const uid = $props.id();
	const first = $derived(groups.find((group) => group.key)?.key);
</script>

{#snippet entries(group)}
	<ul class="menu__items">
		{#each group.items as item (item.id)}
			{@const tags = badges(item.tags)}
			<li class={['menu__item', so_o?.item]}>
				<SoLink link={item.link} card="div" class="menu__entry">
					{#if has(item.image)}
						<figure class={['menu__frame', so_o?.frame]}>
							<SoImage image={item.image} eager={so_eager} sizes="auto, 96px" class={['menu__picture', so_o?.picture]} fallbackAlt="" />
						</figure>
					{/if}
					<div class="menu__details">
						<div class="menu__row">
							<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>
							{#if has(item.price)}
								<span class="menu__leader" aria-hidden="true"></span>
								<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>
							{/if}
						</div>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
						{#if tags.length}
							<ul class="menu__badges">
								{#each tags as badge, i (i)}<li class={['menu__badge', so_o?.badge]}><bdi>{badge}</bdi></li>{/each}
							</ul>
						{/if}
					</div>
					{#if has(item.link)}
						<span class="menu__route" aria-hidden="true"><SoIcon name="arrow-right" class="menu__arrow" /></span>
					{/if}
				</SoLink>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet category(name)}
	<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{name}</svelte:element>
{/snippet}

<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, `menu--leader-${variant_leader}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['menu__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['menu__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['menu__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if groups.length}
			<div class={['menu__groups', groups.length === 1 && 'menu__groups--single', variant_layout !== 'columns' && so_o?.groups]}>
				{#each groups as group (group.key)}
					{#if variant_layout === 'folds' && has(group.label)}
						<details class="menu__fold" name={exclusive && initial !== 'all' ? uid + '-menu' : undefined} open={initial === 'all' || (initial === 'first' && group.key === first)}>
							<summary class={['menu__summary', so_o?.summary]}>
								{@render category(group.label)}
								<span class="menu__mark" aria-hidden="true"></span>
							</summary>
							{@render entries(group)}
						</details>
					{:else}
						<div class={['menu__group', (variant_layout !== 'columns' || groups.length > 1) && so_o?.group]}>
							{#if has(group.label)}{@render category(group.label)}{/if}
							{@render entries(group)}
						</div>
					{/if}
				{/each}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.menu {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.menu:where(.menu--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .menu:where(:not(:has(.menu__inner > *))) {
		display: none;
	}
	.menu__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: counter-menu / inline-size;
	}
	.menu__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/* A category over its items on a phone. The Categories part: its split is how many of twelve columns each category
	   takes beside its items from tablet up. */
	.menu__groups {
		--menu-category-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
		padding-block: 0 var(--so-space-xl);
	}
	.menu__item:where(:last-child) {
		padding-block-end: 0;
	}

	/* The price sits on the last line of a long name. */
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
		font-weight: var(--so-text-price-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		text-align: end;
		overflow-wrap: anywhere;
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

	@container counter-menu (min-width: 46rem) {
		/* Each category in a rail at the start, its items beside it: a price is never a page's width from its name. */
		:where(.menu--layout-default) .menu__group {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--menu-category-split) / 12) minmax(0, 1fr);
			gap: var(--so-space-xl);
		}
		:where(.menu--layout-default) .menu__items {
			grid-column: 2;
		}
		/* Without a category there is no rail to stand beside. */
		:where(.menu--layout-default .menu__groups--single) .menu__group:where(:not(:has(.menu__category))) {
			display: flex;
			max-width: 47.5rem;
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
			margin-block-end: var(--so-space-xl);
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

	.menu__item {
		container: fee-row / inline-size;
	}
	:where(.menu__item) :global(.menu__entry) {
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
	}
	:where(.menu__item) :global(a:where(.menu__entry)) {
		min-height: 44px;
	}
	.menu__frame {
		position: relative;
		width: clamp(3rem, 16cqi, 6rem);
		flex-shrink: 0;
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.menu__frame) :global(.menu__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.menu__details {
		min-width: 0;
		flex: 1;
	}
	.menu__route {
		flex-shrink: 0;
		display: grid;
		place-items: center;
		height: 1lh;
	}
	:where(.menu__route) :global(.menu__arrow) {
		width: 1.25rem;
		height: 1.25rem;
	}
	.menu__route:where(:dir(rtl)) {
		scale: -1 1;
	}
	:where(.menu--leader-clear) .menu__leader {
		border: none;
	}
	:where(.menu--leader-line) .menu__leader {
		border-block-end-style: solid;
	}
	@media (hover: hover) {
		:where(:global(a.menu__entry:hover)) .menu__name {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(:global(a.menu__entry:focus-visible)) .menu__name {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@container fee-row (width < 23rem) {
		:where(.menu__item) :global(.menu__entry) {
			gap: var(--so-space-xs);
		}
		:where(:global(.menu__entry:has(.menu__frame))) .menu__row {
			display: grid;
			gap: var(--so-space-2xs);
		}
		:where(:global(.menu__entry:has(.menu__frame))) .menu__leader {
			display: none;
		}
		:where(:global(.menu__entry:has(.menu__frame))) .menu__price {
			max-width: 100%;
			text-align: start;
		}
	}
	@container fee-row (width < 15rem) {
		:where(.menu__item) :global(.menu__entry) {
			flex-wrap: wrap;
		}
		.menu__details {
			order: 2;
			flex-basis: 100%;
		}
		.menu__route {
			margin-inline-start: auto;
		}
		.menu__row {
			display: grid;
			gap: var(--so-space-2xs);
		}
		.menu__leader { display: none; }
		.menu__price {
			max-width: 100%;
			text-align: start;
		}
	}

	:where(.menu--layout-folds) .menu__groups {
		gap: 0;
	}
	.menu__fold {
		min-width: 0;
		border-block-start: var(--so-border-default);
	}
	:where(.menu__fold) .menu__items,
	:where(.menu--layout-folds) .menu__group {
		padding-block-end: var(--so-space-xl);
	}
	.menu__summary {
		display: flex;
		gap: var(--so-space-md);
		align-items: center;
		justify-content: space-between;
		min-height: 44px;
		padding-block: var(--so-space-md);
		cursor: pointer;
		list-style: none;
	}
	.menu__summary::-webkit-details-marker { display: none; }
	.menu__mark {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
	}
	.menu__mark::before,
	.menu__mark::after {
		content: '';
		grid-area: 1 / 1;
		width: 100%;
		border-block-start: 2px solid currentColor;
	}
	.menu__mark::after {
		width: 0;
		height: 100%;
		border-inline-start: 2px solid currentColor;
	}
	:where(.menu__fold[open]) .menu__mark::after { content: none; }
	@media print {
		.menu__fold::details-content { content-visibility: visible; }
		.menu__mark { display: none; }
	}

	/* Printed, a menu is one column, whichever its layout on screen. */
	@media print {
		.menu__category {
			break-after: avoid;
		}
	}
</style>
