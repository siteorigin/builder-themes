<script>
	/**
	 * Broadsheet's contents list: a kicker, heading and italic standfirst on one start edge, then an entry for each page
	 * the author chose, in their order: the section it belongs to (its category) in small capitals, its title in the
	 * headline face as the link, with a small arrow after it, and its description as an italic standfirst. On a phone the entries run one under
	 * another; from tablet they run in two columns, and from desktop in three (or two), each parted from the one before it
	 * by a column rule. A picture, when an entry has one, heads it at 3:2. The Builder fills each entry from its page
	 * unless the entry has its own.
	 *
	 * An entry shows once it links somewhere and has a title. Once the entries name two sections or more, a row of filter
	 * buttons above them shows one section at a time: the entries of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script. An entry draws its column rule
	 * in the gutter before it, as tall as its own words, unless it opens a row among the entries shown. Once the page's
	 * script runs, which entries open a row and where the gutter's middle lies are read from the list as laid out, so
	 * the rules stay right whatever a filter hides or the author's columns, flow or gap; before that, they follow the
	 * section's own two or three columns. In an entry roomy enough, when the entries name sections, its section takes a
	 * short start rail beside the title, so the titles of a row read across on one line. The resting filter buttons take an edge strong enough to
	 * read on any ground.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contents',
		heading = 'In this issue',
		headingLevel = 'h2',
		lead = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	/** Where each shown entry falls among the shown ones, so a column rule is drawn only after the first in its row. */
	const place = $derived(new Map(cards.filter((item) => active === null || filterKey(item.group) === active).map((item, i) => [item.id, i])));
	/** Whether any entry names its section: only then do roomy entries keep a start rail for it. */
	const sectioned = $derived(cards.some((item) => has(item.group)));
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// Back and Forward bring the category back as the visitor left it in that history entry; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});

	/*
	 * The entries that open a row, and the list's column gap, as laid out: null until measured, when the section's own
	 * two or three columns decide. Measured again when the list changes size, the filter changes or the entries do.
	 */
	let list = $state();
	let openers = $state(null);
	let gutter = $state(null);
	$effect(() => {
		void active;
		void cards;
		const grid = list;
		if (!grid || typeof ResizeObserver !== 'function') return;
		const measure = () => {
			const rtl = getComputedStyle(grid).direction === 'rtl';
			const rows = new Map();
			for (const card of grid.children) {
				if (card.offsetParent === null) continue;
				const box = card.getBoundingClientRect();
				const top = Math.round(box.top);
				const start = rtl ? -box.right : box.left;
				const first = rows.get(top);
				if (!first || start < first.start) rows.set(top, { start, id: card.dataset.entry });
			}
			openers = new Set([...rows.values()].map((row) => row.id));
			const gap = parseFloat(getComputedStyle(grid).columnGap);
			gutter = Number.isFinite(gap) ? `${gap}px` : null;
		};
		const observer = new ResizeObserver(measure);
		observer.observe(grid);
		for (const card of grid.children) observer.observe(card);
		measure();
		return () => observer.disconnect();
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class="page-list__lead">{lead}</p>{/if}
	{#if filtering}
		<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
			<button type="button" class="so-filter__pill page-list__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
			{#each categories as category (category.key)}
				<button type="button" class="so-filter__pill page-list__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
			{/each}
			<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
		</div>
	{/if}
	{#if cards.length > 0}
		<ul bind:this={list} class={['page-list__cards', sectioned && 'page-list__cards--sectioned', openers && 'page-list__cards--measured', so_o?.grid]} style:--page-list-gutter={gutter}>
			{#each items as item (item.id)}
				{#if has(item.pageLink) && has(item.title)}
					{@const at = place.get(item.id) ?? 0}
					<li
						data-entry={item.id}
						class={[
							'page-list__card',
							at % 2 === 0 && 'page-list__card--opens-two',
							at % 3 === 0 && 'page-list__card--opens-three',
							openers?.has(item.id) && 'page-list__card--opens',
							active !== null && filterKey(item.group) !== active && 'so-state-off'
						]}
					><div class={['page-list__entry', so_o?.card]}>
						{#if has(item.image)}
							<SoImage image={item.image} sizes="auto, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{/if}
						{#if has(item.group)}<p class="page-list__section">{item.group}</p>{/if}
						<div class="page-list__copy">
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}<SoIcon name="arrow-right" class="page-list__arrow" /></SoLink>
							{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
						</div>
					</div></li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>

<style>
	.page-list {
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.page-list:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.page-list__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.page-list__lead {
		max-inline-size: min(var(--so-container-reading), 32rem);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.page-list__filter:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}

	/*
	 * The entries: one column on a phone, parted by space. From tablet every entry draws a column rule in the middle of
	 * the gutter before it; the first column's falls outside the list, which clips it (leaving room for a focus ring).
	 */
	.page-list__cards {
		--page-list-gap: var(--so-space-2xl);
		--page-list-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.page-list__cards:where(:not(:first-child)) {
		margin-block-start: var(--so-space-2xl);
	}
	.page-list__cards:where(.page-list__filter + *) {
		margin-block-start: var(--so-space-lg);
	}
	.page-list__card {
		min-width: 0;
		container: page-entry / inline-size;
	}
	/* The entry, which the Card part styles: its picture, section and words spaced by its gap. */
	.page-list__entry {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}
	/* The title and its standfirst: one block, so a tall section beside it never moves the standfirst, spaced by the
	 * entry's own gap, so the Card part's gap reaches them too. */
	.page-list__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: inherit;
		min-width: 0;
	}
	:where(.page-list__card) :global(.page-list__image) {
		width: 100%;
		margin-block-end: calc(var(--so-space-sm) - var(--so-space-xs));
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	/* The section, in small capitals: the kicker of the entry. */
	.page-list__section {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__section {
		color: var(--so-color-accent);
	}
	/* The title is the link: the headline face, turning red under the pointer. At least 24 px tall, 44 px on touch. */
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		min-block-size: 24px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: inherit;
		text-wrap: pretty;
	}
	/* A small arrow after the title says it leads somewhere: quiet at rest, in the link's own colour under the pointer,
	 * pointing the way the page reads. */
	:where(.page-list__card) :global(.page-list__arrow) {
		display: inline-block;
		inline-size: 0.75em;
		block-size: 0.75em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.05em;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse .page-list__card) :global(.page-list__arrow) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.page-list__card) :global(.page-list__arrow:where(:dir(rtl))) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		:where(.page-list__card) :global(.page-list__arrow:where(.page-list__title:hover *)) {
			color: inherit;
		}
		:where(.page-list__card) :global(.page-list__title:where(:hover)) {
			color: var(--so-color-brand);
		}
		:where(.page-list--tone-inverse .page-list__card) :global(.page-list__title:where(:hover)) {
			color: var(--so-color-accent);
		}
	}
	/* On a touch screen the link reaches 44 px by padding that its negative margins take back. */
	@media (any-pointer: coarse) {
		:where(.page-list__card) :global(.page-list__title) {
			min-block-size: 44px;
			padding-block: max(0px, calc((44px - 1lh) / 2));
			margin-block: min(0px, calc((1lh - 44px) / 2));
		}
	}
	/* The description: an italic standfirst, quiet. */
	.page-list__text {
		max-width: 34em;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	@media (min-width: 768px) {
		.page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
			column-gap: var(--page-list-gap);
			row-gap: var(--so-space-2xl);
		}
		.page-list__card {
			position: relative;
		}
		.page-list__card::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--page-list-gutter, var(--page-list-gap)) / -2);
			border-inline-start: var(--page-list-rule);
		}
		/* Two columns: an entry that opens its row draws none. */
		.page-list__card:where(.page-list__card--opens-two)::before {
			content: none;
		}
	}
	@media (min-width: 1024px) {
		.page-list__cards:where(.page-list--layout-default *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Three columns: the entries that open a row of three draw none, and the rest do. */
		.page-list__card:where(.page-list--layout-default *)::before {
			content: '';
		}
		.page-list__card:where(.page-list--layout-default .page-list__card--opens-three)::before {
			content: none;
		}
	}
	/* Measured: the entries that open a row as laid out draw none, and every other entry does. */
	@media (min-width: 768px) {
		.page-list__card:where(.page-list__cards--measured *)::before {
			content: '';
		}
		.page-list__card:where(.page-list__cards--measured .page-list__card--opens)::before {
			content: none;
		}
	}

	/*
	 * A roomy entry: its section takes a short start rail, level with the title's first line, and the title and its
	 * standfirst share the column beside it, so a row's titles read across on one line. A picture still heads it.
	 */
	@container page-entry (min-width: 22rem) {
		.page-list__entry:where(.page-list__cards--sectioned *) {
			display: grid;
			grid-template-columns: min(7rem, 25%) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: first baseline;
		}
		:where(.page-list__entry) :global(.page-list__image) {
			grid-column: 1 / -1;
		}
		.page-list__section {
			grid-column: 1;
			overflow-wrap: break-word;
			hyphens: auto;
		}
		.page-list__copy {
			grid-column: 2;
		}
	}

	/* The resting filter buttons: an edge of the ground's own ink, strong enough to read as a control on any ground. */
	.page-list__pill:where(:not([aria-pressed='true'])) {
		border-color: color-mix(in srgb, currentColor 64%, transparent);
	}
	/* On a touch screen, and below desktop whatever the pointer, every filter button is a fingertip square at least; on a
	 * phone their sides draw in so short section names share a row, and a long one still wraps. */
	@media (any-pointer: coarse), (max-width: 1023.98px) {
		.page-list__pill {
			min-block-size: 44px;
			min-inline-size: 44px;
		}
	}
	@media (max-width: 599.98px) {
		.page-list__pill {
			padding-inline: var(--so-space-xs);
		}
	}
</style>
