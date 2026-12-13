<script>
	/**
	 * Broadsheet's contents list: a kicker, heading and italic standfirst on one start edge, then an entry for each page
	 * the author chose, in their order: the section it belongs to (its category) in small capitals, its title in the
	 * headline face as the link, with a small arrow after it, and its description in italic body text. The Builder
	 * fills each entry from its page unless the entry has its own.
	 *
	 * A contents row can have a department at its start and a small picture at its end. The other
	 * layouts use two or three columns, with a picture at the head of an entry. The visible entries
	 * set the column rules. The optional department filter remembers the reader’s place on return.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { onMount } from 'svelte';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'In this issue',
		headingLevel = 'h2',
		lead = '',
		showFilters = true,
		showGroups = true,
		showDescriptions = true,
		showImages = true,
		imageShape = 'landscape',
		items = [],
		so_eager = false,
		so_editing = false,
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
	const language = visitorTextLang();
	const uid = $props.id();
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const cards = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));

	let ready = $state(false);
	let chosen = $state(null);
	onMount(() => { ready = true; });
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(ready && showFilters && categories.length > 1);
	const active = $derived(filtering && !so_editing && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards : cards.filter((item) => filterKey(item.group) === active));
	const place = $derived(new Map(shown.map((item, i) => [item.id, i])));
	const countKey = $derived(shown.length === 1 ? 'filterOne' : 'filterMany');
	const sectioned = $derived(showGroups && shown.some((item) => has(item.group)));
	// A single result is a full-width entry. Four form two pairs.
	const rows = $derived(variant_layout === 'default' || shown.length <= 1);
	const columns = $derived(variant_layout === 'three-columns' && shown.length >= 3 && shown.length !== 4 ? 3 : 2);

	// Back and Forward bring the category back as the visitor left it in that history entry; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if so_editing || cards.length || (has(heading) && headingLevel === 'h1')}
<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, rows ? 'page-list--rows' : 'page-list--columns', `page-list--shape-${imageShape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
	{#if filtering}
		<div class={['page-list__filter', 'so-filter', so_o?.filter]} role="group" aria-label={text().filterLabel} {@attach remember}>
			<button type="button" class="so-filter__pill page-list__pill" aria-pressed={active === null} aria-controls={uid} lang={language('filterAll')} disabled={so_editing} onclick={() => (chosen = null)}>{text().filterAll}</button>
			{#each categories as category (category.key)}
				<button type="button" class="so-filter__pill page-list__pill" aria-pressed={active === category.key} aria-controls={uid} disabled={so_editing} onclick={() => (chosen = category.key)}>{category.label}</button>
			{/each}
			<p class="so-visually-hidden" role="status" aria-atomic="true" lang={language(countKey)}>{fill(text()[countKey], { count: shown.length })}</p>
		</div>
	{/if}
	{#if cards.length}
		<ul id={uid} role="list" data-columns={columns} class={['page-list__cards', sectioned && 'page-list__cards--sectioned', so_o?.grid]}>
			{#each items as item (item.id)}
				{#if has(item.pageLink) && has(item.title)}
					{@const at = place.get(item.id)}
					{@const pictured = showImages && has(item.image)}
					<li class={['page-list__card', at === undefined && 'so-state-off']}>
						<div class={['page-list__entry', pictured && 'page-list__entry--pictured', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if pictured}
								<div class="page-list__media">
									<SoImage
										image={item.image}
										eager={so_eager && at === 0}
										sizes={rows ? '(min-width: 600px) 10rem, 6rem' : '(min-width: 768px) 50vw, 100vw'}
										class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
									/>
								</div>
							{/if}
							{#if showGroups && has(item.group)}
								<p data-so-text={so_text?.('items.group', item.id)} class={['page-list__section', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</p>
							{/if}
							<div class={['page-list__copy', so_o?.cardCopy, so_oi?.[item.id]?.cardCopy]}>
								<svelte:element this={itemHeading} class={['page-list__headline', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
									<SoLink link={item.pageLink} appearance="plain" class="page-list__title">{item.title}<span class="page-list__tail" aria-hidden="true"><SoIcon name="arrow-right" class="page-list__arrow" /></span></SoLink>
								</svelte:element>
								{#if showDescriptions && has(item.description)}
									<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								{/if}
								{#if has(item.folio)}
									<p data-so-text={so_text?.('items.folio', item.id)} class={['page-list__folio', so_o?.folio, so_oi?.[item.id]?.folio]}>{item.folio}</p>
								{/if}
							</div>
						</div>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>
{/if}

<style>
	.page-list {
		container: pages / inline-size;
		overflow-wrap: anywhere;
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
	.page-list__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	.page-list__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		margin-block-end: 0;
	}
	.page-list__filter:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}

	/* The entries run down the page until there is room for columns. */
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
		max-inline-size: 100%;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: inherit;
		min-width: 0;
	}
	.page-list__media {
		width: 100%;
		margin-block-end: calc(var(--so-space-sm) - var(--so-space-xs));
		overflow: clip;
		border-radius: var(--so-radius-md);
	}
	:where(.page-list__media) :global(.page-list__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.page-list--shape-portrait .page-list__media) :global(.page-list__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.page-list--shape-square .page-list__media) :global(.page-list__image) {
		aspect-ratio: 1;
	}
	:where(.page-list--shape-original .page-list__media) :global(.page-list__image) {
		aspect-ratio: auto;
	}
	.page-list__folio {
		max-inline-size: 100%;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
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
	.page-list__headline {
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		margin-block: min(0px, calc((1lh - 44px) / 2));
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
	:where(.page-list__headline) :global(.page-list__title) {
		display: block;
		min-block-size: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		padding-inline-end: calc(0.85em + var(--so-space-xs));
	}
	.page-list__tail {
		position: relative;
		display: inline-block;
	}
	:where(.page-list__tail) :global(.page-list__arrow) {
		position: absolute;
		inset-inline-start: var(--so-space-xs);
		inset-block-end: 0;
		max-inline-size: none;
		inline-size: 0.75em;
		block-size: 0.75em;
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

	/* On the narrowest lines a thumbnail stacks. Without a picture the words have the full measure. */
	.page-list__cards:where(.page-list--rows *) {
		--page-list-thumb: calc(5rem * var(--page-list-thumb-scale) / 100);
	}
	.page-list__media:where(.page-list--rows *) {
		inline-size: min(100%, var(--page-list-thumb));
	}
	.page-list__copy:where(.page-list--rows *) {
		width: min(100%, var(--so-container-reading));
	}
	@container page-entry (min-width: 18rem) {
		.page-list__entry:where(.page-list--rows .page-list__entry--pictured) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) min(30%, var(--page-list-thumb));
			column-gap: var(--so-space-lg);
		}
		.page-list__section:where(.page-list--rows *) {
			grid-row: 1;
			grid-column: 1;
		}
		.page-list__copy:where(.page-list--rows *) {
			grid-column: 1;
		}
		.page-list__media:where(.page-list--rows *) {
			grid-row: 1;
			grid-column: 2;
			margin: 0;
		}
		.page-list__media:where(.page-list--rows .page-list__entry:has(.page-list__section) *) {
			grid-row: 1 / span 2;
		}
	}
	/* An entry with a category and no picture has two tracks. A row with a picture has one more. */
	@container pages (min-width: 38rem) {
		.page-list__cards:where(.page-list--rows *) {
			--page-list-thumb: calc(8rem * var(--page-list-thumb-scale) / 100);
		}
	}
	@container page-entry (min-width: 38rem) {
		.page-list__entry:where(.page-list--rows *) {
			display: grid;
			grid-template-columns: minmax(0, var(--so-container-reading));
			column-gap: var(--so-space-lg);
		}
		.page-list__entry:where(.page-list--rows .page-list__entry--pictured) {
			grid-template-columns: minmax(0, var(--so-container-reading)) var(--page-list-thumb);
		}
		.page-list__entry:where(.page-list--rows .page-list__cards--sectioned *) {
			grid-template-columns: min(10rem, 22%) minmax(0, var(--so-container-reading));
		}
		.page-list__entry:where(.page-list--rows .page-list__cards--sectioned .page-list__entry--pictured) {
			grid-template-columns: min(10rem, 22%) minmax(0, var(--so-container-reading)) var(--page-list-thumb);
		}
		.page-list__section:where(.page-list--rows *),
		.page-list__copy:where(.page-list--rows *) {
			grid-row: 1;
			align-self: first baseline;
		}
		.page-list__copy:where(.page-list--rows .page-list__cards--sectioned *) {
			grid-column: 2;
		}
		.page-list__media:where(.page-list--rows *) {
			grid-row: 1;
			grid-column: -2;
		}
	}
	@container page-entry (min-width: 69rem) {
		.page-list__entry:where(.page-list--rows .page-list__cards--sectioned *) {
			grid-template-columns: 11rem minmax(0, var(--so-container-reading)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
	}

	/* In the column layouts the rule inherits the actual gap and is centred in it beside a picture.
	   Each row counts only its visible entries, including after the reader chooses a department. */
	@container pages (min-width: 42rem) {
		.page-list__cards:where(.page-list--columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--page-list-gap);
		}
		.page-list__cards:where(.page-list--columns *):where(:has(.page-list__card:not(.so-state-off) .page-list__media)) {
			--page-list-lean: 0px;
		}
		.page-list__card:where(.page-list--columns *) {
			position: relative;
			column-gap: inherit;
		}
		.page-list__card:where(.page-list--columns *)::before {
			content: '';
			display: grid;
			grid-template-columns: 0 0;
			column-gap: inherit;
			position: absolute;
			inset-block: 0;
			inset-inline-end: 100%;
			border-inline-start: var(--page-list-rule);
			translate: calc(50% + 0.5px - var(--page-list-lean)) 0;
		}
		.page-list__card:where(.page-list--columns *:dir(rtl))::before {
			translate: calc(-50% - 0.5px + var(--page-list-lean)) 0;
		}
		.page-list__card:where(.page-list--columns *):where(:nth-child(odd of :not(.so-state-off)))::before {
			content: none;
		}
	}
	@container pages (min-width: 56rem) {
		.page-list__cards:where(.page-list--columns [data-columns='3']) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.page-list__card:where(.page-list--columns [data-columns='3'] > *)::before {
			content: '';
		}
		.page-list__card:where(.page-list--columns [data-columns='3'] > :nth-child(3n+1 of :not(.so-state-off)))::before {
			content: none;
		}
	}
	@container page-entry (min-width: 24rem) {
		.page-list__entry:where(.page-list--columns .page-list__cards--sectioned *) {
			display: grid;
			grid-template-columns: min(7rem, 25%) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: first baseline;
		}
		.page-list__media:where(.page-list--columns *) {
			grid-column: 1 / -1;
		}
		.page-list__section:where(.page-list--columns *) {
			grid-column: 1;
		}
		.page-list__copy:where(.page-list--columns *) {
			grid-column: 2;
		}
	}

	.page-list__pill {
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.page-list__pill:where(:enabled:not([aria-pressed='true'])) {
		border-color: color-mix(in srgb, currentColor 64%, transparent);
	}
	@container pages (width < 32rem) {
		.page-list__pill {
			padding-inline: var(--so-space-xs);
		}
	}
	@media print {
		.page-list__filter,
		.page-list__card::before {
			display: none;
		}
		.page-list__cards {
			grid-template-columns: minmax(0, 1fr);
		}
		.page-list__card {
			break-inside: avoid;
		}
	}
</style>
