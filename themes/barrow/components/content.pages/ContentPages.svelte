<script>
	/**
	 * Page list: cards linking to pages of this site, in the order the author chose. The Builder fills each card's
	 * title, description and picture from its page unless the card has its own. Cards that name a category get a row of
	 * pills above them that shows one category at a time.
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
		filterable = true,
		allLabel = '',
		filterLabel = '',
		showGroups = false,
		descriptions = true,
		variant_shape = 'wide',
		so_eager = undefined,
		so_px = undefined,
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
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
	// A card shows once it links somewhere and has a title. The grid repeats every item and skips the rest, so each
	// card takes its own item's class.
	const cards = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.pageLink) && has(item.title)));

	// The category filter: its pills show once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(filterable && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// Back and Forward bring the category back as the visitor left it in that history entry (search-history.js keeps it
	// from the layout), so a visitor comparing pages goes on from where they were; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	// The pills wait for the page's script, so a click before it runs is never lost.
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, `page-list--shape-${variant_shape}`, !cards.length && 'page-list--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['page-list__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['page-list__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['page-list__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['page-list__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			{#if filtering}
				<div class="so-filter page-list__filter" role="group" aria-label={has(filterLabel) ? filterLabel : text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{has(allLabel) ? allLabel : text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['page-list__grid', shown === 1 && 'page-list__grid--one', shown === 2 && 'page-list__grid--pair', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__item', active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							<div class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card]}>
								{#if variant_shape !== 'none' && has(item.image)}
									<div class="page-list__frame">
										<SoImage image={item.image} eager={so_eager && item.id === cards[0]?.id} sizes={variant_layout === 'index' ? '144px' : '(min-width: 768px) 50vw, 100vw'} frame={so_px?.cardImage} class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								{/if}
								<div class={['page-list__copy', so_o?.copy]}>
									{#if showGroups && has(item.group)}
										<p class={['page-list__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</p>
									{/if}
									<svelte:element this={itemHeading} class={['page-list__name', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
										<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', 'so-stretched-link']}>{item.title}</SoLink>
									</svelte:element>
									{#if descriptions && has(item.description)}
										<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
								</div>
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.page-list {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .page-list:where(:not(:has(.page-list__inner > *))) {
		display: none;
	}
	.page-list__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: directory / inline-size;
	}
	.page-list__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.page-list__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.page-list__filter {
		gap: var(--so-space-xs);
		margin-block-end: 0;
	}
	:where(.page-list__filter) .so-filter__pill {
		max-width: 100%;
		min-width: 44px;
		min-height: 44px;
		white-space: normal;
		text-align: start;
	}
	:global(:where(html:not(.so-js):not([data-so-editing]))) .page-list__filter,
	:global(:where(html:not([data-so-editing]))) .page-list:where(.page-list--empty) {
		display: none;
	}
	.page-list__grid {
		--page-thumb: 96;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.page-list__item {
		min-width: 0;
	}
	.page-list__card {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		height: 100%;
	}
	.page-list__frame {
		min-width: 0;
		overflow: clip;
	}
	:where(.page-list__frame) :global(.page-list__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	:where(.page-list--shape-square .page-list__frame) :global(.page-list__image) {
		aspect-ratio: 1;
	}
	:where(.page-list--shape-portrait .page-list__frame) :global(.page-list__image) {
		aspect-ratio: 4 / 5;
	}
	.page-list__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.page-list__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.page-list__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
	}
	:where(.page-list__card) :global(.page-list__title::after) {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.page-list__text {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__group {
		color: var(--so-color-accent);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	@container directory (min-width: 39rem) {
		:where(.page-list:not(.page-list--layout-index)) .page-list__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container directory (min-width: 58rem) {
		:where(.page-list--layout-default) .page-list__grid:where(:not(.page-list__grid--pair)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	/* A filter can leave just one page. Let it have the width of an article. */
	:where(.page-list:not(.page-list--layout-index)) .page-list__grid--one {
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
	}
	:where(.page-list--layout-index) .page-list__grid {
		gap: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.page-list--layout-index) .page-list__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.page-list--layout-index) .page-list__card {
		flex-direction: row;
		align-items: center;
		padding-block: var(--so-space-md);
	}
	:where(.page-list--layout-index) .page-list__frame {
		flex: 0 0 min(calc(var(--page-thumb) * 1px), 28%);
		order: 1;
	}
	:where(.page-list--layout-index) .page-list__copy {
		flex: 1 1 0;
	}
	@container directory (min-width: 49rem) {
		/* Keep the descriptions in line even if a page lacks a picture. */
		:where(.page-list--layout-index .page-list__grid:has(.page-list__frame)) .page-list__card:where(:not(:has(.page-list__frame))) {
			padding-inline-end: calc(var(--page-thumb) * 1px + var(--so-space-md));
		}
		:where(.page-list--layout-index) .page-list__copy:where(:has(.page-list__text)) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
		:where(.page-list--layout-index) .page-list__name {
			grid-column: 1;
		}
		:where(.page-list--layout-index) .page-list__text {
			grid-column: 2;
		}
	}
	@media (any-pointer: coarse), (max-width: 767.98px) {
		:where(.page-list__card) :global(a.page-list__title) {
			min-height: 44px;
			align-content: center;
		}
	}
	@media print {
		.page-list__filter {
			display: none;
		}
		.page-list__item {
			break-inside: avoid;
		}
	}
</style>
