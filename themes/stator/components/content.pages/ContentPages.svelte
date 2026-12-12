<script>
	/**
	 * Page list: an eyebrow, a heading and supporting copy, then a route for each page of this site the author chose,
	 * in their order: a mono index and arrow, its picture, its title as the link and its description, each hung from
	 * its own rule rather than boxed. The Builder fills each from its page unless the item has its own. Three or two
	 * columns on a wide screen.
	 *
	 * A card shows once it links somewhere and has a title. Once the cards name two categories or more, a row of filter
	 * buttons above them shows one category at a time: the cards of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Use cases',
		heading = 'Start with your kind of work',
		headingLevel = 'h2',
		lead = 'Pick the route that matches how your team plans, so you start on a page written for it.',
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
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul class={['page-list__cards', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__card', so_o?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if has(item.image)}
								<div class="page-list__image-cell">
									<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.description)}
								<div class="page-list__text-cell">
									<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.page-list--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.page-list {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.page-list__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.page-list__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.page-list__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/*
	 * Routes, not cards: each page hangs from its own strong rule with a mono index and an arrow on one line, then
	 * its picture (a small frame), its title and a line on where it goes. Nothing is boxed.
	 */
	:where(.page-list) {
		--pages-muted: var(--so-color-muted);
		--pages-rule: color-mix(in srgb, currentColor 16%, transparent);
		--pages-cols: 3;
	}
	:where(.page-list--tone-inverse) {
		--pages-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.page-list--layout-two-columns) {
		--pages-cols: 2;
	}
	.page-list__filter {
		margin-block-end: 0;
	}
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
		counter-reset: page-card;
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-content: start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		counter-increment: page-card;
	}
	.page-list__card::before {
		content: counter(page-card, decimal-leading-zero);
		grid-row: 1;
		grid-column: 1;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pages-muted);
	}
	.page-list__card::after {
		content: '→';
		content: '→' / '';
		grid-row: 1;
		grid-column: 2;
		color: var(--pages-muted);
		line-height: var(--so-text-eyebrow-line-height);
	}
	.page-list__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.page-list__card) > :global(*) {
		grid-column: 1 / -1;
	}
	:where(.page-list__card) :global(.page-list__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		border: 1px solid var(--pages-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
	}
	:where(.page-list__card) :global(.page-list__title) {
		font-family: var(--so-text-h3-family);
		font-size: max(var(--so-text-h3-size) * 1.2, var(--so-text-h2-size) * 0.5);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
	}
	/* A 44px target: the title's box pads out and the neighbours' spacing takes it back. */
	:where(.page-list__card) :global(.page-list__title) {
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
	}
	/* The whole row is the link: the title's box stretches over it. */
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.page-list__image-cell,
	.page-list__text-cell {
		display: flow-root;
		min-width: 0;
	}
	.page-list__image-cell {
		margin-block-end: var(--so-space-md);
	}
	.page-list__text {
		margin-block-start: var(--so-space-xs);
		max-width: 28em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pages-muted);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
		.page-list__card:where(:hover)::after {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	@media (min-width: 768px) {
		.page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.page-list__cards {
			grid-template-columns: repeat(var(--pages-cols), minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.page-list__cards:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.page-list__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Rows: one page to a row across the whole width, its title large, what it holds beside it, the arrow at the end. */
	.page-list__cards:where(.page-list--layout-rows *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-end: 1px solid var(--pages-rule);
	}
	.page-list__card:where(.page-list--layout-rows *) {
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-lg);
		align-items: baseline;
		padding-block: var(--so-space-lg);
		border-color: var(--pages-rule);
	}
	.page-list__card:where(.page-list--layout-rows *):where(:first-child) {
		border-color: currentColor;
	}
	.page-list__card:where(.page-list--layout-rows *)::before {
		display: none;
	}
	.page-list__card:where(.page-list--layout-rows *)::after {
		font-size: var(--so-text-h2-size);
		line-height: 1;
	}
	:where(.page-list--layout-rows .page-list__card) > :global(*) {
		grid-column: 1;
	}
	:where(.page-list--layout-rows .page-list__card) :global(.page-list__title) {
		grid-column: 1;
		font-family: var(--so-text-h1-family);
		font-size: max(var(--so-text-h2-size), var(--so-text-h1-size) * 0.8);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.page-list__text:where(.page-list--layout-rows *) {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.page-list--layout-rows .page-list__card) :global(.page-list__image) {
		max-width: 20rem;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.page-list__cards:where(.page-list--layout-rows *):where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (min-width: 1024px) {
		.page-list__card:where(.page-list--layout-rows *) {
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr) auto;
			padding-block: var(--so-space-xl);
		}
		.page-list__card:where(.page-list--layout-rows *)::after {
			grid-column: 3;
		}
		.page-list__text-cell:where(.page-list--layout-rows *) {
			grid-column: 2;
		}
		.page-list__text-cell:where(.page-list--layout-rows *):where(:not(.page-list__image-cell ~ *)) {
			grid-row: 1;
		}
		.page-list__text:where(.page-list--layout-rows *) {
			margin-block-start: 0;
		}
	}
</style>
