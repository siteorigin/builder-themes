<script>
	/**
	 * Broadsheet's contents list: a kicker, heading and italic standfirst on one start edge, then an entry for each page
	 * the author chose, in their order: the section it belongs to (its category) in small capitals, its title in the
	 * headline face as the link, with a small arrow after it, and its description in italic body text. The Builder
	 * fills each entry from its page unless the entry has its own.
	 *
	 * By default (Three columns) it is a contents page: each entry is one row of the list on three shared columns from
	 * 600 px, its section at the start, its title and standfirst on the reading measure beside it, and its picture, if it
	 * has one, small at the row's end; space parts the rows, and the section names keep the heading's start edge at every
	 * width. On a phone the section stands over its title. With Two columns the entries run in two columns from tablet, each parted from the one before it by a column rule in the
	 * gutter, as tall as its own words, unless it opens a row among the entries shown (read from the list as laid out
	 * once the page's script runs, so the rules stay right whatever a filter hides or the author's columns, flow or
	 * gap); a picture heads an entry at 3:2, and in an entry roomy enough its section takes a short start rail.
	 *
	 * An entry shows once it links somewhere and has a title. Once the entries name two sections or more, a row of filter
	 * buttons above them shows one section at a time: the entries of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script, quiet labels until then. The
	 * resting filter buttons take an edge strong enough to read on any ground.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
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
	/** The contents list, the default: one row per entry, its picture small at the row's end and read after its words. */
	const contents = $derived(variant_layout !== 'two-columns');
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
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
	{#if filtering}
		<div class={['page-list__filter', 'so-filter', so_o?.filter]} role="group" aria-label={text().filterLabel} {@attach remember}>
			<button type="button" class="so-filter__pill page-list__pill" aria-pressed={ready ? active === null : undefined} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
			{#each categories as category (category.key)}
				<button type="button" class="so-filter__pill page-list__pill" aria-pressed={ready ? active === category.key : undefined} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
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
							openers?.has(item.id) && 'page-list__card--opens',
							active !== null && filterKey(item.group) !== active && 'so-state-off'
						]}
					><div class={['page-list__entry', so_o?.card]}>
						{#if has(item.image) && !contents}
							<SoImage image={item.image} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{/if}
						{#if has(item.group)}<p class="page-list__section">{item.group}</p>{/if}
						<div class={['page-list__copy', so_o?.cardCopy]}>
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}<SoIcon name="arrow-right" class="page-list__arrow" /></SoLink>
							{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
						</div>
						{#if has(item.image) && contents}
							<SoImage image={item.image} sizes="auto, (min-width: 600px) 8rem, 5rem" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{/if}
					</div></li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>

<style>
	.page-list {
		align-content: center;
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

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.page-list__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.page-list__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.page-list__lead {
		max-inline-size: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		margin-block-end: 0;
	}
	.page-list__filter:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}

	/*
	 * The entries: one column on a phone, parted by space. From tablet every entry draws a column rule in
	 * the gutter before it; the first column's falls outside the list, which clips it (leaving room for a focus ring).
	 */
	.page-list__cards {
		--page-list-thumb-scale: 100; /* How large the contents list's small pictures are, as a percentage of their size at each width. */
		--page-list-gap: var(--so-grid-gutter);
		/* How far a column rule stands from the gutter's middle towards the text before it (REVIEW.md D44). */
		--page-list-lean: calc(var(--so-grid-gutter) / 7);
		--page-list-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* The entries `space.xl` under the opening, under the item tier (`space.2xl`) they keep, so the heading reads as theirs
	   (REVIEW.md D1). */
	.page-list__cards:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}
	/* Under the filter, the item tier: the buttons belong to the heading over them, and the entries start afresh. */
	.page-list__cards:where(.page-list__filter + *) {
		margin-block-start: var(--so-space-2xl);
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
	/* The section, in small capitals: the kicker of the entry. It repeats down the list, so it takes the muted ink a
	   repeated label takes, as a post card's department does, and the titles lead (REVIEW.md D32). */
	.page-list__section {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__section {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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
	/* The description is a sentence the reader reads: body text in italic, in the section's full ink, taking its column
	   (REVIEW.md D4, D8). */
	.page-list__text {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/*
	 * The contents list (Three columns, the default): every entry is one row of the list, on three shared columns from
	 * 600 px: its section in small capitals at the start, its linked title and standfirst on the reading measure beside
	 * it, and its picture, if it has one, small at the row's end. Space parts the rows. On a phone the section stands
	 * directly over its title and the picture stays small at the end.
	 */
	.page-list__cards:where(.page-list--layout-default *) {
		--page-list-thumb: calc(5rem * var(--page-list-thumb-scale) / 100);
		row-gap: var(--so-space-2xl);
	}
	.page-list__entry:where(.page-list--layout-default *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--page-list-thumb);
		column-gap: var(--so-space-lg);
		align-items: start;
	}
	.page-list__section:where(.page-list--layout-default *) {
		grid-row: 1;
		grid-column: 1;
	}
	.page-list__copy:where(.page-list--layout-default *) {
		grid-column: 1;
	}
	:where(.page-list--layout-default .page-list__entry) :global(.page-list__image) {
		grid-row: 1;
		grid-column: 2;
		margin: 0;
	}
	:where(.page-list--layout-default .page-list__entry:has(> .page-list__section)) :global(.page-list__image) {
		grid-row: 1 / span 2;
	}
	@media (min-width: 600px) {
		.page-list__cards:where(.page-list--layout-default *) {
			--page-list-thumb: calc(8rem * var(--page-list-thumb-scale) / 100);
		}
		.page-list__entry:where(.page-list--layout-default *) {
			grid-template-columns: minmax(0, var(--so-container-reading)) var(--page-list-thumb);
			column-gap: var(--so-space-xl);
		}
		.page-list__entry:where(.page-list--layout-default .page-list__cards--sectioned *) {
			grid-template-columns: min(10rem, 22%) minmax(0, var(--so-container-reading)) var(--page-list-thumb);
		}
		.page-list__section:where(.page-list--layout-default *) {
			align-self: first baseline;
			overflow-wrap: break-word;
			hyphens: auto;
		}
		.page-list__copy:where(.page-list--layout-default *) {
			grid-row: 1;
			align-self: first baseline;
		}
		.page-list__copy:where(.page-list--layout-default .page-list__cards--sectioned *) {
			grid-column: 2;
		}
		:where(.page-list--layout-default .page-list__entry) :global(.page-list__image) {
			grid-row: 1;
			grid-column: -2;
		}
		:where(.page-list--layout-default .page-list__entry:has(> .page-list__section)) :global(.page-list__image) {
			grid-row: 1;
		}
	}

	/*
	 * From desktop the section names take the rail the issues list gives its dates, on the heading's own start edge, so
	 * the heading, the filter and the list share one edge (REVIEW.md D23); the titles and standfirsts stand on the
	 * reading measure beside them, and the pictures after those.
	 */
	@media (min-width: 1024px) {
		.page-list__entry:where(.page-list--layout-default .page-list__cards--sectioned *) {
			grid-template-columns: 11rem minmax(0, var(--so-container-reading)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.page-list__copy:where(.page-list--layout-default .page-list__cards--sectioned *) {
			grid-column: 2;
		}
		:where(.page-list--layout-default .page-list__cards--sectioned .page-list__entry) :global(.page-list__image) {
			grid-column: 3;
			justify-self: start;
			inline-size: var(--page-list-thumb);
		}
	}

	/*
	 * Two columns: from tablet the entries run in two columns, each parted from the one before it by a column rule in
	 * the gutter, unless it opens a row among the entries shown.
	 */
	@media (min-width: 768px) {
		.page-list__cards:where(.page-list--layout-two-columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
			column-gap: var(--page-list-gap);
			row-gap: var(--so-space-2xl);
		}
		/* A picture fills its column, so the rules beside one stand in the gutter's middle. */
		.page-list__cards:where(.page-list--layout-two-columns *):where(:has(:global(.page-list__image))) {
			--page-list-lean: 0px;
		}
		.page-list__card:where(.page-list--layout-two-columns *) {
			position: relative;
		}
		.page-list__card:where(.page-list--layout-two-columns *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--page-list-gutter, var(--page-list-gap)) / -2 - var(--page-list-lean));
			border-inline-start: var(--page-list-rule);
		}
		.page-list__card:where(.page-list--layout-two-columns .page-list__card--opens-two)::before {
			content: none;
		}
		/* Measured: the entries that open a row as laid out draw none, and every other entry does. */
		.page-list__card:where(.page-list--layout-two-columns .page-list__cards--measured *)::before {
			content: '';
		}
		.page-list__card:where(.page-list--layout-two-columns .page-list__cards--measured .page-list__card--opens)::before {
			content: none;
		}
	}

	/*
	 * Two columns, a roomy entry: its section takes a short start rail, level with the title's first line, and the title
	 * and its standfirst share the column beside it, so a row's titles read across on one line. A picture heads it.
	 */
	@container page-entry (min-width: 22rem) {
		.page-list__entry:where(.page-list--layout-two-columns .page-list__cards--sectioned *) {
			display: grid;
			grid-template-columns: min(7rem, 25%) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: first baseline;
		}
		:where(.page-list--layout-two-columns .page-list__entry) :global(.page-list__image) {
			grid-column: 1 / -1;
		}
		.page-list__section:where(.page-list--layout-two-columns *) {
			grid-column: 1;
			overflow-wrap: break-word;
			hyphens: auto;
		}
		.page-list__copy:where(.page-list--layout-two-columns *) {
			grid-column: 2;
		}
	}

	/* The resting filter buttons: an edge of the ground's own ink, strong enough to read as a control on any ground. */
	.page-list__pill:where(:enabled:not([aria-pressed='true'])) {
		border-color: color-mix(in srgb, currentColor 64%, transparent);
	}
	/* Until the page's script enables them, the buttons are quiet labels of the same size: no edge, no chosen one. */
	.page-list__pill:where(:disabled) {
		border-color: transparent;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__pill:where(:disabled) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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
