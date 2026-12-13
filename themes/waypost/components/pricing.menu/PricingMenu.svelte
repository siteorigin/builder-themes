<script>
	/**
	 * A ruled price list: the items grouped under their category (experiences, dining, extras), each group a strong
	 * rule with its heading in a rail at the start and its rows beside it. A row is the item's name and short description
	 * at the start, its price at the end in the display face, and its badges as small labels set apart by space. With
	 * Two columns the categories head their rows from above and the rows run in two columns.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Extras and experiences',
		headingLevel = 'h2',
		lead = 'Add a guided walk or a picnic to your stay. Tell us which day you have in mind.',
		items,
		showIndex = false,
		note = 'These prices are examples. Ask us to confirm the cost for your dates.',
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (value != null && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Mains"
	 * and " mains" are one). Items that name none come first. Only named items appear, so a price never loses its label.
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
	const indexed = $derived(showIndex && groups.filter((group) => group.label).length > 1);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || groups.length || so_editing}
	<section
		class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, so_o?.root, className]}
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
			{#if indexed}
				<ul class="menu__index" role="list">
					{#each groups as group, i (group.key)}
						{#if group.label}
							<li><SoLink link={{ href: `#${uid}-group-${i}` }} appearance="plain" class="menu__jump">{group.label}<span aria-hidden="true">↓</span></SoLink></li>
						{/if}
					{/each}
				</ul>
			{/if}
			{#each groups as group, i (group.key)}
				<div class={['menu__group', !has(group.label) && 'menu__group--plain', so_o?.group]}>
					{#if has(group.label)}
						<svelte:element this={itemHeading} id={indexed ? `${uid}-group-${i}` : undefined} tabindex={indexed ? -1 : undefined} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
					{/if}
					<ul role="list" class={['menu__items', variant_layout === 'columns' && so_o?.items]}>
						{#each group.items as item (item.id)}
							<li class={['menu__item', so_o?.item]}>
								<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>
								<!-- A price reads in its own direction, so "£12–£15" never runs backwards in right-to-left text. -->
								{#if has(item.price)}
									<div class="menu__amount">
										<p data-so-text={so_text?.('items.price', item.id)} class={['menu__price', so_o?.price]}><bdi>{item.price}</bdi></p>
										{#if has(item.priceNote)}<p data-so-text={so_text?.('items.priceNote', item.id)} class={['menu__basis', so_o?.basis]}>{item.priceNote}</p>{/if}
									</div>
								{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
								{#if has(badges(item.tags))}
									<ul role="list" class={['menu__badges', so_o?.labels]}>
										{#each badges(item.tags) as badge, j (j)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
									</ul>
								{/if}
								{#if has(item.linkLabel) && (has(item.link) || so_editing)}
									<SoLink link={item.link} appearance="text" class={['menu__action', so_o?.action]}
										aria-label={`${item.linkLabel} — ${item.name}`} data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</SoLink>
								{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
			{#if groups.length && has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--menu-rule: var(--so-color-border);
		--menu-strong: var(--so-color-text);
		--menu-muted: var(--so-color-muted);
		--menu-accent: var(--so-color-brand);
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
		--menu-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.menu:where(.menu--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--menu-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--menu-strong: var(--so-color-on-inverse);
		--menu-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--menu-accent: var(--so-color-accent);
	}

	.menu__inner {
		--menu-category-split: 3;
		container-type: inline-size;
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
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--menu-accent);
	}
	.menu__heading {
		max-width: 24ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.menu__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--menu-muted);
	}

	.menu__index {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.menu__index) :global(.menu__jump) {
		display: inline-block;
		align-content: center;
		min-block-size: 44px;
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		color: var(--menu-accent);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it keeps to the
	   last word's line, and draws in the room the link keeps at its end. */
	:where(.menu__index) :global(.menu__jump > span) {
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	@media (hover: hover) {
		:where(.menu__index) :global(.menu__jump:where(:hover)) {
			text-decoration: underline;
		}
	}
	@media print {
		.menu__index {
			display: none;
		}
		.menu__item {
			break-inside: avoid;
		}
	}

	/* A group, its heading over a strong rule, its rows below, a hairline under each. */
	.menu__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.menu__category {
		scroll-margin-block-start: var(--so-space-section);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.menu__items {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--menu-strong);
	}
	.menu__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(45%);
		grid-template-areas: 'name price';
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-2xs);
		align-items: baseline;
		align-content: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--menu-rule);
	}
	.menu__name {
		grid-area: name;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.menu__amount {
		grid-area: price;
		text-align: end;
	}
	.menu__basis {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--menu-muted);
	}
	:where(.menu__item) :global(.menu__action) {
		grid-column: 1 / -1;
		min-block-size: 44px;
	}
	.menu__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.menu__description {
		grid-column: 1 / -1;
		max-width: 36em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--menu-muted);
	}
	/* Badges: small text labels, never boxes or pills. */
	.menu__badges {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--menu-muted);
	}
	.menu__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--menu-muted);
	}

	:where(.menu--layout-columns) .menu__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	@container (max-width: 17rem) {
		.menu__item {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'name';
		}
		.menu__amount {
			grid-area: auto;
			text-align: start;
		}
	}
	@container (min-width: 42rem) {
		/* Two columns: the rows in two columns under the heading, each ruled across the top. */
		:where(.menu--layout-columns) .menu__items {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.menu--layout-columns) .menu__item:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.menu--layout-columns) .menu__item:where(:nth-child(-n + 2)) {
			border-block-start: 1px solid var(--menu-strong);
		}
	}
	@container (min-width: 56rem) {
		/* Categories beside: the heading in a rail at the start, the rows in the wide column. */
		:where(.menu--layout-default) .menu__group:where(:not(.menu__group--plain)) {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-2xl)) * var(--menu-category-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.menu--layout-default) .menu__category {
		scroll-margin-block-start: var(--so-space-section);
			padding-block-start: var(--so-space-md);
		}
		:where(.menu--layout-default .menu__group:not(.menu__group--plain)) .menu__items {
			grid-column: 2;
		}
	}
</style>
