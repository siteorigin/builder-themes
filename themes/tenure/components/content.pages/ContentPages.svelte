<script>
	/**
	 * An index of pages: a ruled list under an ink top rule, one row a page, its serif title on one line with its
	 * description beside it on wide screens and a quiet arrow at the end. A page with a picture shows it as a small
	 * thumbnail at the row's start. Two columns sets the same rows as doors, the arrow closing the
	 * title itself rather than waiting at the column's far edge. The whole row is the title's link, so hover lands
	 * anywhere on it and turns the title and arrow the brand colour, as keyboard focus does. The numbers in a table of contents stay put when the list is filtered.
	 *
	 * A row shows once it links somewhere and has a title. Once the rows name two categories or more, a filter
	 * above them can show one category at a time. The other rows stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showPictures = true,
		showDescriptions = true,
		categoryFilter = 'auto',
		allLabel = '',
		filterLabel = '',
		countLabel = '',
		so_editing,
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
	const contents = $derived(variant_layout === 'contents');
	const picture = (item) => !contents && showPictures && has(item.image);
	const description = (item) => showDescriptions && has(item.description);
	const intro = $derived(has(heading) || has(eyebrow) || has(lead));
	const cards = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));

	const numbers = $derived(new Map(cards.map((item, i) => [item.id, String(i + 1).padStart(2, '0')])));
	const empty = $derived(!so_editing && !cards.length && !intro);

	// A native menu keeps a long list of categories out of the way of the index.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(categoryFilter !== 'none' && categories.length > 1);
	const all = $derived(has(allLabel) ? allLabel : text().filterAll);
	const filterName = $derived(has(filterLabel) ? filterLabel : text().filterLabel);
	const menu = $derived(categoryFilter === 'menu' || (categoryFilter === 'auto' && categories.length > 5));
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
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
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['page-list', !empty && 'so-section', !empty && `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if intro}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{@render prose(lead)}</p>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class="page-list__filter so-filter" role="group" aria-label={filterName} {@attach remember}>
				{#if menu}
					<select
						class="page-list__select" aria-label={filterName} disabled={!ready}
						value={active ?? ''} onchange={(event) => (chosen = event.currentTarget.value || null)}
					>
						<option value="">{all}</option>
						{#each categories as category (category.key)}
							<option value={category.key}>{category.label}</option>
						{/each}
					</select>
				{:else}
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{all}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
				{/if}
				<p class="so-visually-hidden" role="status">{fill(has(countLabel) ? countLabel : shown === 1 ? text().filterOne : text().filterMany, { count: shown, total: cards.length })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul class={['page-list__cards', shown === 1 && 'page-list__cards--one', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if numbers.has(item.id)}
						<li class={[
							'page-list__card',
							(picture(item) || contents) && 'page-list__card--pictured',
							!description(item) && 'page-list__card--brief',
							active !== null && filterKey(item.group) !== active && 'so-state-off',
							so_o?.card, so_oi?.[item.id]?.card
						]}>
							{#if contents}
								<span class={['page-list__number', so_o?.number]} aria-hidden="true">{numbers.get(item.id)}</span>
							{:else if picture(item)}
								<div class="page-list__picture">
									<SoImage image={item.image} sizes={variant_layout === 'two-columns' ? 'auto, (min-width: 48rem) 50vw, 100vw' : 'auto, 112px'} class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class="page-list__link">
								<span data-so-text={so_text?.('items.title', item.id)} class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</span>
							</SoLink>
							{#if description(item)}
								<p data-so-text={so_text?.('items.description', item.id)} class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
							{/if}
							<svg class="page-list__arrow" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5" /></svg>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.page-list) {
		--page-list-rule: var(--so-color-border);
		--page-list-edge: var(--so-color-text);
		--page-list-mark: var(--so-color-brand);
		--page-list-soft: var(--so-color-muted);
		--page-list-hover: var(--so-color-brand);
	}
	.page-list {
		container: pages / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.page-list--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-inverse) {
		--page-list-rule: color-mix(in srgb, currentColor 20%, transparent);
		--page-list-edge: currentColor;
		--page-list-mark: var(--so-color-accent);
		--page-list-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--page-list-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.page-list__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.page-list__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.page-list__intro:where(:only-child) {
		margin-block-end: 0;
	}
	.page-list__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--page-list-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.page-list__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.page-list__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.page-list__lead:where(:first-child) {
		margin-block-start: 0;
	}
	:global(:where(:root:not(.so-js))) .page-list__filter {
		display: none;
	}
	.page-list__select {
		width: min(100%, 24rem);
		min-width: 0;
		min-height: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The filter's select draws its own small chevron, inset from the end edge, as the enquiry form's does. */
	.page-list__select {
		appearance: none;
		padding-inline-end: calc(var(--so-space-sm) * 2 + 0.75rem);
		background-image:
			linear-gradient(45deg, transparent 50%, currentColor 50%),
			linear-gradient(135deg, currentColor 50%, transparent 50%);
		background-position:
			calc(100% - var(--so-space-sm) - 0.375rem) 50%,
			calc(100% - var(--so-space-sm)) 50%;
		background-size: 0.375rem 0.375rem;
		background-repeat: no-repeat;
	}
	.page-list__select:where(:dir(rtl)) {
		background-position:
			var(--so-space-sm) 50%,
			calc(var(--so-space-sm) + 0.375rem) 50%;
	}
	@media (forced-colors: active) {
		.page-list__select {
			appearance: auto;
			background-image: none;
			padding-inline-end: var(--so-space-sm);
		}
	}
	.page-list__select:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}

	/* The index: an ink rule above, a hairline under every row. */
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--page-list-edge);
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'title arrow' 'text text';
		align-content: start;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--page-list-rule);
	}
	.page-list__card:where(.page-list__card--pictured) {
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'image title arrow' 'image text text';
	}
	.page-list__picture {
		grid-area: image;
		width: min(5rem, 20cqi);
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list__picture) :global(.page-list__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list__card) :global(.page-list__link) {
		--page-list-inset: max(0px, (2.75rem - 1lh) / 2);
		grid-area: title;
		min-height: 2.75rem;
		padding-block: var(--page-list-inset);
		margin-block: calc(-1 * var(--page-list-inset));
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	/* The title's link covers the whole row. */
	:where(.page-list__card) :global(.page-list__link::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.page-list__text {
		grid-area: text;
		max-width: 34em;
		color: var(--page-list-soft);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.page-list__arrow {
		grid-area: arrow;
		pointer-events: none;
		width: 1.25rem;
		height: 1lh;
		color: var(--page-list-soft);
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.page-list__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.page-list__card) :global(.page-list__link) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.page-list__arrow {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1), translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	.page-list__card:where(:has(:global(.page-list__link:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	/* Keyboard focus on the row's link turns the title and arrow the brand colour, as the pointer does. */
	:where(.page-list__card) :global(.page-list__link:where(:focus-visible)) {
		outline: none;
		color: var(--page-list-hover);
	}
	.page-list__arrow:where(.page-list__card:has(:global(:focus-visible)) > *) {
		color: var(--page-list-hover);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__link) {
			color: var(--page-list-hover);
			text-decoration: underline;
		}
		.page-list__arrow:where(.page-list__card:hover > *) {
			color: var(--page-list-hover);
			translate: 3px 0;
		}
		.page-list__arrow:where(:dir(rtl)):where(.page-list__card:hover > *) {
			translate: -3px 0;
		}
	}

	/* Two pages side by side are two doors: each picture a band across its column, the title under it.
	   The arrow closes the title, joined to its last word, rather than standing at the far edge of a wide column. */
	:where(.page-list--layout-two-columns) .page-list__card {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'title' 'text';
	}
	:where(.page-list--layout-two-columns) .page-list__card:where(.page-list__card--pictured) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'image' 'title' 'text';
		row-gap: var(--so-space-sm);
	}
	:where(.page-list--layout-two-columns) .page-list__arrow {
		display: none;
	}
	/* A box of its own, so the hover underline stays on the words. It counts no width, so it keeps to the title's last
	   line, and draws in the room the title keeps at its end. */
	:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__link) {
		/* The arrow's indent and glyph (1.25em) at its 0.8em size. */
		padding-inline-end: calc(1.25em * 0.8);
	}
	:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__link::after) {
		content: '\2192';
		content: '\2192' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
		color: var(--page-list-soft);
		font-family: var(--so-text-small-family);
		font-size: 0.8em;
		font-style: normal;
	}
	:where(.page-list--layout-two-columns .page-list__card:dir(rtl)) :global(.page-list__link::after) {
		content: '\2190';
		content: '\2190' / '';
	}
	:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__link:where(:focus-visible)::after) {
		color: var(--page-list-hover);
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__link::after) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.page-list--layout-two-columns .page-list__card:hover) :global(.page-list__link::after) {
			color: var(--page-list-hover);
		}
	}
	:where(.page-list--layout-two-columns) .page-list__picture {
		width: 100%;
		margin-block-end: var(--so-space-sm);
	}
	:where(.page-list--layout-two-columns .page-list__picture) :global(.page-list__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.page-list--layout-two-columns) .page-list__text {
		color: inherit;
	}
	.page-list__number {
		grid-area: image;
		min-width: 2.25em;
		color: var(--page-list-mark);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.page-list--layout-contents) .page-list__card {
		padding-block: var(--so-space-md);
		column-gap: var(--so-space-xs);
	}

	@container pages (min-width: 48rem) {
		:where(.page-list--layout-two-columns) .page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* A page left on its own by a filter takes the line, its picture beside the title. */
		:where(.page-list--layout-two-columns) .page-list__cards:where(.page-list__cards--one) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.page-list--layout-two-columns .page-list__cards--one) .page-list__card:where(.page-list__card--pictured) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-rows: auto 1fr;
			grid-template-areas: 'image title' 'image text';
			column-gap: var(--so-grid-gutter);
		}
		:where(.page-list__cards--one) .page-list__picture {
			margin-block-end: 0;
		}
		/* A door's title a step over a row's, a step under the section's heading, so the two doors never rival it. */
		:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__link) {
			font-size: calc(var(--so-text-h3-size) * 1.3);
			line-height: 1.2;
			letter-spacing: var(--so-text-h2-tracking);
		}
	}
	/* The index from desktop up: title, description and arrow on one line of the row. */
	@container pages (min-width: 64rem) {
		:where(.page-list--layout-default, .page-list--layout-contents) .page-list__card {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) auto;
			grid-template-areas: 'title text arrow';
			align-items: baseline;
			column-gap: var(--so-space-2xl);
		}
		:where(.page-list--layout-default, .page-list--layout-contents) .page-list__card:where(.page-list__card--pictured) {
			grid-template-columns: auto minmax(0, 5fr) minmax(0, 6fr) auto;
			grid-template-areas: 'image title text arrow';
		}
		:where(.page-list--layout-default, .page-list--layout-contents) .page-list__arrow {
			align-self: start;
		}
		:where(.page-list--layout-default) .page-list__picture {
			align-self: start;
		}
	}

	/* Do not reserve a line or a column for a description the owner left out. */
	:where(.page-list--layout-default, .page-list--layout-contents) .page-list__card:where(.page-list__card--brief) {
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'title arrow';
		align-items: center;
		column-gap: var(--so-space-md);
	}
	:where(.page-list--layout-default, .page-list--layout-contents) .page-list__card:where(.page-list__card--brief.page-list__card--pictured) {
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'image title arrow';
	}
	:where(.page-list--layout-two-columns) .page-list__card:where(.page-list__card--brief) {
		grid-template-areas: 'title';
	}
	:where(.page-list--layout-two-columns) .page-list__card:where(.page-list__card--brief.page-list__card--pictured) {
		grid-template-areas: 'image' 'title';
	}
	@container pages (min-width: 48rem) {
		:where(.page-list--layout-two-columns .page-list__cards--one) .page-list__card:where(.page-list__card--brief.page-list__card--pictured) {
			grid-template-areas: 'image title';
			grid-template-rows: auto;
			align-items: center;
		}
	}
</style>
