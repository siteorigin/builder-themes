<script>
	/**
	 * The fees and service menu: an eyebrow, a heading and supporting copy, then the services grouped under their
	 * category. Each row keeps its terms together: the name and a dotted leader, then the duration and the price, with
	 * its qualifier before it ("from £56") and its unit after it ("£65 per session"), which on a phone stack beside the
	 * name rather than drift away from it. A row may
	 * carry a one-line description, badges and its own booking link, and a row with no price simply shows none.
	 *
	 * The Figures layout leads with the money: each price in the largest type, its length, name and description under it,
	 * side by side on a wide screen; on a phone each is a row, the price at its start.
	 *
	 * Services that name the same category are listed together under it, in the order each is first named; services
	 * that name none come first, under the section's own heading. A service's badges are the words between the commas of
	 * its Badges field. A service with nothing to show is left out, and a menu with none is left out of the page; the
	 * editor's Edit (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Fees',
		headingLevel = 'h2',
		lead = 'What each appointment costs, how long it lasts and how to book it.',
		items,
		showDescriptions = true,
		note = 'Fees are per session and due on the day. Please give 24 hours’ notice to change or cancel an appointment.',
		linkLabel = '',
		link = null,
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

	/**
	 * Each category's heading sits one level below the section's (Heading 6 at most), so the outline skips none; with no
	 * section heading the categories take its level themselves.
	 */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	const priced = (value) => /[\p{L}\p{N}]/u.test(words(value));
	/** A service's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/** A service with words of its own to show: a name, a price, a description, a duration or a badge. */
	const usable = (item) =>
		has(words(item?.name)) || priced(item?.price) || (showDescriptions && has(words(item?.description))) || has(words(item?.duration)) || has(badges(item?.tags));
	/** The services a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || usable(item)));
	/**
	 * The services by category, each category once, in the order the items first name it and spelt as it is there
	 * ("Mains" and " mains" are one). Items that name none come first.
	 */
	const groups = $derived.by(() => {
		const named = [];
		const plain = { key: '', label: '', items: [] };
		for (const item of shown) {
			const label = words(item?.category);
			const key = label.toLowerCase();
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length);
	});
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A booking link shows only with both its words and somewhere to go. */
	const books = (item) => has(words(item.linkLabel)) && has(item.link);
	const range = (price) => /\p{N}\s*[–—-]\s*\p{Sc}?\p{N}/u.test(price);
	/** A price too long for the Figures layout's largest size in its column ("£1,250.00", "£40–£60"). */
	const long = (price) => words(price).length > 5;
	const wide = (price) => words(price).length > 8;
	/**
	 * A price said in words ("Included in your check-up", "Free for under-18s"): two words or more with letters in them.
	 * Short amounts and ranges stay together. A wider amount can take a whole line.
	 */
	const spoken = (price) => words(price).split(/\s+/).filter((word) => /\p{L}/u.test(word)).length > 1;
</script>

<!-- A menu with no service to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="menu__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if groups.length}
			<div class={['menu__groups', so_o?.groups]}>
				{#each groups as group (group.key)}
					<div class={['menu__group', so_o?.group]} style:--menu-count={group.items.length}>
						{#if has(group.label)}
							<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
						{/if}
						<ul class="menu__items">
							{#each group.items as item (item.id)}
								<li class={['menu__item', so_o?.item]}>
									<div class="menu__head">
										<div class="menu__title">
											{#if has(words(item.name))}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
											{#if has(words(item.duration)) || priced(item.price)}<span class="menu__leader" aria-hidden="true"></span>{/if}
										</div>
										{#if has(words(item.duration)) || priced(item.price)}
											<p class="menu__terms">
												{#if has(words(item.duration))}<span data-so-text={so_text?.('items.duration', item.id)} class={['menu__duration', so_o?.duration]}>{item.duration}</span>{/if}
												{#if priced(item.price)}
													<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. The
													     qualifier's last word is held to the price by a no-break space, so "from" and the price never part,
													     while a long qualifier wraps onto the lines before it; the unit may drop under them when the row is
													     tight. -->
													<span class="menu__cost">
														<span class="menu__amount">
															{#if has(words(item.qualifier))}<span data-so-text={so_text?.('items.qualifier', item.id)} class="menu__qualifier">{item.qualifier}</span>&nbsp;{/if}<bdi
																dir={range(item.price) ? 'ltr' : 'auto'}
																data-so-text={so_text?.('items.price', item.id)}
																class={['menu__price', spoken(item.price) && 'menu__price--words', long(item.price) && 'menu__price--long', wide(item.price) && 'menu__price--wide', so_o?.price]}>{item.price}</bdi>
														</span>
														{#if has(words(item.unit))}<span data-so-text={so_text?.('items.unit', item.id)} class="menu__unit">{item.unit}</span>{/if}
													</span>
												{/if}
											</p>
										{/if}
									</div>
									{#if showDescriptions && has(words(item.description))}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
									{#if has(badges(item.tags)) || books(item)}
										<div class={['menu__extras', so_o?.itemExtras]}>
											{#if has(badges(item.tags))}
												<ul class="menu__badges">
													{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
												</ul>
											{/if}
											{#if books(item)}
												<SoLink link={item.link} appearance="text" class={['menu__book', so_o?.book]}><span data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</span><span class="so-visually-hidden">: {item.name}</span></SoLink>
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
		{#if has(linkLabel) && has(link)}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['menu__more', so_o?.more]}>{linkLabel}</SoLink>{/if}
	</div>
</section>
{/if}

<style>
	.menu {
		container: menu / inline-size;
		align-content: center;
		--menu-quiet: var(--so-color-muted);
		--menu-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
	}

	/* Each tone paints its ground; the quiet text, hairline and dotted leader follow it. */
	.menu:where(.menu--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.menu:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.menu:where(.menu--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--menu-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--menu-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
	}
	.menu:where(.menu--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--menu-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--menu-rule: color-mix(in srgb, currentColor 26%, transparent);
	}

	.menu__inner {
		--menu-split: 5;
		container: menu-list / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.menu__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.menu__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.menu__eyebrow:where(.menu--tone-opening *) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	.menu__heading {
		max-width: 40rem;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.menu__lead {
		max-width: 27em;
		color: var(--menu-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The groups: stacked, each category's heading in a start rail beside its list from desktop. */
	.menu__groups {
		--menu-category-share: 3;
		display: grid;
		min-width: 0;
		gap: var(--so-space-2xl);
	}
	.menu__group {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
	}
	.menu__category {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	@container menu-list (min-width: 56rem) {
		:where(.menu--layout-default) .menu__group:where(:has(.menu__category)) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--menu-category-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.menu--layout-default) .menu__category {
			padding-block-start: var(--so-space-md);
		}
	}
	@container menu (min-width: 64rem) {
		/* The short list keeps its intro alongside the services. */
		:where(.menu--layout-tight) .menu__inner:where(:has(> .menu__intro)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--menu-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.menu--layout-tight .menu__inner:has(> .menu__intro)) > .menu__intro {
			grid-row: 1 / span 2;
			min-width: 0;
			margin-block-end: 0;
		}
		:where(.menu--layout-tight .menu__inner:has(> .menu__intro)) > :is(.menu__groups, .menu__note) {
			grid-column: 2;
		}
		:where(.menu--layout-tight .menu__inner:has(> .menu__intro)) > :global(.menu__more) {
			grid-column: 2;
		}
	}
	@container menu-list (min-width: 56rem) {
		:where(.menu--layout-columns) .menu__groups:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}

	/* The list: a closed hairline, each row a name with its terms. */
	.menu__items {
		container: services / inline-size;
		border-block-start: 1px solid var(--menu-rule);
	}
	.menu__item {
		display: grid;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--menu-rule);
	}
	:where(.menu--layout-tight) .menu__item {
		gap: 0;
		padding-block: var(--so-space-xs);
	}
	.menu__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	/* The name, then a dotted leader that runs out to the terms (it stops short of them, and hides on a phone). The
	   leader is the name's line or nothing: when the name wraps, or leaves less than a hand's width of room, the leader
	   wraps to a line of its own under the name, which takes no height and is clipped, so no stub of dots is left on
	   a line the terms are not on. */
	.menu__title {
		display: flex;
		flex: 1 1 min(10rem, 100%);
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		min-width: 0;
		overflow-y: clip;
	}
	.menu__name {
		max-width: 27em;
		font-weight: var(--so-text-button-weight);
		min-width: 0;
		overflow-wrap: break-word;
	}
	/* Drawn 0.35em above the name's baseline, its margins giving back all its height, so on a line of its own it sits
	   below the name's box and out of sight. */
	.menu__leader {
		flex: 1 1 var(--so-space-lg);
		align-self: start;
		min-width: var(--so-space-lg);
		margin-block: calc(1lh - 0.35em - 2px) calc(0.35em - 1lh);
		border-block-end: 2px dotted color-mix(in srgb, currentColor 34%, transparent);
	}
	.menu__terms {
		display: flex;
		justify-content: flex-end;
		max-inline-size: 100%;
		flex: none;
		margin-inline-start: auto;
		align-items: baseline;
		gap: var(--so-space-md);
		font-variant-numeric: tabular-nums;
	}
	.menu__duration {
		min-width: min(100%, 5rem);
		max-inline-size: 12rem;
		color: var(--menu-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: end;
	}
	/* The cost takes one width in every row, so the durations beside it stand in one column down the list, near the
	   price. A longer one puts its unit under the price, kept to the end, and a long qualifier wraps onto lines before
	   it; an amount never breaks, and one wider than the column widens it rather than spill. */
	.menu__cost {
		inline-size: 9rem;
		min-inline-size: min-content;
		text-align: end;
	}
	.menu__cost:where(:has(.menu__price--wide)) {
		inline-size: min(14rem, 100%);
	}
	/* The words either side of the price are quiet and smaller, a word space from it: "from" before it, "per session"
	   after it. */
	.menu__qualifier,
	.menu__unit {
		color: var(--menu-quiet);
		font-size: var(--so-text-small-size);
	}
	/* Kept whole beside the price, yet a long unit ("per 60-minute appointment") wraps within the width it has
	   rather than spilling past it. */
	.menu__unit {
		display: inline-block;
		max-inline-size: 100%;
	}
	.menu__price {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		white-space: nowrap;
	}
	/* Even Arabic-Indic digits must run from the low end of a range to the high end. */
	.menu__price:where([dir="ltr"]) {
		unicode-bidi: isolate-override;
	}
	/* A price in words wraps within the column, so it never holds the row wider than the screen. */
	.menu__price--words,
	.menu__price--wide {
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.menu__description {
		max-width: 27em;
		color: var(--menu-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	.menu__extras {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.menu__badge {
		padding: 2px var(--so-space-xs);
		border: 1px solid var(--menu-rule);
		border-radius: var(--so-radius-sm);
		color: var(--menu-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* Reserve the full target even beside a compact price, so a tap on the price cannot book the service. */
	:global(.menu__book) {
		min-height: 2.75rem;
		margin-inline-start: auto;
		padding-block: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.menu__note {
		max-width: 27em;
		margin-block-start: var(--so-space-lg);
		color: var(--menu-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The text link under the list: a 44px target, left-aligned with the note above it. */
	:global(.menu__more) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: 2.75rem;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * A phone: the price sits beside the name, with its qualifier, its unit and the duration, so nothing that
	 * belongs to a service drifts from it. A name too long for one line beside its terms takes the row's width, and the
	 * terms go under it at the end, rather than squeezing the name into a narrow column. The leader would only crowd
	 * the name, so it goes.
	 */
	@container services (max-width: 27rem) {
		.menu__head {
			row-gap: var(--so-space-2xs);
		}
		.menu__title {
			flex-basis: auto;
		}
		.menu__leader {
			display: none;
		}
		.menu__terms {
			flex-direction: column;
			max-inline-size: 100%;
			align-items: flex-end;
			gap: 0;
			text-align: end;
		}
		/* Wide enough for "from £90 per visit" on one line, and for a long qualifier to run over two lines rather than
		   a narrow sliver; a longer price and unit put the unit on the line under it. */
		.menu__cost {
			order: -1;
			min-inline-size: 0;
			inline-size: auto;
			max-inline-size: min(15rem, 100%);
		}
		.menu__duration {
			min-width: 0;
			max-inline-size: 100%;
		}
		.menu__extras {
			justify-content: flex-start;
		}
		:global(.menu__book) {
			margin-inline-start: 0;
		}
	}

	/* Figures: the price first and largest, then how long, what it is and what it covers. */
	.menu__heading:where(.menu--layout-figures *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.menu--layout-figures) .menu__leader {
		display: none;
	}
	.menu__items:where(.menu--layout-figures *) {
		border-block-start: 0;
	}
	/* A row on a phone: the price in a column of its own, the same width down the list, and the words beside it. */
	.menu__item:where(.menu--layout-figures *) {
		grid-template-columns: 7.5rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		border-block-start: 2px solid currentColor;
		border-block-end: 0;
	}
	:is(.menu__head, .menu__terms):where(.menu--layout-figures *) {
		display: contents;
	}
	.menu__cost:where(.menu--layout-figures *) {
		min-inline-size: 0;
		grid-row: 1 / span 3;
		grid-column: 1;
		inline-size: auto;
		text-align: start;
	}
	.menu__price:where(.menu--layout-figures *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h1-size);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
	}
	:is(.menu__price--words, .menu__price--long):where(.menu--layout-figures *) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.menu__duration:where(.menu--layout-figures *) {
		grid-column: 2;
		min-width: 0;
		text-align: start;
	}
	:is(.menu__title, .menu__description, .menu__extras):where(.menu--layout-figures *) {
		grid-column: 2;
	}
	:is(.menu__title, .menu__duration, .menu__description, .menu__extras):where(.menu--layout-figures .menu__item:is(:not(:has(.menu__cost)), :has(.menu__price--wide)) *) {
		grid-column: 1 / -1;
	}
	/* Let a long currency amount use the whole line before the service name. */
	.menu__cost:where(.menu--layout-figures .menu__cost:has(.menu__price--wide)) {
		grid-row: 1;
		grid-column: 1 / -1;
	}
	.menu__name:where(.menu--layout-figures *) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.menu__extras:where(.menu--layout-figures *) {
		justify-content: flex-start;
	}
	:where(.menu--layout-figures) :global(.menu__book) {
		margin-inline-start: 0;
	}
	@container menu-list (min-width: 40rem) {
		/* Side by side, each figure over its own words: the groups share one row while there is room, each as wide as
		   the number of its figures. */
		.menu__groups:where(.menu--layout-figures *) {
			display: flex;
			flex-wrap: wrap;
			gap: var(--so-space-2xl) var(--so-space-lg);
		}
		.menu__group:where(.menu--layout-figures *) {
			flex: var(--menu-count, 1) 1 min(100%, calc(var(--menu-count, 1) * 11.5rem + (var(--menu-count, 1) - 1) * var(--so-grid-gutter)));
			min-width: 0;
		}
		.menu__items:where(.menu--layout-figures *) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
			gap: var(--so-space-xl) var(--so-grid-gutter);
		}
		.menu__item:where(.menu--layout-figures *) {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
		}
		:is(.menu__cost, .menu__duration, .menu__title, .menu__description, .menu__extras):where(.menu--layout-figures *) {
			grid-row: auto;
			grid-column: 1;
		}
		.menu__cost:where(.menu--layout-figures *) {
			order: -2;
			padding-block: var(--so-space-xs);
		}
		.menu__duration:where(.menu--layout-figures *) {
			order: -1;
		}
		.menu__price:where(.menu--layout-figures .menu__price:not(.menu__price--words, .menu__price--long)) {
			font-size: calc(1.3 * var(--so-text-display-size));
		}
		.menu__price--long:where(.menu--layout-figures .menu__price--long:not(.menu__price--words)) {
			font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2);
		}
	}
</style>
